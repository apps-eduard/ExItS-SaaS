using System.Collections.Concurrent;
using System.Data;
using System.Globalization;
using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;
using ExItS.Consumer.Application;
using ExItS.Consumer.Application.Identity;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace ExItS.Consumer.Infrastructure.Persistence;

internal sealed partial class ConsumerStore(
    ConsumerDbContext db,
    IPlatformIdentityClient? identityClient = null,
    IConsumerExternalNotificationSink? externalSink = null) : IConsumerStore
{
    private const int DefaultPageSize = 100;
    private const int MaxPageSize = 200;
    private const int MaxWorkerAttempts = 8;
    private const int MaxManualDeliveriesPer24Hours = 3;
    private const int MaxProfilePhotoBytes = 2 * 1024 * 1024;
    private static readonly TimeSpan MinManualReminderInterval = TimeSpan.FromHours(1);
    private static readonly TimeSpan RecentNotificationsWindow = TimeSpan.FromDays(30);

    private static readonly ConcurrentDictionary<(Guid UserId, Guid OrgId), string> CachedOrgNames = new();

    private readonly IConsumerExternalNotificationSink _externalSink =
        externalSink ?? DisabledConsumerExternalNotificationSink.Instance;

    public async Task EnsureProfileAsync(Guid userId, DateTimeOffset utcNow, CancellationToken cancellationToken)
    {
        var changed = false;
        if (!await db.PersonalUserProfiles.AnyAsync(x => x.UserIdentityId == userId, cancellationToken).ConfigureAwait(false))
        {
            db.PersonalUserProfiles.Add(new PersonalUserProfileRecord
            {
                UserIdentityId = userId,
                CreatedAtUtc = utcNow,
                UpdatedAtUtc = utcNow
            });
            changed = true;
        }

        if (!await db.PersonalAccountSettings.AnyAsync(x => x.UserIdentityId == userId, cancellationToken).ConfigureAwait(false))
        {
            db.PersonalAccountSettings.Add(new PersonalAccountSettingsRecord
            {
                UserIdentityId = userId,
                EmailNotificationsEnabled = true,
                PushNotificationsEnabled = true,
                InAppNotificationsEnabled = true,
                ReminderNotificationsEnabled = true,
                CreatedAtUtc = utcNow,
                UpdatedAtUtc = utcNow,
                Version = 1
            });
            changed = true;
        }

        if (!await db.PersonalRewardBalances.AnyAsync(x => x.PersonalUserId == userId, cancellationToken).ConfigureAwait(false))
        {
            db.PersonalRewardBalances.Add(new PersonalRewardBalanceRecord
            {
                PersonalUserId = userId,
                AvailablePoints = 0,
                CreatedAtUtc = utcNow,
                UpdatedAtUtc = utcNow,
                Version = 1
            });
            changed = true;
        }

        if (changed)
        {
            try
            {
                await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
            }
            catch (DbUpdateException)
            {
                // Concurrent first-request bootstrap race on unique PKs: clear tracker and proceed cleanly.
                db.ChangeTracker.Clear();
            }
        }
    }

    // =========================================================================
    // PROFILE, PHOTO, ADDRESSES & SETTINGS
    // =========================================================================

    public async Task<ConsumerProfileDto> GetProfileAsync(
        Guid userId,
        Guid accountProfileId,
        string? username,
        string? displayName,
        string? email,
        CancellationToken cancellationToken,
        string? publicUserId = null,
        string? qrPayload = null,
        string? phone = null,
        string? firstName = null,
        string? lastName = null)
    {
        await EnsureProfileAsync(userId, DateTimeOffset.UtcNow, cancellationToken).ConfigureAwait(false);
        var profile = await LoadProfileMetadataAsync(userId, cancellationToken).ConfigureAwait(false)
            ?? throw new InvalidOperationException("Consumer profile record was not initialized.");
        var addresses = await db.PersonalAddresses.AsNoTracking()
            .Where(x => x.UserIdentityId == userId)
            .OrderByDescending(x => x.IsPrimary)
            .ThenBy(x => x.CreatedAtUtc)
            .ThenBy(x => x.Id)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);
        return ToProfile(
            profile,
            accountProfileId,
            username,
            displayName,
            email,
            addresses,
            publicUserId,
            qrPayload,
            phone,
            firstName,
            lastName);
    }

    public async Task<ConsumerResult<ConsumerProfileDto>> UpdateProfileAsync(
        Guid userId,
        Guid accountProfileId,
        UpdateConsumerProfileRequest request,
        DateTimeOffset utcNow,
        string? username,
        string? displayName,
        string? email,
        CancellationToken cancellationToken,
        string? publicUserId = null,
        string? qrPayload = null,
        string? phone = null,
        string? firstName = null,
        string? lastName = null)
    {
        if (request.DisplayName is not null && string.IsNullOrWhiteSpace(request.DisplayName))
        {
            return ConsumerResult<ConsumerProfileDto>.Failure(
                ConsumerErrorCodes.Validation,
                "Display name cannot be blank.",
                400);
        }

        await EnsureProfileAsync(userId, utcNow, cancellationToken).ConfigureAwait(false);
        var profile = await LoadProfileMetadataAsync(userId, cancellationToken).ConfigureAwait(false)
            ?? throw new InvalidOperationException("Consumer profile record was not initialized.");

        var nextMiddleName = request.MiddleName is not null ? TrimOrNull(request.MiddleName) : profile.MiddleName;
        DateOnly? nextDob = profile.DateOfBirth;
        if (request.ClearDateOfBirth)
        {
            nextDob = null;
        }
        else if (request.DateOfBirth is not null)
        {
            if (string.IsNullOrWhiteSpace(request.DateOfBirth))
            {
                nextDob = null;
            }
            else if (DateOnly.TryParse(request.DateOfBirth, CultureInfo.InvariantCulture, DateTimeStyles.None, out var parsedDob))
            {
                nextDob = parsedDob;
            }
            else
            {
                return ConsumerResult<ConsumerProfileDto>.Failure(
                    ConsumerErrorCodes.Validation,
                    "Date of birth must be formatted as YYYY-MM-DD.",
                    400);
            }
        }

        var nextGender = request.Gender is not null ? TrimOrNull(request.Gender) : profile.Gender;
        var nextNationality = request.Nationality is not null ? TrimOrNull(request.Nationality) : profile.Nationality;
        var nextAltMobile = request.AlternativeMobile is not null ? TrimOrNull(request.AlternativeMobile) : profile.AlternativeMobile;
        var nextPhotoUrl = !string.IsNullOrWhiteSpace(request.ProfilePhotoUrl)
            ? request.ProfilePhotoUrl.Trim()
            : profile.ProfilePhotoUrl;

        if (!TryNormalizeVisibility(request.ShowProfilePhoto, profile.ShowProfilePhoto, out var showPhoto)
            || !TryNormalizeVisibility(request.ShowDisplayName, profile.ShowDisplayName, out var showName)
            || !TryNormalizeVisibility(request.ShowCity, profile.ShowCity, out var showCity)
            || !TryNormalizeVisibility(request.ShowMobile, profile.ShowMobile, out var showMobile)
            || !TryNormalizeVisibility(request.ShowEmail, profile.ShowEmail, out var showEmail))
        {
            return ConsumerResult<ConsumerProfileDto>.Failure(
                ConsumerErrorCodes.Validation,
                "Visibility setting must be Private, Connections, or Public.",
                400);
        }

        await using var tx = await db.Database.BeginTransactionAsync(cancellationToken).ConfigureAwait(false);

        await db.PersonalUserProfiles
            .Where(x => x.UserIdentityId == userId)
            .ExecuteUpdateAsync(
                setters => setters
                    .SetProperty(x => x.MiddleName, nextMiddleName)
                    .SetProperty(x => x.DateOfBirth, nextDob)
                    .SetProperty(x => x.Gender, nextGender)
                    .SetProperty(x => x.Nationality, nextNationality)
                    .SetProperty(x => x.AlternativeMobile, nextAltMobile)
                    .SetProperty(x => x.ProfilePhotoUrl, nextPhotoUrl)
                    .SetProperty(x => x.ShowProfilePhoto, showPhoto)
                    .SetProperty(x => x.ShowDisplayName, showName)
                    .SetProperty(x => x.ShowCity, showCity)
                    .SetProperty(x => x.ShowMobile, showMobile)
                    .SetProperty(x => x.ShowEmail, showEmail)
                    .SetProperty(x => x.UpdatedAtUtc, utcNow),
                cancellationToken)
            .ConfigureAwait(false);

        if (IncludesInlineAddress(request))
        {
            var existingPrimary = await db.PersonalAddresses
                .Where(x => x.UserIdentityId == userId)
                .OrderByDescending(x => x.IsPrimary)
                .ThenBy(x => x.CreatedAtUtc)
                .FirstOrDefaultAsync(cancellationToken)
                .ConfigureAwait(false);
            var country = TrimOrNull(request.Country) ?? existingPrimary?.Country ?? "PH";
            var line1 = TrimOrNull(request.AddressLine1) ?? existingPrimary?.AddressLine1 ?? string.Empty;
            var city = TrimOrNull(request.CityMunicipality) ?? existingPrimary?.CityMunicipality ?? string.Empty;
            var prov = TrimOrNull(request.ProvinceState ?? request.Province) ?? existingPrimary?.ProvinceState ?? string.Empty;

            if (existingPrimary is null)
            {
                db.PersonalAddresses.Add(new PersonalAddressRecord
                {
                    Id = Guid.NewGuid(),
                    UserIdentityId = userId,
                    AddressType = "Home",
                    Country = country,
                    AddressLine1 = line1,
                    AddressLine2 = TrimOrNull(request.AddressLine2),
                    Barangay = TrimOrNull(request.Barangay),
                    CityMunicipality = city,
                    ProvinceState = prov,
                    PostalCode = TrimOrNull(request.PostalCode),
                    IsPrimary = true,
                    CreatedAtUtc = utcNow,
                    UpdatedAtUtc = utcNow
                });
            }
            else
            {
                existingPrimary.Country = country;
                existingPrimary.AddressLine1 = line1;
                existingPrimary.AddressLine2 = request.AddressLine2 is null ? existingPrimary.AddressLine2 : TrimOrNull(request.AddressLine2);
                existingPrimary.Barangay = request.Barangay is null ? existingPrimary.Barangay : TrimOrNull(request.Barangay);
                existingPrimary.CityMunicipality = city;
                existingPrimary.ProvinceState = prov;
                existingPrimary.PostalCode = request.PostalCode is null ? existingPrimary.PostalCode : TrimOrNull(request.PostalCode);
                existingPrimary.IsPrimary = true;
                existingPrimary.UpdatedAtUtc = utcNow;
            }

            await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        }

        await tx.CommitAsync(cancellationToken).ConfigureAwait(false);

        // Return ONLY authoritatively persisted Platform identity fields + Consumer profile fields (never echo unpersisted request fields!).
        var updatedDto = await GetProfileAsync(
            userId,
            accountProfileId,
            username,
            displayName,
            email,
            cancellationToken,
            publicUserId,
            qrPayload,
            phone,
            firstName,
            lastName).ConfigureAwait(false);
        return ConsumerResult<ConsumerProfileDto>.Success(updatedDto);
    }

    public async Task<ConsumerResult<ConsumerProfileDto>> UploadProfilePhotoAsync(
        Guid userId,
        Guid accountProfileId,
        byte[] content,
        DateTimeOffset utcNow,
        string? username,
        string? displayName,
        string? email,
        CancellationToken cancellationToken,
        string? publicUserId = null,
        string? qrPayload = null,
        string? phone = null,
        string? firstName = null,
        string? lastName = null,
        string? declaredContentType = null)
    {
        if (!TryDetectPhotoContentType(content, out var contentType)
            || !IsDeclaredPhotoMimeCompatible(declaredContentType, contentType))
        {
            return ConsumerResult<ConsumerProfileDto>.Failure(
                ConsumerErrorCodes.ProfilePhotoInvalid,
                "Upload a valid JPEG, PNG, or WebP image up to 2 MB whose declared media type matches the file signature.",
                400);
        }

        await EnsureProfileAsync(userId, utcNow, cancellationToken).ConfigureAwait(false);

        var sha256 = Convert.ToHexStringLower(SHA256.HashData(content));
        var sizeBytes = content.Length;
        var photoUrl = $"/api/v1/personal/profile/photo?v={utcNow.ToUnixTimeMilliseconds()}-{sha256[..8]}";
        var storedCopy = content.ToArray();

        var updatedRows = await db.PersonalUserProfiles
            .Where(x => x.UserIdentityId == userId)
            .ExecuteUpdateAsync(
                setters => setters
                    .SetProperty(x => x.ProfilePhotoContent, storedCopy)
                    .SetProperty(x => x.ProfilePhotoContentType, contentType)
                    .SetProperty(x => x.ProfilePhotoSizeBytes, sizeBytes)
                    .SetProperty(x => x.ProfilePhotoSha256, sha256)
                    .SetProperty(x => x.ProfilePhotoUpdatedAtUtc, utcNow)
                    .SetProperty(x => x.ProfilePhotoUrl, photoUrl)
                    .SetProperty(x => x.UpdatedAtUtc, utcNow),
                cancellationToken)
            .ConfigureAwait(false);
        if (updatedRows == 0)
        {
            return ConsumerResult<ConsumerProfileDto>.Failure(
                ConsumerErrorCodes.NotFound,
                "Consumer profile record was not found.",
                404);
        }

        var dto = await GetProfileAsync(
            userId,
            accountProfileId,
            username,
            displayName,
            email,
            cancellationToken,
            publicUserId,
            qrPayload,
            phone,
            firstName,
            lastName).ConfigureAwait(false);
        return ConsumerResult<ConsumerProfileDto>.Success(dto);
    }

    public async Task<ConsumerProfilePhotoFile?> ReadProfilePhotoAsync(Guid userId, CancellationToken cancellationToken)
    {
        var row = await db.PersonalUserProfiles.AsNoTracking()
            .Where(x => x.UserIdentityId == userId
                && x.ProfilePhotoContent != null
                && x.ProfilePhotoContentType != null)
            .Select(x => new
            {
                x.ProfilePhotoContentType,
                x.ProfilePhotoContent
            })
            .SingleOrDefaultAsync(cancellationToken)
            .ConfigureAwait(false);

        return row is null || row.ProfilePhotoContent is { Length: 0 }
            ? null
            : new ConsumerProfilePhotoFile(row.ProfilePhotoContentType!, row.ProfilePhotoContent!);
    }

    public async Task<ConsumerResult<ConsumerProfileDto>> AddAddressAsync(
        ConsumerCallerContext caller,
        UpsertConsumerAddressRequest request,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        if (!TryNormalizeAddressRequest(request, out var normalized, out var error))
        {
            return ConsumerResult<ConsumerProfileDto>.Failure(ConsumerErrorCodes.Validation, error!, 400);
        }

        var hasAny = await db.PersonalAddresses.AnyAsync(x => x.UserIdentityId == caller.UserId, cancellationToken).ConfigureAwait(false);
        var makePrimary = request.IsPrimary || !hasAny;
        if (makePrimary)
        {
            await ClearPrimaryAsync(caller.UserId, cancellationToken).ConfigureAwait(false);
        }

        var record = new PersonalAddressRecord
        {
            Id = Guid.NewGuid(),
            UserIdentityId = caller.UserId,
            AddressType = normalized.AddressType,
            Country = normalized.Country,
            AddressLine1 = normalized.AddressLine1,
            AddressLine2 = normalized.AddressLine2,
            Barangay = normalized.Barangay,
            CityMunicipality = normalized.CityMunicipality,
            ProvinceState = normalized.ProvinceState,
            PostalCode = normalized.PostalCode,
            IsPrimary = makePrimary,
            CreatedAtUtc = utcNow,
            UpdatedAtUtc = utcNow
        };
        db.PersonalAddresses.Add(record);
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return ConsumerResult<ConsumerProfileDto>.Success(await GetCallerProfileInternalAsync(caller, cancellationToken).ConfigureAwait(false));
    }

    public async Task<ConsumerResult<ConsumerProfileDto>> UpdateAddressAsync(
        ConsumerCallerContext caller,
        Guid addressId,
        UpsertConsumerAddressRequest request,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        var record = await db.PersonalAddresses
            .SingleOrDefaultAsync(x => x.Id == addressId && x.UserIdentityId == caller.UserId, cancellationToken)
            .ConfigureAwait(false);
        if (record is null)
        {
            return ConsumerResult<ConsumerProfileDto>.Failure(ConsumerErrorCodes.NotFound, "Address was not found.", 404);
        }

        if (!TryNormalizeAddressRequest(request, out var normalized, out var error))
        {
            return ConsumerResult<ConsumerProfileDto>.Failure(ConsumerErrorCodes.Validation, error!, 400);
        }

        if (request.IsPrimary)
        {
            await ClearPrimaryAsync(caller.UserId, cancellationToken).ConfigureAwait(false);
        }

        record.AddressType = normalized.AddressType;
        record.Country = normalized.Country;
        record.AddressLine1 = normalized.AddressLine1;
        record.AddressLine2 = normalized.AddressLine2;
        record.Barangay = normalized.Barangay;
        record.CityMunicipality = normalized.CityMunicipality;
        record.ProvinceState = normalized.ProvinceState;
        record.PostalCode = normalized.PostalCode;
        record.IsPrimary = request.IsPrimary || record.IsPrimary;
        record.UpdatedAtUtc = utcNow;
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return ConsumerResult<ConsumerProfileDto>.Success(await GetCallerProfileInternalAsync(caller, cancellationToken).ConfigureAwait(false));
    }

    public async Task<ConsumerResult<ConsumerProfileDto>> DeleteAddressAsync(
        ConsumerCallerContext caller,
        Guid addressId,
        CancellationToken cancellationToken)
    {
        var record = await db.PersonalAddresses
            .SingleOrDefaultAsync(x => x.Id == addressId && x.UserIdentityId == caller.UserId, cancellationToken)
            .ConfigureAwait(false);
        if (record is null)
        {
            return ConsumerResult<ConsumerProfileDto>.Failure(ConsumerErrorCodes.NotFound, "Address was not found.", 404);
        }

        var wasPrimary = record.IsPrimary;
        db.PersonalAddresses.Remove(record);
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);

        if (wasPrimary)
        {
            var next = await db.PersonalAddresses
                .Where(x => x.UserIdentityId == caller.UserId)
                .OrderBy(x => x.CreatedAtUtc)
                .FirstOrDefaultAsync(cancellationToken)
                .ConfigureAwait(false);
            if (next is not null)
            {
                next.IsPrimary = true;
                await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
            }
        }

        return ConsumerResult<ConsumerProfileDto>.Success(await GetCallerProfileInternalAsync(caller, cancellationToken).ConfigureAwait(false));
    }

    public async Task<ConsumerResult<ConsumerProfileDto>> SetPrimaryAddressAsync(
        ConsumerCallerContext caller,
        Guid addressId,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        var record = await db.PersonalAddresses
            .SingleOrDefaultAsync(x => x.Id == addressId && x.UserIdentityId == caller.UserId, cancellationToken)
            .ConfigureAwait(false);
        if (record is null)
        {
            return ConsumerResult<ConsumerProfileDto>.Failure(ConsumerErrorCodes.NotFound, "Address was not found.", 404);
        }

        await ClearPrimaryAsync(caller.UserId, cancellationToken).ConfigureAwait(false);
        record.IsPrimary = true;
        record.UpdatedAtUtc = utcNow;
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return ConsumerResult<ConsumerProfileDto>.Success(await GetCallerProfileInternalAsync(caller, cancellationToken).ConfigureAwait(false));
    }

    public async Task<ConsumerResult<ConsumerConnectionProfileDto>> GetConnectionProfileAsync(
        Guid viewerUserId,
        Guid subjectUserId,
        ConsumerCallerContext? selfContext,
        CancellationToken cancellationToken)
    {
        var profile = await LoadProfileMetadataAsync(subjectUserId, cancellationToken).ConfigureAwait(false);
        var contactRef = await db.PersonalContacts.AsNoTracking()
            .Where(x => !x.IsDeleted && (x.LinkedUserIdentityId == subjectUserId || x.ResolvedUserIdentityId == subjectUserId))
            .OrderByDescending(x => x.OwnerUserIdentityId == viewerUserId)
            .FirstOrDefaultAsync(cancellationToken)
            .ConfigureAwait(false);

        if (profile is null && contactRef is null && viewerUserId != subjectUserId)
        {
            return ConsumerResult<ConsumerConnectionProfileDto>.Failure(ConsumerErrorCodes.NotFound, "User profile was not found.", 404);
        }

        var addresses = await db.PersonalAddresses.AsNoTracking()
            .Where(x => x.UserIdentityId == subjectUserId)
            .OrderByDescending(x => x.IsPrimary)
            .ThenBy(x => x.CreatedAtUtc)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);

        string audience;
        if (viewerUserId == subjectUserId)
        {
            audience = "Self";
        }
        else
        {
            var connected = await IsConnectedPairAsync(viewerUserId, subjectUserId, cancellationToken).ConfigureAwait(false);
            audience = connected ? "Connections" : "Public";
        }

        var showPhoto = profile?.ShowProfilePhoto ?? "Private";
        var showName = profile?.ShowDisplayName ?? "Connections";
        var showCity = profile?.ShowCity ?? "Private";
        var showMobile = profile?.ShowMobile ?? "Private";
        var showEmail = profile?.ShowEmail ?? "Private";

        var displayName = viewerUserId == subjectUserId
            ? selfContext?.DisplayName
            : contactRef?.DisplayName;
        var publicId = viewerUserId == subjectUserId
            ? selfContext?.PublicUserId
            : contactRef?.ResolvedPublicUserId;
        var username = viewerUserId == subjectUserId ? selfContext?.Username : null;
        var phone = viewerUserId == subjectUserId ? selfContext?.Phone : contactRef?.Phone;
        var email = viewerUserId == subjectUserId ? selfContext?.Email : contactRef?.Email;
        var primaryCity = addresses.FirstOrDefault()?.CityMunicipality;

        return ConsumerResult<ConsumerConnectionProfileDto>.Success(new ConsumerConnectionProfileDto(
            subjectUserId,
            publicId,
            username,
            VisibilityAllows(showName, audience) ? displayName : null,
            VisibilityAllows(showPhoto, audience) ? profile?.ProfilePhotoUrl : null,
            VisibilityAllows(showCity, audience) ? primaryCity : null,
            VisibilityAllows(showMobile, audience) ? phone : null,
            VisibilityAllows(showEmail, audience) ? email : null));
    }

    public async Task<ConsumerAccountSettingsDto> GetSettingsAsync(
        Guid userId,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        await EnsureProfileAsync(userId, utcNow, cancellationToken).ConfigureAwait(false);
        var settings = await db.PersonalAccountSettings.AsNoTracking()
            .SingleAsync(x => x.UserIdentityId == userId, cancellationToken)
            .ConfigureAwait(false);
        return ToSettings(settings);
    }

    public async Task<ConsumerResult<ConsumerAccountSettingsDto>> UpdateSettingsAsync(
        Guid userId,
        UpdateConsumerAccountSettingsRequest request,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        await EnsureProfileAsync(userId, utcNow, cancellationToken).ConfigureAwait(false);
        var settings = await db.PersonalAccountSettings
            .SingleAsync(x => x.UserIdentityId == userId, cancellationToken)
            .ConfigureAwait(false);
        if (request.ExpectedVersion is int expected && expected != settings.Version)
        {
            return ConsumerResult<ConsumerAccountSettingsDto>.Failure(
                ConsumerErrorCodes.Conflict,
                "Account settings were updated by another request.",
                409);
        }

        settings.EmailNotificationsEnabled = request.EmailNotificationsEnabled;
        settings.PushNotificationsEnabled = request.PushNotificationsEnabled;
        settings.InAppNotificationsEnabled = request.InAppNotificationsEnabled;
        settings.ReminderNotificationsEnabled = request.ReminderNotificationsEnabled;
        settings.UpdatedAtUtc = utcNow;
        settings.Version += 1;
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return ConsumerResult<ConsumerAccountSettingsDto>.Success(ToSettings(settings));
    }

    // =========================================================================
    // CONTACTS, LINKING, BLOCKING & CONNECTIONS
    // =========================================================================

    public async Task<IReadOnlyList<ConsumerContactDto>> ListContactsAsync(
        Guid ownerId,
        bool deleted,
        CancellationToken cancellationToken,
        int? page = null,
        int? pageSize = null)
    {
        var (skip, take) = NormalizePaging(page, pageSize);
        var rows = await db.PersonalContacts.AsNoTracking()
            .Where(x => x.OwnerUserIdentityId == ownerId && x.IsDeleted == deleted)
            .OrderBy(x => x.DisplayName)
            .ThenBy(x => x.Id)
            .Skip(skip)
            .Take(take)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);
        return rows.Select(ToContact).ToList();
    }

    public async Task<ConsumerContactDto?> GetContactAsync(Guid ownerId, Guid contactId, CancellationToken cancellationToken)
    {
        var row = await db.PersonalContacts.AsNoTracking()
            .SingleOrDefaultAsync(x => x.Id == contactId && x.OwnerUserIdentityId == ownerId && !x.IsDeleted, cancellationToken)
            .ConfigureAwait(false);
        return row is null ? null : ToContact(row);
    }

    public async Task<ConsumerResult<ConsumerContactDto>> CreateContactAsync(
        Guid ownerId,
        CreateConsumerContactRequest request,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken,
        ConsumerResolvedPublicUser? resolvedTarget = null)
    {
        if (string.IsNullOrWhiteSpace(request.DisplayName) || request.DisplayName.Trim().Length > 150)
        {
            return ConsumerResult<ConsumerContactDto>.Failure(
                ConsumerErrorCodes.Validation,
                "Display name is required and must be at most 150 characters.",
                400);
        }

        var normalizedEmail = NormalizeEmailOrNull(request.Email);
        if (request.Email is not null && !string.IsNullOrWhiteSpace(request.Email) && normalizedEmail is null)
        {
            return ConsumerResult<ConsumerContactDto>.Failure(
                ConsumerErrorCodes.Validation,
                "Contact email format is invalid.",
                400);
        }

        var targetPublicId = TrimOrNull(request.ResolvedPublicUserId ?? request.PublicUserId);
        var targetUserId = request.ResolvedUserIdentityId ?? request.LinkedUserIdentityId;

        if (resolvedTarget is not null)
        {
            if (resolvedTarget.IsSelf || resolvedTarget.UserIdentityId == ownerId)
            {
                return ConsumerResult<ConsumerContactDto>.Failure(
                    ConsumerErrorCodes.Validation,
                    "You cannot add yourself as a contact.",
                    400);
            }

            if (!resolvedTarget.IsActive)
            {
                return ConsumerResult<ConsumerContactDto>.Failure(
                    ConsumerErrorCodes.NotFound,
                    "ExItS user was not found.",
                    404);
            }

            targetUserId = resolvedTarget.UserIdentityId;
            targetPublicId = resolvedTarget.PublicUserId;
        }
        else if (targetUserId == ownerId)
        {
            return ConsumerResult<ConsumerContactDto>.Failure(
                ConsumerErrorCodes.Validation,
                "You cannot add yourself as a contact.",
                400);
        }

        // Idempotent replay by ContactId
        if (request.ContactId is Guid stickyId && stickyId != Guid.Empty)
        {
            var existingById = await db.PersonalContacts.AsNoTracking()
                .SingleOrDefaultAsync(x => x.Id == stickyId, cancellationToken)
                .ConfigureAwait(false);
            if (existingById is not null)
            {
                if (existingById.OwnerUserIdentityId != ownerId
                    || !string.Equals(existingById.DisplayName, request.DisplayName.Trim(), StringComparison.Ordinal))
                {
                    return ConsumerResult<ConsumerContactDto>.Failure(
                        ConsumerErrorCodes.UtangIdempotencyConflict,
                        "Contact idempotency key already exists with different parameters.",
                        409);
                }

                return ConsumerResult<ConsumerContactDto>.Success(ToContact(existingById), 200);
            }
        }

        if (normalizedEmail is not null)
        {
            var dupEmail = await db.PersonalContacts.AsNoTracking()
                .AnyAsync(
                    x => x.OwnerUserIdentityId == ownerId && !x.IsDeleted && x.NormalizedEmail == normalizedEmail,
                    cancellationToken)
                .ConfigureAwait(false);
            if (dupEmail)
            {
                return ConsumerResult<ConsumerContactDto>.Failure(
                    ConsumerErrorCodes.ContactEmailConflict,
                    "An active contact with this email already exists.",
                    409);
            }
        }

        if (targetUserId is Guid resolvedGuid && resolvedGuid != Guid.Empty)
        {
            var dupIdentity = await db.PersonalContacts.AsNoTracking()
                .AnyAsync(
                    x => x.OwnerUserIdentityId == ownerId
                        && !x.IsDeleted
                        && (x.ResolvedUserIdentityId == resolvedGuid || x.LinkedUserIdentityId == resolvedGuid),
                    cancellationToken)
                .ConfigureAwait(false);
            if (dupIdentity)
            {
                return ConsumerResult<ConsumerContactDto>.Failure(
                    ConsumerErrorCodes.ContactIdentityConflict,
                    "An active contact for this ExItS user already exists.",
                    409);
            }
        }

        var record = new PersonalContactRecord
        {
            Id = request.ContactId is Guid id && id != Guid.Empty ? id : Guid.NewGuid(),
            OwnerUserIdentityId = ownerId,
            DisplayName = request.DisplayName.Trim(),
            Phone = TrimOrNull(request.Phone),
            Email = normalizedEmail,
            ResolvedUserIdentityId = targetUserId is Guid u && u != Guid.Empty ? u : null,
            ResolvedPublicUserId = targetPublicId,
            LinkedUserIdentityId = null,
            ConnectedAtUtc = null,
            Status = targetUserId is Guid uid && uid != Guid.Empty ? "Identified" : "Local",
            CreatedAtUtc = utcNow,
            UpdatedAtUtc = utcNow
        };
        db.PersonalContacts.Add(record);
        try
        {
            await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        }
        catch (DbUpdateException ex) when (IsUniqueViolation(ex, out var constraintName))
        {
            db.ChangeTracker.Clear();
            if (string.Equals(constraintName, "PK_personal_contacts", StringComparison.OrdinalIgnoreCase)
                && request.ContactId is Guid raceId
                && raceId != Guid.Empty)
            {
                var racedExisting = await db.PersonalContacts.AsNoTracking()
                    .SingleOrDefaultAsync(x => x.Id == raceId, cancellationToken)
                    .ConfigureAwait(false);
                if (racedExisting is not null
                    && racedExisting.OwnerUserIdentityId == ownerId
                    && string.Equals(racedExisting.DisplayName, request.DisplayName.Trim(), StringComparison.Ordinal))
                {
                    return ConsumerResult<ConsumerContactDto>.Success(ToContact(racedExisting), 200);
                }

                return ConsumerResult<ConsumerContactDto>.Failure(
                    ConsumerErrorCodes.UtangIdempotencyConflict,
                    "Contact idempotency key already exists with different parameters.",
                    409);
            }

            if (string.Equals(constraintName, "ux_personal_contacts_owner_active_email", StringComparison.OrdinalIgnoreCase))
            {
                return ConsumerResult<ConsumerContactDto>.Failure(
                    ConsumerErrorCodes.ContactEmailConflict,
                    "An active contact with this email already exists.",
                    409);
            }

            return ConsumerResult<ConsumerContactDto>.Failure(
                ConsumerErrorCodes.Conflict,
                "A conflicting contact already exists.",
                409);
        }

        return ConsumerResult<ConsumerContactDto>.Success(ToContact(record), 201);
    }

    public async Task<ConsumerResult<ConsumerContactDto>> UpdateContactAsync(
        Guid ownerId,
        Guid contactId,
        UpdateConsumerContactRequest request,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken,
        ConsumerResolvedPublicUser? resolvedTarget = null)
    {
        if (string.IsNullOrWhiteSpace(request.DisplayName) || request.DisplayName.Trim().Length > 150)
        {
            return ConsumerResult<ConsumerContactDto>.Failure(
                ConsumerErrorCodes.Validation,
                "Display name is required and must be at most 150 characters.",
                400);
        }

        var record = await ActiveOwnedContactAsync(ownerId, contactId, cancellationToken).ConfigureAwait(false);
        if (record is null)
        {
            return ConsumerResult<ConsumerContactDto>.Failure(ConsumerErrorCodes.NotFound, "Contact was not found.", 404);
        }

        var normalizedEmail = NormalizeEmailOrNull(request.Email);
        if (request.Email is not null && !string.IsNullOrWhiteSpace(request.Email) && normalizedEmail is null)
        {
            return ConsumerResult<ConsumerContactDto>.Failure(
                ConsumerErrorCodes.Validation,
                "Contact email format is invalid.",
                400);
        }

        if (normalizedEmail is not null && !string.Equals(record.NormalizedEmail ?? record.Email, normalizedEmail, StringComparison.OrdinalIgnoreCase))
        {
            var dupEmail = await db.PersonalContacts.AsNoTracking()
                .AnyAsync(
                    x => x.OwnerUserIdentityId == ownerId && x.Id != contactId && !x.IsDeleted && x.NormalizedEmail == normalizedEmail,
                    cancellationToken)
                .ConfigureAwait(false);
            if (dupEmail)
            {
                return ConsumerResult<ConsumerContactDto>.Failure(
                    ConsumerErrorCodes.ContactEmailConflict,
                    "An active contact with this email already exists.",
                    409);
            }
        }

        if (resolvedTarget is not null)
        {
            if (resolvedTarget.IsSelf || resolvedTarget.UserIdentityId == ownerId)
            {
                return ConsumerResult<ConsumerContactDto>.Failure(
                    ConsumerErrorCodes.Validation,
                    "You cannot link yourself as a contact.",
                    400);
            }

            record.ResolvedUserIdentityId = resolvedTarget.UserIdentityId;
            record.ResolvedPublicUserId = resolvedTarget.PublicUserId;
        }
        else if (request.ResolvedUserIdentityId is Guid rid && rid != Guid.Empty)
        {
            if (rid == ownerId)
            {
                return ConsumerResult<ConsumerContactDto>.Failure(
                    ConsumerErrorCodes.Validation,
                    "You cannot link yourself as a contact.",
                    400);
            }

            record.ResolvedUserIdentityId = rid;
            record.ResolvedPublicUserId = TrimOrNull(request.ResolvedPublicUserId ?? request.PublicUserId) ?? record.ResolvedPublicUserId;
        }

        record.DisplayName = request.DisplayName.Trim();
        record.Phone = TrimOrNull(request.Phone);
        record.Email = normalizedEmail;
        record.Status = ComputeContactStatus(record);
        record.UpdatedAtUtc = utcNow;
        try
        {
            await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        }
        catch (DbUpdateException ex) when (IsUniqueViolation(ex, out _))
        {
            db.ChangeTracker.Clear();
            return ConsumerResult<ConsumerContactDto>.Failure(
                ConsumerErrorCodes.ContactEmailConflict,
                "An active contact with this email already exists.",
                409);
        }

        return ConsumerResult<ConsumerContactDto>.Success(ToContact(record));
    }

    public async Task<ConsumerResult<ConsumerContactDto>> LinkContactAsync(
        Guid ownerId,
        Guid contactId,
        LinkConsumerContactRequest request,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken,
        ConsumerResolvedPublicUser? resolvedTarget = null)
    {
        var record = await ActiveOwnedContactAsync(ownerId, contactId, cancellationToken).ConfigureAwait(false);
        if (record is null)
        {
            return ConsumerResult<ConsumerContactDto>.Failure(ConsumerErrorCodes.NotFound, "Contact was not found.", 404);
        }

        var targetUserId = resolvedTarget?.UserIdentityId ?? request.LinkedUserIdentityId;
        var targetPublicId = resolvedTarget?.PublicUserId ?? TrimOrNull(request.PublicUserId);
        if (targetUserId is not Guid uid || uid == Guid.Empty)
        {
            return ConsumerResult<ConsumerContactDto>.Failure(
                ConsumerErrorCodes.NotFound,
                "ExItS user could not be resolved.",
                404);
        }

        if (uid == ownerId || resolvedTarget?.IsSelf == true)
        {
            return ConsumerResult<ConsumerContactDto>.Failure(
                ConsumerErrorCodes.Validation,
                "You cannot link a contact to your own ExItS account.",
                400);
        }

        if (record.LinkedUserIdentityId is Guid existingLinked && existingLinked != uid)
        {
            return ConsumerResult<ConsumerContactDto>.Failure(
                ConsumerErrorCodes.Conflict,
                "Contact is already connected to another ExItS user.",
                409);
        }

        var duplicate = await db.PersonalContacts.AsNoTracking()
            .AnyAsync(
                x => x.OwnerUserIdentityId == ownerId
                    && x.Id != contactId
                    && !x.IsDeleted
                    && (x.ResolvedUserIdentityId == uid || x.LinkedUserIdentityId == uid),
                cancellationToken)
            .ConfigureAwait(false);
        if (duplicate)
        {
            return ConsumerResult<ConsumerContactDto>.Failure(
                ConsumerErrorCodes.ContactIdentityConflict,
                "Another active contact already points to this ExItS user.",
                409);
        }

        record.ResolvedUserIdentityId = uid;
        record.ResolvedPublicUserId = targetPublicId ?? record.ResolvedPublicUserId;
        record.Status = ComputeContactStatus(record);
        record.UpdatedAtUtc = utcNow;
        try
        {
            await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        }
        catch (DbUpdateException ex) when (IsUniqueViolation(ex, out _))
        {
            db.ChangeTracker.Clear();
            return ConsumerResult<ConsumerContactDto>.Failure(
                ConsumerErrorCodes.ContactIdentityConflict,
                "Another active contact already points to this ExItS user.",
                409);
        }

        return ConsumerResult<ConsumerContactDto>.Success(ToContact(record));
    }

    public async Task<ConsumerResult<ConsumerContactDeleteEligibilityDto>> AssessContactDeleteEligibilityAsync(
        Guid ownerId,
        Guid contactId,
        CancellationToken cancellationToken)
    {
        var contact = await db.PersonalContacts.AsNoTracking()
            .SingleOrDefaultAsync(x => x.Id == contactId && x.OwnerUserIdentityId == ownerId, cancellationToken)
            .ConfigureAwait(false);
        if (contact is null)
        {
            return ConsumerResult<ConsumerContactDeleteEligibilityDto>.Failure(
                ConsumerErrorCodes.NotFound,
                "Contact was not found.",
                404);
        }

        var eligibility = await ComputeContactDeleteEligibilityAsync(ownerId, contact, cancellationToken).ConfigureAwait(false);
        return ConsumerResult<ConsumerContactDeleteEligibilityDto>.Success(eligibility);
    }

    public async Task<ConsumerResult<ConsumerContactDto>> SoftDeleteContactAsync(
        Guid ownerId,
        Guid contactId,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        var record = await OwnedContactAsync(ownerId, contactId, cancellationToken).ConfigureAwait(false);
        if (record is null)
        {
            return ConsumerResult<ConsumerContactDto>.Failure(ConsumerErrorCodes.NotFound, "Contact was not found.", 404);
        }

        if (record.IsDeleted)
        {
            return ConsumerResult<ConsumerContactDto>.Success(ToContact(record));
        }

        var eligibility = await ComputeContactDeleteEligibilityAsync(ownerId, record, cancellationToken).ConfigureAwait(false);
        if (!eligibility.CanDelete)
        {
            return ConsumerResult<ConsumerContactDto>.Failure(
                ConsumerErrorCodes.ContactDeleteBlocked,
                $"Contact cannot be deleted: {string.Join(", ", eligibility.BlockingReasons)}.",
                409);
        }

        record.IsDeleted = true;
        record.DeletedAtUtc = utcNow;
        record.DeletedByUserId = ownerId;
        record.Status = "Deleted";
        record.UpdatedAtUtc = utcNow;
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return ConsumerResult<ConsumerContactDto>.Success(ToContact(record));
    }

    public async Task<ConsumerResult<ConsumerContactDto>> RestoreContactAsync(
        Guid ownerId,
        Guid contactId,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        var record = await OwnedContactAsync(ownerId, contactId, cancellationToken).ConfigureAwait(false);
        if (record is null)
        {
            return ConsumerResult<ConsumerContactDto>.Failure(ConsumerErrorCodes.NotFound, "Contact was not found.", 404);
        }

        if (!record.IsDeleted)
        {
            return ConsumerResult<ConsumerContactDto>.Success(ToContact(record));
        }

        var normalizedRestoreEmail = NormalizeEmailOrNull(record.Email);
        if (normalizedRestoreEmail is not null)
        {
            var conflict = await db.PersonalContacts.AsNoTracking()
                .AnyAsync(
                    x => x.OwnerUserIdentityId == ownerId
                        && x.Id != contactId
                        && !x.IsDeleted
                        && x.NormalizedEmail == normalizedRestoreEmail,
                    cancellationToken)
                .ConfigureAwait(false);
            if (conflict)
            {
                return ConsumerResult<ConsumerContactDto>.Failure(
                    ConsumerErrorCodes.ContactEmailConflict,
                    "Another active contact already uses this email address.",
                    409);
            }
        }

        record.Email = normalizedRestoreEmail;
        record.IsDeleted = false;
        record.DeletedAtUtc = null;
        record.DeletedByUserId = null;
        record.Status = ComputeContactStatus(record);
        record.UpdatedAtUtc = utcNow;
        try
        {
            await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        }
        catch (DbUpdateException ex) when (IsUniqueViolation(ex, out _))
        {
            db.ChangeTracker.Clear();
            return ConsumerResult<ConsumerContactDto>.Failure(
                ConsumerErrorCodes.ContactEmailConflict,
                "Another active contact already uses this email address.",
                409);
        }

        return ConsumerResult<ConsumerContactDto>.Success(ToContact(record));
    }

    public async Task<ConsumerResult<ConsumerContactDto>> SetContactBlockedAsync(
        Guid ownerId,
        Guid contactId,
        bool blocked,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        var record = await ActiveOwnedContactAsync(ownerId, contactId, cancellationToken).ConfigureAwait(false);
        if (record is null)
        {
            return ConsumerResult<ConsumerContactDto>.Failure(ConsumerErrorCodes.NotFound, "Contact was not found.", 404);
        }

        var peerId = record.ResolvedUserIdentityId ?? record.LinkedUserIdentityId;
        if (blocked && (peerId is null || peerId == Guid.Empty))
        {
            return ConsumerResult<ConsumerContactDto>.Failure(
                ConsumerErrorCodes.Validation,
                "Only identified ExItS contacts can be blocked.",
                400);
        }

        if (blocked)
        {
            record.BlockedAtUtc = utcNow;
            if (peerId is Guid peer && peer != Guid.Empty)
            {
                await UnlinkSymmetricInternalAsync(record, ownerId, peer, utcNow, cancellationToken).ConfigureAwait(false);
                await RevokePendingRequestsBetweenAsync(ownerId, peer, utcNow, cancellationToken).ConfigureAwait(false);
            }
        }
        else
        {
            record.BlockedAtUtc = null;
        }

        record.Status = ComputeContactStatus(record);
        record.UpdatedAtUtc = utcNow;
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return ConsumerResult<ConsumerContactDto>.Success(ToContact(record));
    }

    // =========================================================================
    // SHARED & PRIVATE UTANG LEDGER, ENTRIES, SETTLEMENT, CLOSE & DASHBOARD
    // =========================================================================

    public async Task<IReadOnlyList<ConsumerRelationshipDto>> ListRelationshipsAsync(
        Guid userId,
        string perspective,
        CancellationToken cancellationToken,
        int? page = null,
        int? pageSize = null)
    {
        var (skip, take) = NormalizePaging(page, pageSize);
        var rows = await VisibleRelationships(userId)
            .AsNoTracking()
            .OrderByDescending(x => x.UpdatedAtUtc)
            .ThenByDescending(x => x.Id)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);

        var relIds = rows.Select(x => x.Id).ToList();
        var pendingDeltas = relIds.Count == 0
            ? new Dictionary<Guid, decimal>()
            : await db.PersonalUtangEntries.AsNoTracking()
                .Where(x => relIds.Contains(x.RelationshipId) && x.Status == "Pending")
                .GroupBy(x => x.RelationshipId)
                .Select(g => new { RelationshipId = g.Key, Delta = g.Sum(e => e.SignedDelta) })
                .ToDictionaryAsync(x => x.RelationshipId, x => x.Delta, cancellationToken)
                .ConfigureAwait(false);

        return rows
            .Select(row => ToRelationship(
                row,
                userId,
                balanceOverride: row.CurrentBalance + pendingDeltas.GetValueOrDefault(row.Id, 0m)))
            .Where(dto => MatchesPerspective(dto, perspective))
            .Skip(skip)
            .Take(take)
            .ToList();
    }

    public async Task<ConsumerRelationshipDto?> GetRelationshipAsync(
        Guid userId,
        Guid relationshipId,
        CancellationToken cancellationToken)
    {
        var row = await VisibleRelationships(userId).AsNoTracking()
            .SingleOrDefaultAsync(x => x.Id == relationshipId, cancellationToken)
            .ConfigureAwait(false);
        if (row is null)
        {
            return null;
        }

        var pendingDelta = await db.PersonalUtangEntries.AsNoTracking()
            .Where(x => x.RelationshipId == relationshipId && x.Status == "Pending")
            .SumAsync(x => (decimal?)x.SignedDelta, cancellationToken)
            .ConfigureAwait(false) ?? 0m;
        return ToRelationship(row, userId, balanceOverride: row.CurrentBalance + pendingDelta);
    }

    public async Task<ConsumerUtangBalanceDto?> GetRelationshipBalanceAsync(
        Guid userId,
        Guid relationshipId,
        CancellationToken cancellationToken)
    {
        var dto = await GetRelationshipAsync(userId, relationshipId, cancellationToken).ConfigureAwait(false);
        return dto is null
            ? null
            : new ConsumerUtangBalanceDto(
                dto.Id,
                dto.CurrentBalance,
                dto.CurrencyCode,
                dto.Version,
                dto.UpdatedAtUtc);
    }

    public async Task<ConsumerResult<ConsumerRelationshipDto>> CreateRelationshipAsync(
        Guid userId,
        CreateConsumerRelationshipRequest request,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        var currency = NormalizeCurrencyCode(request.CurrencyCode);
        if (currency is null)
        {
            return ConsumerResult<ConsumerRelationshipDto>.Failure(
                ConsumerErrorCodes.Validation,
                "Currency code must be a valid 3-letter ISO code.",
                400);
        }

        if (request.InitialLoanAmount is decimal badAmt && badAmt < 0m)
        {
            return ConsumerResult<ConsumerRelationshipDto>.Failure(
                ConsumerErrorCodes.Validation,
                "Initial loan amount cannot be negative.",
                400);
        }

        if (request.InitialLoanAmount is decimal reqAmt && reqAmt > 0m && string.IsNullOrWhiteSpace(request.InitialLoanNotes))
        {
            return ConsumerResult<ConsumerRelationshipDto>.Failure(
                ConsumerErrorCodes.NotesRequired,
                "A purpose / note is required for this Utang entry.",
                400);
        }

        // Idempotent replay by RelationshipId
        if (request.RelationshipId is Guid existingRelId && existingRelId != Guid.Empty)
        {
            var existingRel = await db.PersonalDebtRelationships.AsNoTracking()
                .SingleOrDefaultAsync(x => x.Id == existingRelId, cancellationToken)
                .ConfigureAwait(false);
            if (existingRel is not null)
            {
                if (!CanSee(existingRel, userId)
                    || existingRel.LedgerOwnerUserIdentityId != userId
                    || !string.Equals(existingRel.CurrencyCode, currency, StringComparison.OrdinalIgnoreCase))
                {
                    return ConsumerResult<ConsumerRelationshipDto>.Failure(
                        ConsumerErrorCodes.UtangIdempotencyConflict,
                        "A debt relationship with this idempotency key already exists with different parameters.",
                        409);
                }

                var expectedInitial = request.InitialLoanAmount is decimal initAmt && initAmt > 0m ? initAmt : 0m;
                var firstEntry = await db.PersonalUtangEntries.AsNoTracking()
                    .Where(x => x.RelationshipId == existingRel.Id)
                    .OrderBy(x => x.CreatedAtUtc)
                    .FirstOrDefaultAsync(cancellationToken)
                    .ConfigureAwait(false);
                var actualInitial = firstEntry?.Amount ?? 0m;
                if (actualInitial != expectedInitial)
                {
                    return ConsumerResult<ConsumerRelationshipDto>.Failure(
                        ConsumerErrorCodes.UtangIdempotencyConflict,
                        "A debt relationship with this idempotency key already exists with a different initial loan.",
                        409);
                }

                return ConsumerResult<ConsumerRelationshipDto>.Success(ToRelationship(existingRel, userId), 200);
            }
        }

        // Canonicalize Creditor & Debtor Parties (strictly enforcing Party XOR: userId XOR contactId on EACH side!)
        var canonical = await CanonicalizeRelationshipPartiesAsync(userId, request, utcNow, cancellationToken)
            .ConfigureAwait(false);
        if (!canonical.IsSuccess)
        {
            return ConsumerResult<ConsumerRelationshipDto>.Failure(
                canonical.ErrorCode!,
                canonical.ErrorMessage!,
                canonical.StatusCode);
        }

        var (creditorUser, creditorContact, debtorUser, debtorContact, shareOutcome, sharedCounterpartyUser) = canonical.Value!;

        var relationship = new PersonalDebtRelationshipRecord
        {
            Id = request.RelationshipId is Guid rid && rid != Guid.Empty ? rid : Guid.NewGuid(),
            LedgerOwnerUserIdentityId = userId,
            CreditorUserIdentityId = creditorUser,
            CreditorContactId = creditorContact,
            DebtorUserIdentityId = debtorUser,
            DebtorContactId = debtorContact,
            CurrencyCode = currency,
            CurrentBalance = 0m,
            DueDateUtc = request.DueDateUtc,
            TransactionDate = request.TransactionDate,
            Status = "Active",
            CreatedAtUtc = utcNow,
            UpdatedAtUtc = utcNow,
            AggregateVersion = 1
        };
        db.PersonalDebtRelationships.Add(relationship);

        if (request.InitialLoanAmount is decimal amount && amount > 0m)
        {
            // Owner-model: ledger owner's recorded entries (both private and shared) are Confirmed immediately,
            // updating CurrentBalance and setting entry.BalanceAfter = relationship.CurrentBalance!
            relationship.CurrentBalance = amount;
            var entry = CreateEntry(
                request.InitialLoanEntryId,
                relationship,
                "Loan",
                amount,
                signedDelta: amount,
                balanceAfter: amount,
                userId,
                utcNow,
                status: "Confirmed",
                request.InitialLoanNotes,
                request.DueDateUtc,
                request.TransactionDate,
                intent: "Regular",
                settlementSnapshot: null,
                confirmationSource: sharedCounterpartyUser.HasValue ? "OwnerRecorded" : "None");
            db.PersonalUtangEntries.Add(entry);

            if (sharedCounterpartyUser is Guid counterpartyId)
            {
                await MaybeNotifySharedCounterpartyAsync(
                    userId,
                    counterpartyId,
                    relationship.Id,
                    "Shared Utang created",
                    "A connected person shared a new Utang ledger with you.",
                    utcNow,
                    cancellationToken).ConfigureAwait(false);
            }
        }

        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return ConsumerResult<ConsumerRelationshipDto>.Success(
            ToRelationship(relationship, userId, shareOutcome: shareOutcome),
            201);
    }

    public async Task<ConsumerResult<IReadOnlyList<ConsumerUtangEntryDto>>> ListHistoryAsync(
        Guid userId,
        Guid relationshipId,
        CancellationToken cancellationToken,
        int? page = null,
        int? pageSize = null)
    {
        var relationship = await VisibleRelationships(userId).AsNoTracking()
            .SingleOrDefaultAsync(x => x.Id == relationshipId, cancellationToken)
            .ConfigureAwait(false);
        if (relationship is null)
        {
            return ConsumerResult<IReadOnlyList<ConsumerUtangEntryDto>>.Failure(
                ConsumerErrorCodes.NotFound,
                "Relationship was not found.",
                404);
        }

        var (skip, take) = NormalizePaging(page, pageSize);
        var rows = await db.PersonalUtangEntries.AsNoTracking()
            .Where(x => x.RelationshipId == relationshipId)
            .OrderByDescending(x => x.CreatedAtUtc)
            .ThenByDescending(x => x.Id)
            .Skip(skip)
            .Take(take)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);
        return ConsumerResult<IReadOnlyList<ConsumerUtangEntryDto>>.Success(
            rows.Select(row => ToEntry(row, relationship, userId)).ToList());
    }

    public async Task<ConsumerUtangEntryDto?> GetEntryAsync(Guid userId, Guid entryId, CancellationToken cancellationToken)
    {
        var entry = await db.PersonalUtangEntries.AsNoTracking()
            .SingleOrDefaultAsync(x => x.Id == entryId, cancellationToken)
            .ConfigureAwait(false);
        if (entry is null)
        {
            return null;
        }

        var relationship = await VisibleRelationships(userId).AsNoTracking()
            .SingleOrDefaultAsync(x => x.Id == entry.RelationshipId, cancellationToken)
            .ConfigureAwait(false);
        return relationship is null ? null : ToEntry(entry, relationship, userId);
    }

    public async Task<ConsumerResult<ConsumerUtangEntryDto>> RecordEntryAsync(
        Guid userId,
        Guid relationshipId,
        RecordConsumerUtangEntryRequest request,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        var relationship = await db.PersonalDebtRelationships
            .SingleOrDefaultAsync(x => x.Id == relationshipId, cancellationToken)
            .ConfigureAwait(false);
        if (relationship is null || !CanSee(relationship, userId))
        {
            return ConsumerResult<ConsumerUtangEntryDto>.Failure(
                ConsumerErrorCodes.NotFound,
                "Relationship was not found.",
                404);
        }

        if (relationship.LedgerOwnerUserIdentityId != userId)
        {
            return ConsumerResult<ConsumerUtangEntryDto>.Failure(
                ConsumerErrorCodes.UtangNotLedgerOwner,
                "Only the ledger owner may record Utang entries on this ledger.",
                403);
        }

        if (!TrySignedDelta(request, out var canonicalEntryType, out var signedDelta, out var error))
        {
            return ConsumerResult<ConsumerUtangEntryDto>.Failure(error!.Value.Code, error.Value.Message, 400);
        }

        // Idempotent EntryId check BEFORE version / status checks (matching Platform RecordPersonalUtangEntry)
        if (request.EntryId is Guid stickyEntryId && stickyEntryId != Guid.Empty)
        {
            var existingEntry = await db.PersonalUtangEntries.AsNoTracking()
                .SingleOrDefaultAsync(x => x.Id == stickyEntryId, cancellationToken)
                .ConfigureAwait(false);
            if (existingEntry is not null)
            {
                if (existingEntry.RelationshipId != relationshipId
                    || !string.Equals(existingEntry.EntryType, canonicalEntryType, StringComparison.OrdinalIgnoreCase)
                    || existingEntry.Amount != request.Amount
                    || existingEntry.SignedDelta != signedDelta
                    || !string.Equals(existingEntry.Intent, "Regular", StringComparison.OrdinalIgnoreCase))
                {
                    return ConsumerResult<ConsumerUtangEntryDto>.Failure(
                        ConsumerErrorCodes.UtangIdempotencyConflict,
                        "An Utang entry with this idempotency key already exists with different parameters.",
                        409);
                }

                return ConsumerResult<ConsumerUtangEntryDto>.Success(ToEntry(existingEntry, relationship, userId), 200);
            }
        }

        var lockedError = await EnsureRelationshipMutableAsync(relationship, cancellationToken).ConfigureAwait(false);
        if (lockedError is not null)
        {
            return ConsumerResult<ConsumerUtangEntryDto>.Failure(lockedError.Value.Code, lockedError.Value.Message, 409);
        }

        if (request.ExpectedVersion is int expected && expected != relationship.AggregateVersion)
        {
            return ConsumerResult<ConsumerUtangEntryDto>.Failure(
                ConsumerErrorCodes.Conflict,
                "Relationship was updated by another request.",
                409);
        }

        // Owner-model: entries recorded by LedgerOwnerUserIdentityId are Confirmed immediately!
        var isShared = IsSharedLinked(relationship);
        var newBalance = relationship.CurrentBalance + signedDelta;
        var entry = CreateEntry(
            request.EntryId,
            relationship,
            canonicalEntryType,
            request.Amount,
            signedDelta,
            balanceAfter: newBalance,
            userId,
            utcNow,
            status: "Confirmed",
            request.Notes,
            request.DueDateUtc,
            request.TransactionDate,
            intent: "Regular",
            settlementSnapshot: null,
            confirmationSource: isShared ? "OwnerRecorded" : "None");

        db.PersonalUtangEntries.Add(entry);
        relationship.CurrentBalance = newBalance;
        if (request.DueDateUtc.HasValue)
        {
            relationship.DueDateUtc = request.DueDateUtc;
        }

        if (request.TransactionDate.HasValue)
        {
            relationship.TransactionDate = request.TransactionDate;
        }

        relationship.UpdatedAtUtc = utcNow;
        relationship.AggregateVersion += 1;

        if (isShared)
        {
            var counterparty = relationship.CreditorUserIdentityId == userId
                ? relationship.DebtorUserIdentityId
                : relationship.CreditorUserIdentityId;
            if (counterparty is Guid cpId && cpId != Guid.Empty)
            {
                await MaybeNotifySharedCounterpartyAsync(
                    userId,
                    cpId,
                    relationship.Id,
                    "Shared Utang updated",
                    $"A {canonicalEntryType.ToLowerInvariant()} entry was recorded on your shared Utang ledger.",
                    utcNow,
                    cancellationToken).ConfigureAwait(false);
            }
        }

        try
        {
            await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        }
        catch (DbUpdateConcurrencyException)
        {
            db.ChangeTracker.Clear();
            return ConsumerResult<ConsumerUtangEntryDto>.Failure(
                ConsumerErrorCodes.Conflict,
                "Relationship was updated by another request.",
                409);
        }
        catch (DbUpdateException) when (request.EntryId is Guid racedId && racedId != Guid.Empty)
        {
            db.ChangeTracker.Clear();
            var raced = await db.PersonalUtangEntries.AsNoTracking()
                .SingleOrDefaultAsync(x => x.Id == racedId, cancellationToken)
                .ConfigureAwait(false);
            var refreshedRel = await db.PersonalDebtRelationships.AsNoTracking()
                .SingleOrDefaultAsync(x => x.Id == relationshipId, cancellationToken)
                .ConfigureAwait(false);
            if (raced is not null
                && refreshedRel is not null
                && raced.RelationshipId == relationshipId
                && string.Equals(raced.EntryType, canonicalEntryType, StringComparison.OrdinalIgnoreCase)
                && raced.Amount == request.Amount
                && raced.SignedDelta == signedDelta)
            {
                return ConsumerResult<ConsumerUtangEntryDto>.Success(ToEntry(raced, refreshedRel, userId), 200);
            }

            return ConsumerResult<ConsumerUtangEntryDto>.Failure(
                ConsumerErrorCodes.UtangIdempotencyConflict,
                "An Utang entry with this idempotency key already exists with different parameters.",
                409);
        }

        return ConsumerResult<ConsumerUtangEntryDto>.Success(ToEntry(entry, relationship, userId), 201);
    }

    public Task<ConsumerResult<ConsumerUtangEntryDto>> ConfirmEntryAsync(
        Guid userId,
        Guid relationshipId,
        Guid entryId,
        int? expectedVersion,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken) =>
        ResolveEntryAsync(userId, relationshipId, entryId, expectedVersion, utcNow, "Confirmed", null, cancellationToken);

    public Task<ConsumerResult<ConsumerUtangEntryDto>> DisputeEntryAsync(
        Guid userId,
        Guid relationshipId,
        Guid entryId,
        string? reason,
        int? expectedVersion,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken) =>
        ResolveEntryAsync(userId, relationshipId, entryId, expectedVersion, utcNow, "Disputed", reason, cancellationToken);

    public Task<ConsumerResult<ConsumerUtangEntryDto>> CancelEntryAsync(
        Guid userId,
        Guid relationshipId,
        Guid entryId,
        int? expectedVersion,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken) =>
        ResolveEntryAsync(userId, relationshipId, entryId, expectedVersion, utcNow, "Cancelled", null, cancellationToken);

    public async Task<ConsumerResult<SettleConsumerRelationshipResultDto>> SettleAsync(
        Guid userId,
        Guid relationshipId,
        SettleConsumerRelationshipRequest request,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        var relationship = await db.PersonalDebtRelationships
            .SingleOrDefaultAsync(x => x.Id == relationshipId, cancellationToken)
            .ConfigureAwait(false);
        if (relationship is null || !CanSee(relationship, userId))
        {
            return ConsumerResult<SettleConsumerRelationshipResultDto>.Failure(
                ConsumerErrorCodes.NotFound,
                "Relationship was not found.",
                404);
        }

        if (relationship.LedgerOwnerUserIdentityId != userId)
        {
            return ConsumerResult<SettleConsumerRelationshipResultDto>.Failure(
                ConsumerErrorCodes.UtangNotLedgerOwner,
                "Only the ledger owner may settle this debt relationship.",
                403);
        }

        if (await IsRelationshipReservedOrMigratedAsync(relationship, cancellationToken).ConfigureAwait(false))
        {
            return ConsumerResult<SettleConsumerRelationshipResultDto>.Failure(
                ConsumerErrorCodes.UtangAlreadyMigrated,
                "Migrated or reserved debt relationships cannot be modified in Personal mode.",
                409);
        }

        var stickySettlementId = request.SettlementEntryId ?? request.EntryId;
        if (stickySettlementId is Guid existingId && existingId != Guid.Empty)
        {
            var existingEntry = await db.PersonalUtangEntries.AsNoTracking()
                .SingleOrDefaultAsync(x => x.Id == existingId, cancellationToken)
                .ConfigureAwait(false);
            if (existingEntry is not null)
            {
                if (existingEntry.RelationshipId != relationshipId
                    || !string.Equals(existingEntry.EntryType, "Payment", StringComparison.OrdinalIgnoreCase)
                    || !string.Equals(existingEntry.Intent, "Settlement", StringComparison.OrdinalIgnoreCase))
                {
                    return ConsumerResult<SettleConsumerRelationshipResultDto>.Failure(
                        ConsumerErrorCodes.UtangIdempotencyConflict,
                        "An Utang entry with this idempotency key already exists with different parameters.",
                        409);
                }

                return ConsumerResult<SettleConsumerRelationshipResultDto>.Success(
                    new SettleConsumerRelationshipResultDto(
                        "Completed",
                        ToRelationship(relationship, userId),
                        ToEntry(existingEntry, relationship, userId)));
            }
        }

        if (string.Equals(relationship.Status, "Closed", StringComparison.OrdinalIgnoreCase))
        {
            return ConsumerResult<SettleConsumerRelationshipResultDto>.Success(
                new SettleConsumerRelationshipResultDto(
                    "AlreadySettled",
                    ToRelationship(relationship, userId),
                    null));
        }

        if (!string.Equals(relationship.Status, "Active", StringComparison.OrdinalIgnoreCase))
        {
            return ConsumerResult<SettleConsumerRelationshipResultDto>.Failure(
                ConsumerErrorCodes.Conflict,
                "Only active relationships can be settled.",
                409);
        }

        var hasPending = await db.PersonalUtangEntries
            .AnyAsync(x => x.RelationshipId == relationshipId && x.Status == "Pending", cancellationToken)
            .ConfigureAwait(false);
        if (hasPending)
        {
            return ConsumerResult<SettleConsumerRelationshipResultDto>.Failure(
                ConsumerErrorCodes.UtangPendingBlocksSettlement,
                "Unresolved pending entries must be resolved before settling.",
                409);
        }

        if (request.ExpectedVersion is int expected && expected != relationship.AggregateVersion)
        {
            return ConsumerResult<SettleConsumerRelationshipResultDto>.Failure(
                ConsumerErrorCodes.UtangSettlementConflict,
                "Relationship was updated by another request; reload and retry settlement.",
                409);
        }

        if (relationship.CurrentBalance <= 0m)
        {
            return ConsumerResult<SettleConsumerRelationshipResultDto>.Failure(
                ConsumerErrorCodes.Validation,
                relationship.CurrentBalance == 0m
                    ? "Relationship balance is already zero; close the relationship instead."
                    : "Overpaid relationships must be adjusted to zero before settling.",
                400);
        }

        var snapshot = relationship.CurrentBalance;
        var entry = CreateEntry(
            stickySettlementId,
            relationship,
            "Payment",
            amount: snapshot,
            signedDelta: -snapshot,
            balanceAfter: 0m,
            userId,
            utcNow,
            status: "Confirmed",
            string.IsNullOrWhiteSpace(request.Notes) ? "Full settlement" : request.Notes,
            dueDateUtc: null,
            transactionDate: null,
            intent: "Settlement",
            settlementSnapshot: snapshot,
            confirmationSource: IsSharedLinked(relationship) ? "OwnerRecorded" : "None");

        db.PersonalUtangEntries.Add(entry);
        relationship.CurrentBalance = 0m;
        relationship.Status = "Closed";
        relationship.UpdatedAtUtc = utcNow;
        relationship.AggregateVersion += 1;

        await CancelScheduledRemindersOnRelationshipAsync(relationshipId, utcNow, cancellationToken)
            .ConfigureAwait(false);

        if (IsSharedLinked(relationship))
        {
            var counterparty = relationship.CreditorUserIdentityId == userId
                ? relationship.DebtorUserIdentityId
                : relationship.CreditorUserIdentityId;
            if (counterparty is Guid cpId && cpId != Guid.Empty)
            {
                await MaybeNotifySharedCounterpartyAsync(
                    userId,
                    cpId,
                    relationshipId,
                    "Shared Utang settled",
                    "A shared Utang ledger was settled in full.",
                    utcNow,
                    cancellationToken).ConfigureAwait(false);
            }
        }

        try
        {
            await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        }
        catch (DbUpdateConcurrencyException)
        {
            db.ChangeTracker.Clear();
            return ConsumerResult<SettleConsumerRelationshipResultDto>.Failure(
                ConsumerErrorCodes.UtangSettlementConflict,
                "Relationship was modified concurrently during settlement.",
                409);
        }
        catch (DbUpdateException) when (stickySettlementId is Guid racedId && racedId != Guid.Empty)
        {
            db.ChangeTracker.Clear();
            var racedEntry = await db.PersonalUtangEntries.AsNoTracking()
                .SingleOrDefaultAsync(x => x.Id == racedId, cancellationToken)
                .ConfigureAwait(false);
            var refreshedRel = await db.PersonalDebtRelationships.AsNoTracking()
                .SingleOrDefaultAsync(x => x.Id == relationshipId, cancellationToken)
                .ConfigureAwait(false);
            if (racedEntry is not null && refreshedRel is not null && racedEntry.RelationshipId == relationshipId)
            {
                return ConsumerResult<SettleConsumerRelationshipResultDto>.Success(
                    new SettleConsumerRelationshipResultDto(
                        "Completed",
                        ToRelationship(refreshedRel, userId),
                        ToEntry(racedEntry, refreshedRel, userId)));
            }

            return ConsumerResult<SettleConsumerRelationshipResultDto>.Failure(
                ConsumerErrorCodes.UtangIdempotencyConflict,
                "Settlement entry idempotency conflict.",
                409);
        }

        return ConsumerResult<SettleConsumerRelationshipResultDto>.Success(
            new SettleConsumerRelationshipResultDto(
                "Completed",
                ToRelationship(relationship, userId),
                ToEntry(entry, relationship, userId)));
    }

    public async Task<ConsumerResult<CloseConsumerRelationshipResultDto>> CloseAsync(
        Guid userId,
        Guid relationshipId,
        int? expectedVersion,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        var relationship = await db.PersonalDebtRelationships
            .SingleOrDefaultAsync(x => x.Id == relationshipId, cancellationToken)
            .ConfigureAwait(false);
        if (relationship is null || !CanSee(relationship, userId))
        {
            return ConsumerResult<CloseConsumerRelationshipResultDto>.Failure(
                ConsumerErrorCodes.NotFound,
                "Relationship was not found.",
                404);
        }

        if (relationship.LedgerOwnerUserIdentityId != userId)
        {
            return ConsumerResult<CloseConsumerRelationshipResultDto>.Failure(
                ConsumerErrorCodes.UtangNotLedgerOwner,
                "Only the ledger owner may close this debt relationship.",
                403);
        }

        if (await IsRelationshipReservedOrMigratedAsync(relationship, cancellationToken).ConfigureAwait(false))
        {
            return ConsumerResult<CloseConsumerRelationshipResultDto>.Failure(
                ConsumerErrorCodes.UtangAlreadyMigrated,
                "Migrated or reserved debt relationships cannot be closed in Personal mode.",
                409);
        }

        if (expectedVersion is int expected && expected != relationship.AggregateVersion)
        {
            return ConsumerResult<CloseConsumerRelationshipResultDto>.Failure(
                ConsumerErrorCodes.Conflict,
                "Relationship was updated by another request.",
                409);
        }

        if (string.Equals(relationship.Status, "Closed", StringComparison.OrdinalIgnoreCase))
        {
            return ConsumerResult<CloseConsumerRelationshipResultDto>.Success(
                new CloseConsumerRelationshipResultDto("AlreadySettled", ToRelationship(relationship, userId)));
        }

        var hasPending = await db.PersonalUtangEntries
            .AnyAsync(x => x.RelationshipId == relationshipId && x.Status == "Pending", cancellationToken)
            .ConfigureAwait(false);
        if (hasPending)
        {
            return ConsumerResult<CloseConsumerRelationshipResultDto>.Failure(
                ConsumerErrorCodes.UtangPendingBlocksSettlement,
                "Unresolved pending entries must be resolved before closing.",
                409);
        }

        if (relationship.CurrentBalance != 0m)
        {
            return ConsumerResult<CloseConsumerRelationshipResultDto>.Failure(
                ConsumerErrorCodes.Conflict,
                "Relationship must have a zero confirmed balance before closing.",
                409);
        }

        relationship.Status = "Closed";
        relationship.UpdatedAtUtc = utcNow;
        relationship.AggregateVersion += 1;
        await CancelScheduledRemindersOnRelationshipAsync(relationshipId, utcNow, cancellationToken)
            .ConfigureAwait(false);

        try
        {
            await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        }
        catch (DbUpdateConcurrencyException)
        {
            db.ChangeTracker.Clear();
            return ConsumerResult<CloseConsumerRelationshipResultDto>.Failure(
                ConsumerErrorCodes.Conflict,
                "Relationship was updated by another request.",
                409);
        }

        return ConsumerResult<CloseConsumerRelationshipResultDto>.Success(
            new CloseConsumerRelationshipResultDto("Closed", ToRelationship(relationship, userId)));
    }

    public async Task<ConsumerDashboardDto> GetDashboardAsync(
        Guid userId,
        Guid accountProfileId,
        CancellationToken cancellationToken,
        bool ordersAvailable = false)
    {
        var contactCount = await db.PersonalContacts.AsNoTracking()
            .CountAsync(x => x.OwnerUserIdentityId == userId && !x.IsDeleted, cancellationToken)
            .ConfigureAwait(false);
        var relationships = await VisibleRelationships(userId).AsNoTracking()
            .Where(x => x.Status == "Active")
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);

        var relIds = relationships.Select(x => x.Id).ToList();
        var pendingDeltas = relIds.Count == 0
            ? new Dictionary<Guid, decimal>()
            : await db.PersonalUtangEntries.AsNoTracking()
                .Where(x => relIds.Contains(x.RelationshipId) && x.Status == "Pending")
                .GroupBy(x => x.RelationshipId)
                .Select(g => new { RelationshipId = g.Key, Delta = g.Sum(e => e.SignedDelta) })
                .ToDictionaryAsync(x => x.RelationshipId, x => x.Delta, cancellationToken)
                .ConfigureAwait(false);

        var byCurrency = new Dictionary<string, (decimal Lent, decimal Borrowed, decimal SharedLent, decimal SharedBorrowed, int OwnedActive, int SharedActive)>(StringComparer.OrdinalIgnoreCase);

        foreach (var row in relationships)
        {
            var effectiveBalance = row.CurrentBalance + pendingDeltas.GetValueOrDefault(row.Id, 0m);
            var dto = ToRelationship(row, userId, balanceOverride: effectiveBalance);
            var curr = string.IsNullOrWhiteSpace(row.CurrencyCode) ? "PHP" : row.CurrencyCode.Trim().ToUpperInvariant();
            var bucket = byCurrency.GetValueOrDefault(curr);

            if (dto.IsLedgerOwner)
            {
                bucket.OwnedActive++;
                if (string.Equals(dto.Perspective, "lent", StringComparison.OrdinalIgnoreCase))
                {
                    bucket.Lent += effectiveBalance;
                }
                else
                {
                    bucket.Borrowed += effectiveBalance;
                }
            }
            else
            {
                bucket.SharedActive++;
                if (string.Equals(dto.Perspective, "lent", StringComparison.OrdinalIgnoreCase))
                {
                    bucket.SharedLent += effectiveBalance;
                }
                else
                {
                    bucket.SharedBorrowed += effectiveBalance;
                }
            }

            byCurrency[curr] = bucket;
        }

        // Primary scalar totals never mix currencies silently: report primary currency (PHP if present, else first active currency, else PHP).
        var primaryCurrency = byCurrency.ContainsKey("PHP")
            ? "PHP"
            : byCurrency.Keys.OrderBy(k => k, StringComparer.Ordinal).FirstOrDefault() ?? "PHP";
        var primaryBucket = byCurrency.GetValueOrDefault(primaryCurrency);
        var totalOwnedActive = relationships.Count(r => r.LedgerOwnerUserIdentityId == userId);
        var totalSharedActive = relationships.Count - totalOwnedActive;

        var currencySummaries = byCurrency
            .OrderByDescending(kv => kv.Key.Equals("PHP", StringComparison.OrdinalIgnoreCase))
            .ThenBy(kv => kv.Key, StringComparer.Ordinal)
            .Select(kv => new ConsumerCurrencySummaryDto(
                kv.Key,
                kv.Value.Lent,
                kv.Value.Borrowed,
                kv.Value.SharedLent,
                kv.Value.SharedBorrowed,
                kv.Value.OwnedActive,
                kv.Value.SharedActive))
            .ToList();

        // PendingConfirmationCount: ONLY pending proposals on active shared relationships where the caller is NOT the proposer!
        var pendingConfirmations = await db.PersonalUtangEntries.AsNoTracking()
            .CountAsync(
                x => x.Status == "Pending"
                    && x.CreatedByUserIdentityId != userId
                    && db.PersonalDebtRelationships.Any(r =>
                        r.Id == x.RelationshipId
                        && r.Status == "Active"
                        && r.CreditorUserIdentityId != null
                        && r.DebtorUserIdentityId != null
                        && (r.CreditorUserIdentityId == userId || r.DebtorUserIdentityId == userId)),
                cancellationToken)
            .ConfigureAwait(false);

        return new ConsumerDashboardDto(
            userId,
            accountProfileId,
            "Personal",
            UtangAvailable: true,
            contactCount,
            totalOwnedActive,
            primaryBucket.Lent,
            primaryBucket.Borrowed,
            pendingConfirmations,
            primaryBucket.SharedLent,
            primaryBucket.SharedBorrowed,
            totalSharedActive,
            IdentityAvailable: true,
            OrdersAvailable: ordersAvailable,
            PrimaryCurrencyCode: primaryCurrency,
            CurrencySummaries: currencySummaries);
    }

    // =========================================================================
    // SHARED UTANG PREFERENCES & UTANG INVITATIONS
    // =========================================================================

    public async Task<ConsumerResult<ConsumerSharedUtangPreferenceDto>> GetSharedUtangPreferenceAsync(
        Guid ownerId,
        Guid counterpartyUserId,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        if (counterpartyUserId == Guid.Empty || counterpartyUserId == ownerId)
        {
            return ConsumerResult<ConsumerSharedUtangPreferenceDto>.Failure(
                ConsumerErrorCodes.Forbidden,
                "Cannot load shared Utang preferences for yourself.",
                403);
        }

        if (!await IsConnectedPairAsync(ownerId, counterpartyUserId, cancellationToken).ConfigureAwait(false))
        {
            return ConsumerResult<ConsumerSharedUtangPreferenceDto>.Failure(
                ConsumerErrorCodes.NotFound,
                "Shared Utang preferences require a connected person.",
                404);
        }

        var existing = await db.PersonalSharedUtangPreferences.AsNoTracking()
            .SingleOrDefaultAsync(
                x => x.OwnerUserIdentityId == ownerId && x.CounterpartyUserIdentityId == counterpartyUserId,
                cancellationToken)
            .ConfigureAwait(false);
        if (existing is not null)
        {
            return ConsumerResult<ConsumerSharedUtangPreferenceDto>.Success(ToSharedPreference(existing));
        }

        return ConsumerResult<ConsumerSharedUtangPreferenceDto>.Success(new ConsumerSharedUtangPreferenceDto(
            Guid.Empty,
            ownerId,
            counterpartyUserId,
            ReceiveSharedUtang: true,
            AutoAcceptSharedUtang: false,
            SharedUtangNotifications: true,
            Version: 0,
            UpdatedAtUtc: utcNow));
    }

    public async Task<ConsumerResult<ConsumerSharedUtangPreferenceDto>> UpdateSharedUtangPreferenceAsync(
        Guid ownerId,
        Guid counterpartyUserId,
        UpdateConsumerSharedUtangPreferenceRequest request,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        if (counterpartyUserId == Guid.Empty || counterpartyUserId == ownerId)
        {
            return ConsumerResult<ConsumerSharedUtangPreferenceDto>.Failure(
                ConsumerErrorCodes.Forbidden,
                "Cannot update shared Utang preferences for yourself.",
                403);
        }

        if (!await IsConnectedPairAsync(ownerId, counterpartyUserId, cancellationToken).ConfigureAwait(false))
        {
            return ConsumerResult<ConsumerSharedUtangPreferenceDto>.Failure(
                ConsumerErrorCodes.NotFound,
                "Shared Utang preferences require a connected person.",
                404);
        }

        var record = await db.PersonalSharedUtangPreferences
            .SingleOrDefaultAsync(
                x => x.OwnerUserIdentityId == ownerId && x.CounterpartyUserIdentityId == counterpartyUserId,
                cancellationToken)
            .ConfigureAwait(false);
        if (record is null)
        {
            if (request.ExpectedVersion is int exp && exp > 0)
            {
                return ConsumerResult<ConsumerSharedUtangPreferenceDto>.Failure(
                    ConsumerErrorCodes.Conflict,
                    "Shared Utang preference version conflict.",
                    409);
            }

            record = new PersonalSharedUtangPreferenceRecord
            {
                Id = Guid.NewGuid(),
                OwnerUserIdentityId = ownerId,
                CounterpartyUserIdentityId = counterpartyUserId,
                ReceiveSharedUtang = request.ReceiveSharedUtang,
                AutoAcceptSharedUtang = false, // Forced false under ledger-owner model
                SharedUtangNotifications = request.SharedUtangNotifications,
                CreatedAtUtc = utcNow,
                UpdatedAtUtc = utcNow,
                Version = 1
            };
            db.PersonalSharedUtangPreferences.Add(record);
        }
        else
        {
            if (request.ExpectedVersion is int expected && expected != record.Version)
            {
                return ConsumerResult<ConsumerSharedUtangPreferenceDto>.Failure(
                    ConsumerErrorCodes.Conflict,
                    "Shared Utang preference was updated concurrently.",
                    409);
            }

            record.ReceiveSharedUtang = request.ReceiveSharedUtang;
            record.AutoAcceptSharedUtang = false;
            record.SharedUtangNotifications = request.SharedUtangNotifications;
            record.UpdatedAtUtc = utcNow;
            record.Version += 1;
        }

        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return ConsumerResult<ConsumerSharedUtangPreferenceDto>.Success(ToSharedPreference(record));
    }

    public async Task<IReadOnlyList<ConsumerUtangInvitationDto>> ListInvitationsAsync(
        Guid userId,
        string? callerEmail,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        var normalizedEmail = NormalizeEmailOrNull(callerEmail);
        var linkedContactIds = await db.PersonalContacts.AsNoTracking()
            .Where(x => !x.IsDeleted && (x.LinkedUserIdentityId == userId || x.ResolvedUserIdentityId == userId))
            .Select(x => x.Id)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);

        var rows = await db.PersonalUtangInvitations
            .Where(x => x.InvitedByUserIdentityId == userId
                || x.AcceptedByUserIdentityId == userId
                || linkedContactIds.Contains(x.InviteeContactId)
                || (normalizedEmail != null && x.InviteTargetNormalizedEmail == normalizedEmail))
            .OrderByDescending(x => x.CreatedAtUtc)
            .ThenByDescending(x => x.Id)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);

        var changed = false;
        foreach (var inv in rows.Where(x => x.Status == "Pending" && x.ExpiresAtUtc <= utcNow))
        {
            inv.Status = "Expired";
            inv.UpdatedAtUtc = utcNow;
            changed = true;
        }

        if (changed)
        {
            await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        }

        return rows.Select(row => ToInvitation(row, acceptToken: null)).ToList();
    }

    public async Task<ConsumerResult<ConsumerUtangInvitationDto>> CreateInvitationAsync(
        Guid userId,
        Guid relationshipId,
        CreateConsumerUtangInvitationRequest request,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        var relationship = await db.PersonalDebtRelationships
            .SingleOrDefaultAsync(x => x.Id == relationshipId, cancellationToken)
            .ConfigureAwait(false);
        if (relationship is null)
        {
            return ConsumerResult<ConsumerUtangInvitationDto>.Failure(
                ConsumerErrorCodes.NotFound,
                "Personal debt relationship was not found.",
                404);
        }

        if (relationship.LedgerOwnerUserIdentityId != userId)
        {
            return ConsumerResult<ConsumerUtangInvitationDto>.Failure(
                ConsumerErrorCodes.Forbidden,
                "Only the ledger owner may invite a counterparty.",
                403);
        }

        var contact = await ActiveOwnedContactAsync(userId, request.InviteeContactId, cancellationToken).ConfigureAwait(false);
        if (contact is null)
        {
            return ConsumerResult<ConsumerUtangInvitationDto>.Failure(
                ConsumerErrorCodes.NotFound,
                "Invitee contact was not found.",
                404);
        }

        if (relationship.CreditorContactId != contact.Id && relationship.DebtorContactId != contact.Id)
        {
            return ConsumerResult<ConsumerUtangInvitationDto>.Failure(
                ConsumerErrorCodes.Conflict,
                "Invitee contact does not belong to this relationship.",
                409);
        }

        var existingPending = await db.PersonalUtangInvitations
            .AnyAsync(x => x.DebtRelationshipId == relationshipId && x.Status == "Pending" && x.ExpiresAtUtc > utcNow, cancellationToken)
            .ConfigureAwait(false);
        if (existingPending)
        {
            return ConsumerResult<ConsumerUtangInvitationDto>.Failure(
                ConsumerErrorCodes.Conflict,
                "A pending Utang invitation already exists for this relationship.",
                409);
        }

        var rawToken = Convert.ToHexString(RandomNumberGenerator.GetBytes(24)).ToLowerInvariant();
        var record = new PersonalUtangInvitationRecord
        {
            Id = Guid.NewGuid(),
            DebtRelationshipId = relationshipId,
            InviteeContactId = contact.Id,
            InvitedByUserIdentityId = userId,
            InviteTargetNormalizedEmail = NormalizeEmailOrNull(contact.Email),
            InviteTargetPhone = contact.Phone,
            Status = "Pending",
            TokenHash = HashToken(rawToken),
            CreatedAtUtc = utcNow,
            UpdatedAtUtc = utcNow,
            ExpiresAtUtc = utcNow.AddDays(14)
        };
        db.PersonalUtangInvitations.Add(record);

        var recipientId = contact.LinkedUserIdentityId ?? contact.ResolvedUserIdentityId;
        if (recipientId is Guid targetUid && targetUid != Guid.Empty)
        {
            db.PersonalInAppNotifications.Add(new PersonalInAppNotificationRecord
            {
                Id = Guid.NewGuid(),
                RecipientUserIdentityId = targetUid,
                Title = "Shared Utang invitation",
                Preview = "You have been invited to view a shared Personal Utang ledger.",
                RelatedType = "PersonalUtangInvitation",
                RelatedId = record.Id.ToString("D"),
                CreatedAtUtc = utcNow
            });
        }

        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return ConsumerResult<ConsumerUtangInvitationDto>.Success(ToInvitation(record, rawToken), 201);
    }

    public async Task<ConsumerResult<ConsumerUtangInvitationAcceptResultDto>> AcceptInvitationByTokenAsync(
        Guid userId,
        string? callerDisplayName,
        string? callerEmail,
        string token,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(token))
        {
            return ConsumerResult<ConsumerUtangInvitationAcceptResultDto>.Failure(
                ConsumerErrorCodes.Validation,
                "Invitation token is required.",
                400);
        }

        var hash = HashToken(token.Trim());
        var inv = await db.PersonalUtangInvitations
            .SingleOrDefaultAsync(x => x.TokenHash == hash, cancellationToken)
            .ConfigureAwait(false);
        return inv is null
            ? ConsumerResult<ConsumerUtangInvitationAcceptResultDto>.Failure(ConsumerErrorCodes.NotFound, "Utang invitation was not found.", 404)
            : await AcceptInvitationCoreAsync(inv, userId, callerDisplayName, callerEmail, byToken: true, utcNow, cancellationToken).ConfigureAwait(false);
    }

    public async Task<ConsumerResult<ConsumerUtangInvitationAcceptResultDto>> AcceptInvitationByIdAsync(
        Guid userId,
        string? callerDisplayName,
        string? callerEmail,
        Guid invitationId,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        var inv = await db.PersonalUtangInvitations
            .SingleOrDefaultAsync(x => x.Id == invitationId, cancellationToken)
            .ConfigureAwait(false);
        return inv is null
            ? ConsumerResult<ConsumerUtangInvitationAcceptResultDto>.Failure(ConsumerErrorCodes.NotFound, "Utang invitation was not found.", 404)
            : await AcceptInvitationCoreAsync(inv, userId, callerDisplayName, callerEmail, byToken: false, utcNow, cancellationToken).ConfigureAwait(false);
    }

    public async Task<ConsumerResult<ConsumerUtangInvitationDto>> DeclineInvitationByTokenAsync(
        Guid userId,
        string? callerEmail,
        string token,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(token))
        {
            return ConsumerResult<ConsumerUtangInvitationDto>.Failure(ConsumerErrorCodes.Validation, "Invitation token is required.", 400);
        }

        var hash = HashToken(token.Trim());
        var inv = await db.PersonalUtangInvitations
            .SingleOrDefaultAsync(x => x.TokenHash == hash, cancellationToken)
            .ConfigureAwait(false);
        return inv is null
            ? ConsumerResult<ConsumerUtangInvitationDto>.Failure(ConsumerErrorCodes.NotFound, "Utang invitation was not found.", 404)
            : await DeclineInvitationCoreAsync(inv, userId, callerEmail, byToken: true, utcNow, cancellationToken).ConfigureAwait(false);
    }

    public async Task<ConsumerResult<ConsumerUtangInvitationDto>> DeclineInvitationByIdAsync(
        Guid userId,
        string? callerEmail,
        Guid invitationId,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        var inv = await db.PersonalUtangInvitations
            .SingleOrDefaultAsync(x => x.Id == invitationId, cancellationToken)
            .ConfigureAwait(false);
        return inv is null
            ? ConsumerResult<ConsumerUtangInvitationDto>.Failure(ConsumerErrorCodes.NotFound, "Utang invitation was not found.", 404)
            : await DeclineInvitationCoreAsync(inv, userId, callerEmail, byToken: false, utcNow, cancellationToken).ConfigureAwait(false);
    }

    public async Task<ConsumerResult<ConsumerUtangInvitationDto>> ResendInvitationAsync(
        Guid userId,
        Guid invitationId,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        var inv = await db.PersonalUtangInvitations
            .SingleOrDefaultAsync(x => x.Id == invitationId, cancellationToken)
            .ConfigureAwait(false);
        if (inv is null)
        {
            return ConsumerResult<ConsumerUtangInvitationDto>.Failure(ConsumerErrorCodes.NotFound, "Utang invitation was not found.", 404);
        }

        if (inv.InvitedByUserIdentityId != userId)
        {
            return ConsumerResult<ConsumerUtangInvitationDto>.Failure(ConsumerErrorCodes.Forbidden, "Only the inviter can resend this invitation.", 403);
        }

        if (inv.Status is "Accepted" or "Revoked")
        {
            return ConsumerResult<ConsumerUtangInvitationDto>.Failure(ConsumerErrorCodes.Conflict, "Invitation can no longer be resent.", 409);
        }

        var rawToken = Convert.ToHexString(RandomNumberGenerator.GetBytes(24)).ToLowerInvariant();
        inv.TokenHash = HashToken(rawToken);
        inv.Status = "Pending";
        inv.DeclinedAtUtc = null;
        inv.ExpiresAtUtc = utcNow.AddDays(14);
        inv.UpdatedAtUtc = utcNow;
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return ConsumerResult<ConsumerUtangInvitationDto>.Success(ToInvitation(inv, rawToken));
    }

    public async Task<ConsumerResult<ConsumerUtangInvitationDto>> RevokeInvitationAsync(
        Guid userId,
        Guid invitationId,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        var inv = await db.PersonalUtangInvitations
            .SingleOrDefaultAsync(x => x.Id == invitationId, cancellationToken)
            .ConfigureAwait(false);
        if (inv is null)
        {
            return ConsumerResult<ConsumerUtangInvitationDto>.Failure(ConsumerErrorCodes.NotFound, "Utang invitation was not found.", 404);
        }

        if (inv.InvitedByUserIdentityId != userId)
        {
            return ConsumerResult<ConsumerUtangInvitationDto>.Failure(ConsumerErrorCodes.Forbidden, "Only the inviter can revoke this invitation.", 403);
        }

        if (inv.Status == "Revoked")
        {
            return ConsumerResult<ConsumerUtangInvitationDto>.Success(ToInvitation(inv, null));
        }

        if (inv.Status != "Pending")
        {
            return ConsumerResult<ConsumerUtangInvitationDto>.Failure(ConsumerErrorCodes.Conflict, "Only pending invitations can be revoked.", 409);
        }

        inv.Status = "Revoked";
        inv.RevokedAtUtc = utcNow;
        inv.UpdatedAtUtc = utcNow;
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return ConsumerResult<ConsumerUtangInvitationDto>.Success(ToInvitation(inv, null));
    }

    // =========================================================================
    // PERSONAL TODOS (STRICT LIFECYCLE & VALIDATION)
    // =========================================================================

    public async Task<ConsumerResult<IReadOnlyList<ConsumerTodoDto>>> ListTodosAsync(
        Guid ownerId,
        string? status,
        CancellationToken cancellationToken,
        int? page = null,
        int? pageSize = null)
    {
        if (!TryNormalizeTodoFilter(status, out var normalizedStatus))
        {
            return ConsumerResult<IReadOnlyList<ConsumerTodoDto>>.Failure(
                ConsumerErrorCodes.Validation,
                "To-do list status filter is invalid.",
                400);
        }

        var (skip, take) = NormalizePaging(page, pageSize);
        var query = db.PersonalTodos.AsNoTracking().Where(x => x.OwnerUserIdentityId == ownerId);
        if (normalizedStatus is not null)
        {
            query = query.Where(x => x.Status == normalizedStatus);
        }

        var rows = await query
            .OrderByDescending(x => x.UpdatedAtUtc)
            .ThenByDescending(x => x.Id)
            .Skip(skip)
            .Take(take)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);
        return ConsumerResult<IReadOnlyList<ConsumerTodoDto>>.Success(rows.Select(ToTodo).ToList());
    }

    public async Task<ConsumerTodoDto?> GetTodoAsync(Guid ownerId, Guid todoId, CancellationToken cancellationToken)
    {
        var row = await db.PersonalTodos.AsNoTracking()
            .SingleOrDefaultAsync(x => x.Id == todoId && x.OwnerUserIdentityId == ownerId, cancellationToken)
            .ConfigureAwait(false);
        return row is null ? null : ToTodo(row);
    }

    public async Task<ConsumerResult<ConsumerTodoDto>> CreateTodoAsync(
        Guid ownerId,
        CreateConsumerTodoRequest request,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        if (!TryValidateTodoPayload(request.Title, request.Notes, request.Priority, request.RelatedEntityType, request.RelatedEntityId, out var canonicalPriority, out var canonicalRelatedType, out var validationError))
        {
            return ConsumerResult<ConsumerTodoDto>.Failure(ConsumerErrorCodes.Validation, validationError!, 400);
        }

        var record = new PersonalTodoRecord
        {
            Id = Guid.NewGuid(),
            OwnerUserIdentityId = ownerId,
            Title = request.Title.Trim(),
            Notes = TrimOrNull(request.Notes),
            DueAtUtc = request.DueAtUtc,
            ReminderAtUtc = request.ReminderAtUtc,
            Priority = canonicalPriority,
            Status = "Open",
            RelatedEntityType = canonicalRelatedType,
            RelatedEntityId = canonicalRelatedType is null ? null : request.RelatedEntityId,
            CreatedAtUtc = utcNow,
            UpdatedAtUtc = utcNow,
            Version = 1
        };
        db.PersonalTodos.Add(record);
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return ConsumerResult<ConsumerTodoDto>.Success(ToTodo(record), 201);
    }

    public async Task<ConsumerResult<ConsumerTodoDto>> UpdateTodoAsync(
        Guid ownerId,
        Guid todoId,
        UpdateConsumerTodoRequest request,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        var record = await OwnedTodoAsync(ownerId, todoId, cancellationToken).ConfigureAwait(false);
        if (record is null)
        {
            return ConsumerResult<ConsumerTodoDto>.Failure(ConsumerErrorCodes.NotFound, "Personal to-do was not found.", 404);
        }

        if (request.ExpectedVersion is int expected && expected != record.Version)
        {
            return ConsumerResult<ConsumerTodoDto>.Failure(ConsumerErrorCodes.Conflict, "Personal to-do was updated by another request.", 409);
        }

        if (!string.Equals(record.Status, "Open", StringComparison.OrdinalIgnoreCase))
        {
            return ConsumerResult<ConsumerTodoDto>.Failure(
                ConsumerErrorCodes.TodoInvalidTransition,
                "Only open to-dos can be edited; reopen the to-do first.",
                409);
        }

        if (!TryValidateTodoPayload(request.Title, request.Notes, request.Priority ?? record.Priority, request.RelatedEntityType, request.RelatedEntityId, out var canonicalPriority, out var canonicalRelatedType, out var validationError))
        {
            return ConsumerResult<ConsumerTodoDto>.Failure(ConsumerErrorCodes.Validation, validationError!, 400);
        }

        record.Title = request.Title.Trim();
        record.Notes = TrimOrNull(request.Notes);
        record.DueAtUtc = request.DueAtUtc;
        if (record.ReminderAtUtc != request.ReminderAtUtc)
        {
            record.ReminderNotifiedAtUtc = null;
            record.ReminderDeliveryAttemptCount = 0;
            record.LeaseOwner = null;
            record.LeaseUntilUtc = null;
        }

        record.ReminderAtUtc = request.ReminderAtUtc;
        record.Priority = canonicalPriority;
        record.RelatedEntityType = canonicalRelatedType;
        record.RelatedEntityId = canonicalRelatedType is null ? null : request.RelatedEntityId;
        record.UpdatedAtUtc = utcNow;
        record.Version += 1;
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return ConsumerResult<ConsumerTodoDto>.Success(ToTodo(record));
    }

    public Task<ConsumerResult<ConsumerTodoDto>> CompleteTodoAsync(Guid ownerId, Guid todoId, int? expectedVersion, DateTimeOffset utcNow, CancellationToken cancellationToken) =>
        MutateTodoAsync(ownerId, todoId, expectedVersion, utcNow, "Completed", cancellationToken);

    public Task<ConsumerResult<ConsumerTodoDto>> ReopenTodoAsync(Guid ownerId, Guid todoId, int? expectedVersion, DateTimeOffset utcNow, CancellationToken cancellationToken) =>
        MutateTodoAsync(ownerId, todoId, expectedVersion, utcNow, "Open", cancellationToken);

    public Task<ConsumerResult<ConsumerTodoDto>> CancelTodoAsync(Guid ownerId, Guid todoId, int? expectedVersion, DateTimeOffset utcNow, CancellationToken cancellationToken) =>
        MutateTodoAsync(ownerId, todoId, expectedVersion, utcNow, "Cancelled", cancellationToken);

    public async Task<ConsumerResult> DeleteTodoAsync(Guid ownerId, Guid todoId, int? expectedVersion, CancellationToken cancellationToken)
    {
        var record = await OwnedTodoAsync(ownerId, todoId, cancellationToken).ConfigureAwait(false);
        if (record is null)
        {
            return ConsumerResult.Failure(ConsumerErrorCodes.NotFound, "Personal to-do was not found.", 404);
        }

        if (expectedVersion is int expected && expected != record.Version)
        {
            return ConsumerResult.Failure(ConsumerErrorCodes.Conflict, "Personal to-do was updated by another request.", 409);
        }

        if (!string.Equals(record.Status, "Cancelled", StringComparison.OrdinalIgnoreCase))
        {
            return ConsumerResult.Failure(
                ConsumerErrorCodes.TodoInvalidTransition,
                "Only cancelled to-dos can be permanently deleted.",
                409);
        }

        db.PersonalTodos.Remove(record);
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return ConsumerResult.Success();
    }

    // =========================================================================
    // REMINDERS & BACKGROUND WORKER DELIVERY
    // =========================================================================

    public async Task<ConsumerResult<IReadOnlyList<ConsumerReminderDto>>> ListRemindersAsync(
        Guid userId,
        Guid relationshipId,
        CancellationToken cancellationToken,
        int? page = null,
        int? pageSize = null)
    {
        var relationship = await VisibleRelationships(userId).AsNoTracking()
            .SingleOrDefaultAsync(x => x.Id == relationshipId, cancellationToken)
            .ConfigureAwait(false);
        if (relationship is null)
        {
            return ConsumerResult<IReadOnlyList<ConsumerReminderDto>>.Failure(
                ConsumerErrorCodes.NotFound,
                "Relationship was not found.",
                404);
        }

        var (skip, take) = NormalizePaging(page, pageSize);
        var rows = await db.PersonalReminders.AsNoTracking()
            .Where(x => x.DebtRelationshipId == relationshipId)
            .OrderBy(x => x.ScheduledForUtc)
            .ThenBy(x => x.Id)
            .Skip(skip)
            .Take(take)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);
        return ConsumerResult<IReadOnlyList<ConsumerReminderDto>>.Success(rows.Select(ToReminder).ToList());
    }

    public async Task<ConsumerResult<ConsumerReminderDto>> CreateReminderAsync(
        Guid userId,
        Guid relationshipId,
        CreateConsumerReminderRequest request,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        var relationship = await VisibleRelationships(userId)
            .SingleOrDefaultAsync(x => x.Id == relationshipId, cancellationToken)
            .ConfigureAwait(false);
        if (relationship is null)
        {
            return ConsumerResult<ConsumerReminderDto>.Failure(ConsumerErrorCodes.NotFound, "Relationship was not found.", 404);
        }

        if (!string.Equals(relationship.Status, "Active", StringComparison.OrdinalIgnoreCase))
        {
            return ConsumerResult<ConsumerReminderDto>.Failure(ConsumerErrorCodes.Conflict, "Reminders can only be scheduled on active relationships.", 409);
        }

        if (!TryNormalizeScheduleType(request.ScheduleType, out var scheduleType))
        {
            return ConsumerResult<ConsumerReminderDto>.Failure(
                ConsumerErrorCodes.Validation,
                "ScheduleType must be OneTime, BeforeDueDate, OnDueDate, or RecurringOverdue.",
                400);
        }

        var isShared = IsSharedLinked(relationship);
        if (!TryNormalizeAudience(request.Audience, isShared, out var audience, out var audienceError))
        {
            return ConsumerResult<ConsumerReminderDto>.Failure(ConsumerErrorCodes.Validation, audienceError!, 400);
        }

        if (request.Message is { Length: > 500 })
        {
            return ConsumerResult<ConsumerReminderDto>.Failure(ConsumerErrorCodes.Validation, "Reminder message must be at most 500 characters.", 400);
        }

        var record = new PersonalReminderRecord
        {
            Id = Guid.NewGuid(),
            DebtRelationshipId = relationshipId,
            CreatedByUserIdentityId = userId,
            Audience = audience,
            ScheduleType = scheduleType,
            Message = TrimOrNull(request.Message),
            ScheduledForUtc = request.ScheduledForUtc,
            NextDeliveryAtUtc = request.ScheduledForUtc,
            Status = "Scheduled",
            CreatedAtUtc = utcNow,
            UpdatedAtUtc = utcNow
        };
        db.PersonalReminders.Add(record);
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return ConsumerResult<ConsumerReminderDto>.Success(ToReminder(record), 201);
    }

    public async Task<ConsumerResult<ConsumerReminderDto>> DeliverReminderManuallyAsync(
        Guid userId,
        Guid reminderId,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        var reminder = await db.PersonalReminders
            .SingleOrDefaultAsync(x => x.Id == reminderId, cancellationToken)
            .ConfigureAwait(false);
        if (reminder is null)
        {
            return ConsumerResult<ConsumerReminderDto>.Failure(ConsumerErrorCodes.NotFound, "Reminder was not found.", 404);
        }

        var relationship = await db.PersonalDebtRelationships.AsNoTracking()
            .SingleOrDefaultAsync(x => x.Id == reminder.DebtRelationshipId, cancellationToken)
            .ConfigureAwait(false);
        if (relationship is null || !CanSee(relationship, userId))
        {
            return ConsumerResult<ConsumerReminderDto>.Failure(ConsumerErrorCodes.NotFound, "Reminder was not found.", 404);
        }

        if (reminder.CreatedByUserIdentityId != userId)
        {
            return ConsumerResult<ConsumerReminderDto>.Failure(ConsumerErrorCodes.Forbidden, "Only the reminder creator can trigger manual delivery.", 403);
        }

        if (!string.Equals(reminder.Status, "Scheduled", StringComparison.OrdinalIgnoreCase))
        {
            return ConsumerResult<ConsumerReminderDto>.Failure(ConsumerErrorCodes.Conflict, "Only scheduled reminders can be delivered.", 409);
        }

        if (reminder.DeliveredAtUtc is DateTimeOffset lastDelivered && (utcNow - lastDelivered) < MinManualReminderInterval)
        {
            return ConsumerResult<ConsumerReminderDto>.Failure(
                ConsumerErrorCodes.ReminderRateLimited,
                "Please wait at least one hour before resending this reminder.",
                429);
        }

        var since24h = utcNow.AddHours(-24);
        var sentCount = await db.PersonalNotificationDeliveries.AsNoTracking()
            .CountAsync(
                x => x.ReminderId == reminder.Id && x.Status == "Delivered" && x.AttemptedAtUtc >= since24h,
                cancellationToken)
            .ConfigureAwait(false);
        if (sentCount >= MaxManualDeliveriesPer24Hours)
        {
            return ConsumerResult<ConsumerReminderDto>.Failure(
                ConsumerErrorCodes.ReminderRateLimited,
                "Daily manual reminder limit reached.",
                429);
        }

        reminder.DeliveryAttemptCount += 1;
        await ExecuteSingleReminderDeliveryAsync(reminder, relationship, utcNow, isManual: true, cancellationToken)
            .ConfigureAwait(false);
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return ConsumerResult<ConsumerReminderDto>.Success(ToReminder(reminder));
    }

    public async Task<ConsumerResult<ConsumerReminderDto>> CancelReminderAsync(
        Guid userId,
        Guid reminderId,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        var record = await db.PersonalReminders
            .SingleOrDefaultAsync(x => x.Id == reminderId, cancellationToken)
            .ConfigureAwait(false);
        if (record is null)
        {
            return ConsumerResult<ConsumerReminderDto>.Failure(ConsumerErrorCodes.NotFound, "Reminder was not found.", 404);
        }

        if (record.CreatedByUserIdentityId != userId)
        {
            var rel = await db.PersonalDebtRelationships.AsNoTracking()
                .SingleOrDefaultAsync(x => x.Id == record.DebtRelationshipId, cancellationToken)
                .ConfigureAwait(false);
            return rel is not null && CanSee(rel, userId)
                ? ConsumerResult<ConsumerReminderDto>.Failure(ConsumerErrorCodes.Forbidden, "Only the reminder creator can cancel this reminder.", 403)
                : ConsumerResult<ConsumerReminderDto>.Failure(ConsumerErrorCodes.NotFound, "Reminder was not found.", 404);
        }

        if (record.Status == "Cancelled")
        {
            return ConsumerResult<ConsumerReminderDto>.Success(ToReminder(record));
        }

        record.Status = "Cancelled";
        record.NextDeliveryAtUtc = null;
        record.LeaseOwner = null;
        record.LeaseUntilUtc = null;
        record.UpdatedAtUtc = utcNow;
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return ConsumerResult<ConsumerReminderDto>.Success(ToReminder(record));
    }

    public async Task<IReadOnlyList<ConsumerReminderDto>> ListDueRemindersAsync(
        Guid userId,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken,
        int? page = null,
        int? pageSize = null)
    {
        var (skip, take) = NormalizePaging(page, pageSize);
        var rows = await db.PersonalReminders.AsNoTracking()
            .Where(x => x.CreatedByUserIdentityId == userId
                && x.Status == "Scheduled"
                && x.NextDeliveryAtUtc != null
                && x.NextDeliveryAtUtc <= utcNow
                && (x.LeaseUntilUtc == null || x.LeaseUntilUtc <= utcNow))
            .OrderBy(x => x.NextDeliveryAtUtc)
            .ThenBy(x => x.Id)
            .Skip(skip)
            .Take(take)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);
        return rows.Select(ToReminder).ToList();
    }

    public async Task<IReadOnlyList<ConsumerDeliveryAuditDto>> ListDeliveryAuditAsync(
        Guid userId,
        Guid? reminderId,
        CancellationToken cancellationToken,
        int? page = null,
        int? pageSize = null)
    {
        var (skip, take) = NormalizePaging(page, pageSize);
        var query = db.PersonalNotificationDeliveries.AsNoTracking()
            .Where(x => x.RecipientUserIdentityId == userId
                || (x.ReminderId != null && db.PersonalReminders.Any(r => r.Id == x.ReminderId && r.CreatedByUserIdentityId == userId)));
        if (reminderId is Guid id)
        {
            query = query.Where(x => x.ReminderId == id);
        }

        var rows = await query
            .OrderByDescending(x => x.AttemptedAtUtc)
            .ThenByDescending(x => x.Id)
            .Skip(skip)
            .Take(take)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);
        return rows.Select(x => new ConsumerDeliveryAuditDto(
            x.Id,
            x.ReminderId,
            x.NotificationId,
            x.RecipientUserIdentityId,
            x.Channel,
            x.Status,
            x.PreviewText,
            x.AttemptedAtUtc,
            x.DeliveredAtUtc,
            x.FailureReason)).ToList();
    }

    public async Task<int> DeliverDueWorkAsync(
        string workerId,
        DateTimeOffset utcNow,
        int take,
        CancellationToken cancellationToken)
    {
        var batchSize = Math.Clamp(take, 1, MaxPageSize);
        await SweepExhaustedRemindersAsync(workerId, utcNow, batchSize, cancellationToken).ConfigureAwait(false);
        await SweepExhaustedTodosAsync(workerId, utcNow, batchSize, cancellationToken).ConfigureAwait(false);

        var delivered = 0;
        delivered += await DeliverDueRemindersAsync(workerId, utcNow, batchSize, cancellationToken).ConfigureAwait(false);
        delivered += await DeliverDueTodosAsync(workerId, utcNow, batchSize, cancellationToken).ConfigureAwait(false);
        return delivered;
    }

    // =========================================================================
    // NOTIFICATIONS
    // =========================================================================

    public async Task<ConsumerResult<ConsumerNotificationPageDto>> ListNotificationsPagedAsync(
        Guid userId,
        string? scope,
        bool unreadOnly,
        int? page,
        int? pageSize,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        if (!TryNormalizeNotificationScope(scope, out var normalizedScope))
        {
            return ConsumerResult<ConsumerNotificationPageDto>.Failure(
                ConsumerErrorCodes.Validation,
                "Notification scope must be 'recent' or 'archived'.",
                400);
        }

        var effectivePage = Math.Max(page ?? 1, 1);
        var effectivePageSize = Math.Clamp(pageSize ?? 20, 1, 100);
        var skip = (effectivePage - 1) * effectivePageSize;
        var cutoff = utcNow - RecentNotificationsWindow;

        var query = db.PersonalInAppNotifications.AsNoTracking()
            .Where(x => x.RecipientUserIdentityId == userId);
        query = normalizedScope == "archived"
            ? query.Where(x => x.CreatedAtUtc < cutoff)
            : query.Where(x => x.CreatedAtUtc >= cutoff);

        if (unreadOnly)
        {
            query = query.Where(x => !x.IsRead);
        }

        var totalCount = await query.CountAsync(cancellationToken).ConfigureAwait(false);
        var rows = await query
            .OrderByDescending(x => x.CreatedAtUtc)
            .ThenByDescending(x => x.Id)
            .Skip(skip)
            .Take(effectivePageSize)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);

        return ConsumerResult<ConsumerNotificationPageDto>.Success(
            new ConsumerNotificationPageDto(
                rows.Select(ToNotification).ToList(),
                totalCount,
                effectivePage,
                effectivePageSize));
    }

    public async Task<IReadOnlyList<ConsumerNotificationDto>> ListRecentNotificationsAsync(
        Guid userId,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        var cutoff = utcNow - RecentNotificationsWindow;
        var rows = await db.PersonalInAppNotifications.AsNoTracking()
            .Where(x => x.RecipientUserIdentityId == userId && x.CreatedAtUtc >= cutoff)
            .OrderByDescending(x => x.CreatedAtUtc)
            .ThenByDescending(x => x.Id)
            .Take(100)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);
        return rows.Select(ToNotification).ToList();
    }

    public Task<int> CountUnreadNotificationsAsync(Guid userId, CancellationToken cancellationToken) =>
        db.PersonalInAppNotifications.AsNoTracking()
            .CountAsync(x => x.RecipientUserIdentityId == userId && !x.IsRead, cancellationToken);

    public async Task<ConsumerResult<ConsumerNotificationDto>> MarkNotificationReadAsync(
        Guid userId,
        Guid notificationId,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        var record = await db.PersonalInAppNotifications
            .SingleOrDefaultAsync(x => x.Id == notificationId && x.RecipientUserIdentityId == userId, cancellationToken)
            .ConfigureAwait(false);
        if (record is null)
        {
            return ConsumerResult<ConsumerNotificationDto>.Failure(ConsumerErrorCodes.NotFound, "Notification was not found.", 404);
        }

        if (!record.IsRead)
        {
            record.IsRead = true;
            record.ReadAtUtc = utcNow;
            await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        }

        return ConsumerResult<ConsumerNotificationDto>.Success(ToNotification(record));
    }

    // =========================================================================
    // BLOCKED BUSINESSES & CONNECTIONS
    // =========================================================================

    public async Task<IReadOnlyList<ConsumerBlockedBusinessDto>> ListBlocksAsync(
        Guid userId,
        IReadOnlyDictionary<Guid, string>? resolvedNames,
        CancellationToken cancellationToken)
    {
        var rows = await db.PersonalOrganizationConnectionBlocks.AsNoTracking()
            .Where(x => x.PersonalUserIdentityId == userId && x.Status == "Active")
            .OrderByDescending(x => x.BlockedAtUtc)
            .ThenByDescending(x => x.Id)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);
        return rows.Select(row =>
        {
            var name = (resolvedNames is not null && resolvedNames.TryGetValue(row.OrganizationId, out var n) && !string.IsNullOrWhiteSpace(n))
                ? n
                : CachedOrgNames.GetValueOrDefault((userId, row.OrganizationId), "Business");
            return ToBlock(row, name);
        }).ToList();
    }

    public async Task<ConsumerResult<ConsumerBlockedBusinessDto>> BlockOrganizationAsync(
        Guid userId,
        Guid organizationId,
        string organizationDisplayName,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        if (organizationId == Guid.Empty)
        {
            return ConsumerResult<ConsumerBlockedBusinessDto>.Failure(ConsumerErrorCodes.Validation, "Organization id is required.", 400);
        }

        var safeName = string.IsNullOrWhiteSpace(organizationDisplayName) ? "Business" : organizationDisplayName.Trim();
        CachedOrgNames[(userId, organizationId)] = safeName;

        var existing = await db.PersonalOrganizationConnectionBlocks
            .SingleOrDefaultAsync(
                x => x.PersonalUserIdentityId == userId && x.OrganizationId == organizationId,
                cancellationToken)
            .ConfigureAwait(false);
        if (existing is null)
        {
            existing = new PersonalOrganizationConnectionBlockRecord
            {
                Id = Guid.NewGuid(),
                PersonalUserIdentityId = userId,
                OrganizationId = organizationId,
                Status = "Active",
                BlockedAtUtc = utcNow,
                UpdatedAtUtc = utcNow
            };
            db.PersonalOrganizationConnectionBlocks.Add(existing);
        }
        else if (existing.Status != "Active")
        {
            existing.Status = "Active";
            existing.BlockedAtUtc = utcNow;
            existing.UnblockedAtUtc = null;
            existing.UpdatedAtUtc = utcNow;
        }

        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return ConsumerResult<ConsumerBlockedBusinessDto>.Success(ToBlock(existing, safeName));
    }

    public async Task<ConsumerResult<ConsumerBlockedBusinessDto>> UnblockOrganizationAsync(
        Guid userId,
        Guid organizationId,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        var existing = await db.PersonalOrganizationConnectionBlocks
            .SingleOrDefaultAsync(
                x => x.PersonalUserIdentityId == userId && x.OrganizationId == organizationId && x.Status == "Active",
                cancellationToken)
            .ConfigureAwait(false);
        if (existing is null)
        {
            return ConsumerResult<ConsumerBlockedBusinessDto>.Failure(ConsumerErrorCodes.NotFound, "Blocked business was not found.", 404);
        }

        existing.Status = "Inactive";
        existing.UnblockedAtUtc = utcNow;
        existing.UpdatedAtUtc = utcNow;
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        var name = CachedOrgNames.GetValueOrDefault((userId, organizationId), "Business");
        return ConsumerResult<ConsumerBlockedBusinessDto>.Success(ToBlock(existing, name));
    }

    public Task<bool> IsOrganizationBlockedAsync(Guid userId, Guid organizationId, CancellationToken cancellationToken) =>
        db.PersonalOrganizationConnectionBlocks.AsNoTracking()
            .AnyAsync(
                x => x.PersonalUserIdentityId == userId && x.OrganizationId == organizationId && x.Status == "Active",
                cancellationToken);

    public async Task<IReadOnlyList<ConsumerConnectionDto>> ListConnectionsAsync(
        Guid userId,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken,
        int? page = null,
        int? pageSize = null)
    {
        var pending = await db.PersonalConnectionRequests
            .Where(x => (x.RequesterUserIdentityId == userId || x.TargetUserIdentityId == userId)
                && x.Status == "Pending"
                && x.ExpiresAtUtc <= utcNow)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);
        foreach (var expired in pending)
        {
            expired.Status = "Expired";
            expired.UpdatedAtUtc = utcNow;
        }

        if (pending.Count > 0)
        {
            await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        }

        var (skip, take) = NormalizePaging(page, pageSize);
        var rows = await db.PersonalConnectionRequests.AsNoTracking()
            .Where(x => x.RequesterUserIdentityId == userId || x.TargetUserIdentityId == userId)
            .OrderByDescending(x => x.CreatedAtUtc)
            .ThenByDescending(x => x.Id)
            .Skip(skip)
            .Take(take)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);
        var contactIds = rows.Select(x => x.RequesterContactId).Distinct().ToList();
        var contacts = await db.PersonalContacts.AsNoTracking()
            .Where(x => contactIds.Contains(x.Id))
            .ToDictionaryAsync(x => x.Id, cancellationToken)
            .ConfigureAwait(false);
        return rows.Select(row => ToConnection(row, userId, contacts.GetValueOrDefault(row.RequesterContactId))).ToList();
    }

    public async Task<ConsumerResult<ConsumerConnectionDto>> RequestConnectionAsync(
        Guid userId,
        Guid contactId,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        var contact = await ActiveOwnedContactAsync(userId, contactId, cancellationToken).ConfigureAwait(false);
        if (contact is null)
        {
            return ConsumerResult<ConsumerConnectionDto>.Failure(ConsumerErrorCodes.NotFound, "Contact was not found.", 404);
        }

        var target = contact.ResolvedUserIdentityId ?? contact.LinkedUserIdentityId;
        if (target is not Guid targetUserId || targetUserId == Guid.Empty || targetUserId == userId)
        {
            return ConsumerResult<ConsumerConnectionDto>.Failure(
                ConsumerErrorCodes.Validation,
                "Contact must resolve to another ExItS identity before requesting connection.",
                400);
        }

        if (contact.ConnectedAtUtc is not null || contact.LinkedUserIdentityId is not null)
        {
            return ConsumerResult<ConsumerConnectionDto>.Failure(ConsumerErrorCodes.Conflict, "Contact is already connected.", 409);
        }

        if (await IsEitherDirectionBlockedAsync(userId, targetUserId, cancellationToken).ConfigureAwait(false))
        {
            return ConsumerResult<ConsumerConnectionDto>.Failure(ConsumerErrorCodes.ConnectionBlocked, "Connection is blocked.", 409);
        }

        // Expire stale pending requests between the pair first so expired rows do not block a fresh request!
        var stalePending = await db.PersonalConnectionRequests
            .Where(x => x.Status == "Pending"
                && x.ExpiresAtUtc <= utcNow
                && ((x.RequesterUserIdentityId == userId && x.TargetUserIdentityId == targetUserId)
                    || (x.RequesterUserIdentityId == targetUserId && x.TargetUserIdentityId == userId)))
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);
        foreach (var stale in stalePending)
        {
            stale.Status = "Expired";
            stale.UpdatedAtUtc = utcNow;
        }

        if (stalePending.Count > 0)
        {
            await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        }

        var existingPending = await db.PersonalConnectionRequests
            .AnyAsync(
                x => x.Status == "Pending"
                    && x.ExpiresAtUtc > utcNow
                    && ((x.RequesterUserIdentityId == userId && x.TargetUserIdentityId == targetUserId)
                        || (x.RequesterUserIdentityId == targetUserId && x.TargetUserIdentityId == userId)),
                cancellationToken)
            .ConfigureAwait(false);
        if (existingPending)
        {
            return ConsumerResult<ConsumerConnectionDto>.Failure(
                ConsumerErrorCodes.ConnectionConflict,
                "A pending connection request already exists.",
                409);
        }

        var request = new PersonalConnectionRequestRecord
        {
            Id = Guid.NewGuid(),
            RequesterUserIdentityId = userId,
            TargetUserIdentityId = targetUserId,
            RequesterContactId = contact.Id,
            Status = "Pending",
            CreatedAtUtc = utcNow,
            UpdatedAtUtc = utcNow,
            ExpiresAtUtc = utcNow.AddDays(14)
        };
        db.PersonalConnectionRequests.Add(request);
        db.PersonalInAppNotifications.Add(new PersonalInAppNotificationRecord
        {
            Id = Guid.NewGuid(),
            RecipientUserIdentityId = targetUserId,
            Title = "Connection request",
            Preview = $"{contact.DisplayName} wants to connect with you.",
            RelatedType = "PersonalConnectionRequest",
            RelatedId = request.Id.ToString("D"),
            CreatedAtUtc = utcNow
        });

        try
        {
            await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        }
        catch (DbUpdateException)
        {
            db.ChangeTracker.Clear();
            return ConsumerResult<ConsumerConnectionDto>.Failure(
                ConsumerErrorCodes.ConnectionConflict,
                "A pending connection request already exists.",
                409);
        }

        return ConsumerResult<ConsumerConnectionDto>.Success(ToConnection(request, userId, contact), 201);
    }

    public Task<ConsumerResult<ConsumerConnectionDto>> AcceptConnectionAsync(
        Guid userId,
        string? acceptorDisplayName,
        string? acceptorPublicUserId,
        Guid requestId,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken) =>
        ResolveConnectionAsync(userId, acceptorDisplayName, acceptorPublicUserId, requestId, utcNow, "Accepted", cancellationToken);

    public Task<ConsumerResult<ConsumerConnectionDto>> DeclineConnectionAsync(
        Guid userId,
        Guid requestId,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken) =>
        ResolveConnectionAsync(userId, null, null, requestId, utcNow, "Declined", cancellationToken);

    public Task<ConsumerResult<ConsumerConnectionDto>> RevokeConnectionAsync(
        Guid userId,
        Guid requestId,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken) =>
        ResolveConnectionAsync(userId, null, null, requestId, utcNow, "Revoked", cancellationToken);

    public async Task<ConsumerResult<ConsumerContactDto>> UnlinkContactAsync(
        Guid userId,
        Guid contactId,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        var contact = await ActiveOwnedContactAsync(userId, contactId, cancellationToken).ConfigureAwait(false);
        if (contact is null)
        {
            return ConsumerResult<ConsumerContactDto>.Failure(ConsumerErrorCodes.NotFound, "Contact was not found.", 404);
        }

        var peerId = contact.LinkedUserIdentityId ?? contact.ResolvedUserIdentityId;
        if (peerId is Guid peer && peer != Guid.Empty)
        {
            await UnlinkSymmetricInternalAsync(contact, userId, peer, utcNow, cancellationToken).ConfigureAwait(false);
        }
        else
        {
            contact.LinkedUserIdentityId = null;
            contact.ConnectedAtUtc = null;
            contact.Status = ComputeContactStatus(contact);
            contact.UpdatedAtUtc = utcNow;
        }

        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return ConsumerResult<ConsumerContactDto>.Success(ToContact(contact));
    }

    // =========================================================================
    // FEATURES, REWARD POINTS & ADS
    // =========================================================================

    public async Task<ConsumerFeatureActiveDto> GetFeatureActiveAsync(
        Guid userId,
        string featureCode,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        var normalizedCode = NormalizeFeatureCode(featureCode);
        var active = await HasActiveEntitlementAsync(userId, normalizedCode, utcNow, cancellationToken).ConfigureAwait(false);
        var entitlement = await db.PersonalFeatureEntitlements.AsNoTracking()
            .Where(x => x.PersonalUserId == userId
                && x.FeatureCode == normalizedCode
                && x.Status == "Active"
                && x.StartsAtUtc <= utcNow
                && (x.EndsAtUtc == null || x.EndsAtUtc > utcNow))
            .OrderByDescending(x => x.StartsAtUtc)
            .FirstOrDefaultAsync(cancellationToken)
            .ConfigureAwait(false);
        return new ConsumerFeatureActiveDto(userId, normalizedCode, active, entitlement?.EndsAtUtc);
    }

    public async Task<ConsumerResult<RedeemConsumerFeatureResultDto>> RedeemFeatureAsync(
        Guid userId,
        string featureCode,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        var normalizedCode = NormalizeFeatureCode(featureCode);
        if (string.IsNullOrWhiteSpace(normalizedCode))
        {
            return ConsumerResult<RedeemConsumerFeatureResultDto>.Failure(
                ConsumerErrorCodes.Validation,
                "Feature code is required.",
                400);
        }

        await EnsureProfileAsync(userId, utcNow, cancellationToken).ConfigureAwait(false);
        await ConsumerCleanInitialization.SeedKnownFeatureDefinitionsAsync(db, utcNow, cancellationToken)
            .ConfigureAwait(false);

        var activeGrant = await db.PersonalFeatureEntitlements.AsNoTracking()
            .Where(x => x.PersonalUserId == userId
                && x.FeatureCode == normalizedCode
                && x.Status == "Active"
                && x.StartsAtUtc <= utcNow
                && (x.EndsAtUtc == null || x.EndsAtUtc > utcNow))
            .OrderByDescending(x => x.StartsAtUtc)
            .FirstOrDefaultAsync(cancellationToken)
            .ConfigureAwait(false);

        var balance = await db.PersonalRewardBalances
            .SingleAsync(x => x.PersonalUserId == userId, cancellationToken)
            .ConfigureAwait(false);

        if (activeGrant is not null)
        {
            return ConsumerResult<RedeemConsumerFeatureResultDto>.Success(
                new RedeemConsumerFeatureResultDto(
                    userId,
                    normalizedCode,
                    AlreadyActive: true,
                    PointsDebited: null,
                    balance.AvailablePoints,
                    ToFeatureEntitlement(activeGrant, utcNow)));
        }

        var definition = await db.PersonalFeatureDefinitions.AsNoTracking()
            .SingleOrDefaultAsync(x => x.FeatureCode == normalizedCode, cancellationToken)
            .ConfigureAwait(false);
        if (definition is null)
        {
            return ConsumerResult<RedeemConsumerFeatureResultDto>.Failure(
                ConsumerErrorCodes.NotFound,
                "Personal feature was not found.",
                404);
        }

        if (!definition.IsActive || definition.RewardPointsPrice is not int price || price <= 0)
        {
            return ConsumerResult<RedeemConsumerFeatureResultDto>.Failure(
                ConsumerErrorCodes.Validation,
                "Personal feature is not redeemable with reward points.",
                400);
        }

        if (balance.AvailablePoints < price)
        {
            return ConsumerResult<RedeemConsumerFeatureResultDto>.Failure(
                ConsumerErrorCodes.InsufficientRewardPoints,
                "Insufficient reward points to redeem this feature.",
                400);
        }

        balance.AvailablePoints -= price;
        balance.UpdatedAtUtc = utcNow;
        balance.Version += 1;

        var tx = new PersonalRewardTransactionRecord
        {
            Id = Guid.NewGuid(),
            PersonalUserId = userId,
            TransactionType = "Debit",
            Points = price,
            SignedDelta = -price,
            BalanceAfter = balance.AvailablePoints,
            Source = "FeatureRedemption",
            Reason = $"Redeem {normalizedCode}",
            ReferenceId = normalizedCode,
            CreatedAtUtc = utcNow
        };
        db.PersonalRewardTransactions.Add(tx);

        DateTimeOffset? endsAt = definition.DefaultEntitlementDurationDays is int days && days > 0
            ? utcNow.AddDays(days)
            : null;
        var grant = new PersonalFeatureEntitlementRecord
        {
            Id = Guid.NewGuid(),
            PersonalUserId = userId,
            FeatureCode = normalizedCode,
            StartsAtUtc = utcNow,
            EndsAtUtc = endsAt,
            Status = "Active",
            GrantSource = "RewardPoints",
            CreatedAtUtc = utcNow
        };
        db.PersonalFeatureEntitlements.Add(grant);

        try
        {
            await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        }
        catch (DbUpdateConcurrencyException)
        {
            db.ChangeTracker.Clear();
            return ConsumerResult<RedeemConsumerFeatureResultDto>.Failure(
                ConsumerErrorCodes.Conflict,
                "Reward balance was updated concurrently; retry redemption.",
                409);
        }

        return ConsumerResult<RedeemConsumerFeatureResultDto>.Success(
            new RedeemConsumerFeatureResultDto(
                userId,
                normalizedCode,
                AlreadyActive: false,
                PointsDebited: price,
                balance.AvailablePoints,
                ToFeatureEntitlement(grant, utcNow)));
    }

    public async Task<ConsumerRewardBalanceDto> GetRewardBalanceAsync(
        Guid userId,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        await EnsureProfileAsync(userId, utcNow, cancellationToken).ConfigureAwait(false);
        var balance = await db.PersonalRewardBalances.AsNoTracking()
            .SingleAsync(x => x.PersonalUserId == userId, cancellationToken)
            .ConfigureAwait(false);
        return new ConsumerRewardBalanceDto(userId, balance.AvailablePoints, balance.Version);
    }

    public async Task<ConsumerRewardActivityPageDto> ListRewardActivityAsync(
        Guid userId,
        int? page,
        int? pageSize,
        CancellationToken cancellationToken)
    {
        var effectivePage = Math.Max(page ?? 1, 1);
        var effectivePageSize = Math.Clamp(pageSize ?? 20, 1, 100);
        var skip = (effectivePage - 1) * effectivePageSize;

        var query = db.PersonalRewardTransactions.AsNoTracking()
            .Where(x => x.PersonalUserId == userId);
        var total = await query.CountAsync(cancellationToken).ConfigureAwait(false);
        var items = await query
            .OrderByDescending(x => x.CreatedAtUtc)
            .ThenByDescending(x => x.Id)
            .Skip(skip)
            .Take(effectivePageSize)
            .Select(x => new ConsumerRewardTransactionDto(
                x.Id,
                x.PersonalUserId,
                x.TransactionType,
                x.Points,
                x.SignedDelta,
                x.BalanceAfter,
                x.Source,
                x.Reason,
                x.ReferenceId,
                x.CreatedAtUtc))
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);

        return new ConsumerRewardActivityPageDto(
            userId,
            items,
            effectivePage,
            effectivePageSize,
            total,
            HasMore: skip + items.Count < total);
    }

    public async Task<ConsumerAdEligibilityDto> GetAdEligibilityAsync(
        Guid userId,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        var adFree = await HasActiveEntitlementAsync(userId, ConsumerCleanInitialization.AdFree, utcNow, cancellationToken)
            .ConfigureAwait(false);
        if (adFree)
        {
            return new ConsumerAdEligibilityDto(
                userId,
                Eligible: false,
                AdFreeActive: true,
                ProviderConfigured: false,
                ReasonCode: "platform.personal.ads.ad_free_active",
                ReasonMessage: "Ad-Free entitlement is active; rewarded ads are not available.");
        }

        return new ConsumerAdEligibilityDto(
            userId,
            Eligible: true,
            AdFreeActive: false,
            ProviderConfigured: false,
            ReasonCode: null,
            ReasonMessage: null);
    }

    public async Task<ConsumerResult<ConsumerAdRewardClaimResultDto>> ClaimAdRewardAsync(
        Guid userId,
        ClaimConsumerAdRewardRequest request,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(request.ClaimKey) || request.ClaimKey.Trim().Length > 128)
        {
            return ConsumerResult<ConsumerAdRewardClaimResultDto>.Failure(
                ConsumerErrorCodes.Validation,
                "A valid claimKey is required.",
                400);
        }

        var claimKey = request.ClaimKey.Trim();
        var existing = await db.PersonalRewardClaims.AsNoTracking()
            .SingleOrDefaultAsync(
                x => x.PersonalUserId == userId && x.ClaimType == "AdReward" && x.ClaimKey == claimKey,
                cancellationToken)
            .ConfigureAwait(false);
        if (existing is not null)
        {
            var bal = await GetRewardBalanceAsync(userId, utcNow, cancellationToken).ConfigureAwait(false);
            return ConsumerResult<ConsumerAdRewardClaimResultDto>.Success(
                new ConsumerAdRewardClaimResultDto(
                    userId,
                    existing.ClaimType,
                    existing.ClaimKey,
                    AlreadyClaimed: true,
                    existing.PointsAwarded,
                    bal.AvailablePoints,
                    existing.RewardTransactionId,
                    existing.ClaimedAtUtc));
        }

        // Fail closed when no real ad provider verifier is configured (no fake playback self-awards).
        return ConsumerResult<ConsumerAdRewardClaimResultDto>.Failure(
            ConsumerErrorCodes.AdClaimProviderUnavailable,
            "Rewarded-ad claim provider is not configured. No fake playback is available.",
            409);
    }

    public async Task<bool> HasActiveEntitlementAsync(
        Guid userId,
        string featureCode,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        var normalizedCode = NormalizeFeatureCode(featureCode);
        var defActive = await db.PersonalFeatureDefinitions.AsNoTracking()
            .AnyAsync(x => x.FeatureCode == normalizedCode && x.IsActive, cancellationToken)
            .ConfigureAwait(false);
        if (!defActive && normalizedCode is not (ConsumerCleanInitialization.AdFree or ConsumerCleanInitialization.DigitalRecordsExtended))
        {
            return false;
        }

        return await db.PersonalFeatureEntitlements.AsNoTracking()
            .AnyAsync(
                x => x.PersonalUserId == userId
                    && x.FeatureCode == normalizedCode
                    && x.Status == "Active"
                    && x.StartsAtUtc <= utcNow
                    && (x.EndsAtUtc == null || x.EndsAtUtc > utcNow),
                cancellationToken)
            .ConfigureAwait(false);
    }
}
