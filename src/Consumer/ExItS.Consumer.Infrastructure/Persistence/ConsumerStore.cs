using System.Data;
using ExItS.Consumer.Application;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace ExItS.Consumer.Infrastructure.Persistence;

internal sealed class ConsumerStore(ConsumerDbContext db) : IConsumerStore
{
    public async Task EnsureProfileAsync(Guid userId, DateTimeOffset utcNow, CancellationToken cancellationToken)
    {
        if (!await db.PersonalUserProfiles.AnyAsync(x => x.UserIdentityId == userId, cancellationToken).ConfigureAwait(false))
        {
            db.PersonalUserProfiles.Add(new PersonalUserProfileRecord
            {
                UserIdentityId = userId,
                CreatedAtUtc = utcNow,
                UpdatedAtUtc = utcNow
            });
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
        }

        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
    }

    public async Task<ConsumerProfileDto> GetProfileAsync(
        Guid userId,
        Guid accountProfileId,
        string? username,
        string? displayName,
        string? email,
        CancellationToken cancellationToken)
    {
        var profile = await db.PersonalUserProfiles.AsNoTracking()
            .SingleAsync(x => x.UserIdentityId == userId, cancellationToken)
            .ConfigureAwait(false);
        var addresses = await db.PersonalAddresses.AsNoTracking()
            .Where(x => x.UserIdentityId == userId)
            .OrderByDescending(x => x.IsPrimary)
            .ThenBy(x => x.CreatedAtUtc)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);
        return ToProfile(profile, accountProfileId, username, displayName, email, addresses);
    }

    public async Task<ConsumerProfileDto> UpdateProfileAsync(
        Guid userId,
        Guid accountProfileId,
        UpdateConsumerProfileRequest request,
        DateTimeOffset utcNow,
        string? username,
        string? displayName,
        string? email,
        CancellationToken cancellationToken)
    {
        var profile = await db.PersonalUserProfiles.SingleAsync(x => x.UserIdentityId == userId, cancellationToken)
            .ConfigureAwait(false);
        profile.MiddleName = TrimOrNull(request.MiddleName);
        profile.DateOfBirth = ParseDate(request.DateOfBirth);
        profile.Gender = TrimOrNull(request.Gender);
        profile.Nationality = TrimOrNull(request.Nationality);
        profile.AlternativeMobile = TrimOrNull(request.AlternativeMobile);
        profile.ShowProfilePhoto = request.ShowProfilePhoto ?? profile.ShowProfilePhoto;
        profile.ShowDisplayName = request.ShowDisplayName ?? profile.ShowDisplayName;
        profile.ShowCity = request.ShowCity ?? profile.ShowCity;
        profile.ShowMobile = request.ShowMobile ?? profile.ShowMobile;
        profile.ShowEmail = request.ShowEmail ?? profile.ShowEmail;
        profile.UpdatedAtUtc = utcNow;
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return await GetProfileAsync(userId, accountProfileId, username, displayName, email, cancellationToken)
            .ConfigureAwait(false);
    }

    public async Task<ConsumerAddressDto> AddAddressAsync(
        Guid userId,
        UpsertConsumerAddressRequest request,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        if (request.IsPrimary)
        {
            await ClearPrimaryAsync(userId, cancellationToken).ConfigureAwait(false);
        }

        var record = new PersonalAddressRecord
        {
            Id = Guid.NewGuid(),
            UserIdentityId = userId,
            AddressType = string.IsNullOrWhiteSpace(request.AddressType) ? "Home" : request.AddressType.Trim(),
            Country = request.Country.Trim(),
            AddressLine1 = request.AddressLine1.Trim(),
            AddressLine2 = TrimOrNull(request.AddressLine2),
            Barangay = TrimOrNull(request.Barangay),
            CityMunicipality = request.CityMunicipality.Trim(),
            ProvinceState = request.ProvinceState.Trim(),
            PostalCode = TrimOrNull(request.PostalCode),
            IsPrimary = request.IsPrimary,
            CreatedAtUtc = utcNow,
            UpdatedAtUtc = utcNow
        };
        db.PersonalAddresses.Add(record);
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return ToAddress(record);
    }

    public async Task<ConsumerAddressDto?> UpdateAddressAsync(
        Guid userId,
        Guid addressId,
        UpsertConsumerAddressRequest request,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        var record = await db.PersonalAddresses
            .SingleOrDefaultAsync(x => x.Id == addressId && x.UserIdentityId == userId, cancellationToken)
            .ConfigureAwait(false);
        if (record is null)
        {
            return null;
        }

        if (request.IsPrimary)
        {
            await ClearPrimaryAsync(userId, cancellationToken).ConfigureAwait(false);
        }

        record.AddressType = string.IsNullOrWhiteSpace(request.AddressType) ? record.AddressType : request.AddressType.Trim();
        record.Country = request.Country.Trim();
        record.AddressLine1 = request.AddressLine1.Trim();
        record.AddressLine2 = TrimOrNull(request.AddressLine2);
        record.Barangay = TrimOrNull(request.Barangay);
        record.CityMunicipality = request.CityMunicipality.Trim();
        record.ProvinceState = request.ProvinceState.Trim();
        record.PostalCode = TrimOrNull(request.PostalCode);
        record.IsPrimary = request.IsPrimary;
        record.UpdatedAtUtc = utcNow;
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return ToAddress(record);
    }

    public async Task<bool> DeleteAddressAsync(Guid userId, Guid addressId, CancellationToken cancellationToken)
    {
        var record = await db.PersonalAddresses
            .SingleOrDefaultAsync(x => x.Id == addressId && x.UserIdentityId == userId, cancellationToken)
            .ConfigureAwait(false);
        if (record is null)
        {
            return false;
        }

        db.PersonalAddresses.Remove(record);
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return true;
    }

    public async Task<ConsumerAddressDto?> SetPrimaryAddressAsync(
        Guid userId,
        Guid addressId,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        var record = await db.PersonalAddresses
            .SingleOrDefaultAsync(x => x.Id == addressId && x.UserIdentityId == userId, cancellationToken)
            .ConfigureAwait(false);
        if (record is null)
        {
            return null;
        }

        await ClearPrimaryAsync(userId, cancellationToken).ConfigureAwait(false);
        record.IsPrimary = true;
        record.UpdatedAtUtc = utcNow;
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return ToAddress(record);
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

    public async Task<IReadOnlyList<ConsumerContactDto>> ListContactsAsync(
        Guid ownerId,
        bool deleted,
        CancellationToken cancellationToken)
    {
        var rows = await db.PersonalContacts.AsNoTracking()
            .Where(x => x.OwnerUserIdentityId == ownerId && x.IsDeleted == deleted)
            .OrderBy(x => x.DisplayName)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);
        return rows.Select(ToContact).ToList();
    }

    public async Task<ConsumerContactDto?> GetContactAsync(Guid ownerId, Guid contactId, CancellationToken cancellationToken)
    {
        var row = await db.PersonalContacts.AsNoTracking()
            .SingleOrDefaultAsync(x => x.Id == contactId && x.OwnerUserIdentityId == ownerId, cancellationToken)
            .ConfigureAwait(false);
        return row is null ? null : ToContact(row);
    }

    public async Task<ConsumerResult<ConsumerContactDto>> CreateContactAsync(
        Guid ownerId,
        CreateConsumerContactRequest request,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(request.DisplayName))
        {
            return ConsumerResult<ConsumerContactDto>.Failure(ConsumerErrorCodes.Validation, "Display name is required.", 400);
        }

        var record = new PersonalContactRecord
        {
            Id = request.ContactId is Guid id && id != Guid.Empty ? id : Guid.NewGuid(),
            OwnerUserIdentityId = ownerId,
            DisplayName = request.DisplayName.Trim(),
            Phone = TrimOrNull(request.Phone),
            Email = TrimOrNull(request.Email),
            Status = "Active",
            CreatedAtUtc = utcNow,
            UpdatedAtUtc = utcNow
        };
        db.PersonalContacts.Add(record);
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return ConsumerResult<ConsumerContactDto>.Success(ToContact(record), 201);
    }

    public async Task<ConsumerResult<ConsumerContactDto>> UpdateContactAsync(
        Guid ownerId,
        Guid contactId,
        UpdateConsumerContactRequest request,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        var record = await OwnedContactAsync(ownerId, contactId, cancellationToken).ConfigureAwait(false);
        if (record is null)
        {
            return ConsumerResult<ConsumerContactDto>.Failure(ConsumerErrorCodes.NotFound, "Contact was not found.", 404);
        }

        record.DisplayName = request.DisplayName.Trim();
        record.Phone = TrimOrNull(request.Phone);
        record.Email = TrimOrNull(request.Email);
        record.UpdatedAtUtc = utcNow;
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return ConsumerResult<ConsumerContactDto>.Success(ToContact(record));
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

        record.IsDeleted = true;
        record.DeletedAtUtc = utcNow;
        record.DeletedByUserId = ownerId;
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

        record.IsDeleted = false;
        record.DeletedAtUtc = null;
        record.DeletedByUserId = null;
        record.UpdatedAtUtc = utcNow;
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return ConsumerResult<ConsumerContactDto>.Success(ToContact(record));
    }

    public async Task<ConsumerResult<ConsumerContactDto>> SetContactBlockedAsync(
        Guid ownerId,
        Guid contactId,
        bool blocked,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        var record = await OwnedContactAsync(ownerId, contactId, cancellationToken).ConfigureAwait(false);
        if (record is null)
        {
            return ConsumerResult<ConsumerContactDto>.Failure(ConsumerErrorCodes.NotFound, "Contact was not found.", 404);
        }

        record.BlockedAtUtc = blocked ? utcNow : null;
        record.UpdatedAtUtc = utcNow;
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return ConsumerResult<ConsumerContactDto>.Success(ToContact(record));
    }

    public async Task<IReadOnlyList<ConsumerRelationshipDto>> ListRelationshipsAsync(
        Guid userId,
        string perspective,
        CancellationToken cancellationToken)
    {
        var rows = await VisibleRelationships(userId).AsNoTracking().ToListAsync(cancellationToken).ConfigureAwait(false);
        return rows
            .Select(row => ToRelationship(row, userId))
            .Where(dto => MatchesPerspective(dto, perspective))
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
        return row is null ? null : ToRelationship(row, userId);
    }

    public async Task<ConsumerResult<ConsumerRelationshipDto>> CreateRelationshipAsync(
        Guid userId,
        CreateConsumerRelationshipRequest request,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        var contactId = request.DebtorContactId ?? request.CreditorContactId;
        if (contactId is not Guid ownedContactId)
        {
            return ConsumerResult<ConsumerRelationshipDto>.Failure(
                ConsumerErrorCodes.Validation,
                "A contact is required to create a Personal Utang relationship.",
                400);
        }

        var contact = await db.PersonalContacts
            .SingleOrDefaultAsync(
                x => x.Id == ownedContactId && x.OwnerUserIdentityId == userId && !x.IsDeleted,
                cancellationToken)
            .ConfigureAwait(false);
        if (contact is null)
        {
            return ConsumerResult<ConsumerRelationshipDto>.Failure(ConsumerErrorCodes.NotFound, "Contact was not found.", 404);
        }

        var lent = request.DebtorContactId is not null || request.DebtorUserIdentityId is null;
        var relationship = new PersonalDebtRelationshipRecord
        {
            Id = request.RelationshipId is Guid rid && rid != Guid.Empty ? rid : Guid.NewGuid(),
            LedgerOwnerUserIdentityId = userId,
            CreditorUserIdentityId = lent ? userId : request.CreditorUserIdentityId ?? contact.LinkedUserIdentityId,
            CreditorContactId = lent ? null : ownedContactId,
            DebtorUserIdentityId = lent ? request.DebtorUserIdentityId ?? contact.LinkedUserIdentityId : userId,
            DebtorContactId = lent ? ownedContactId : null,
            CurrencyCode = string.IsNullOrWhiteSpace(request.CurrencyCode) ? "PHP" : request.CurrencyCode.Trim().ToUpperInvariant(),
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
            if (string.IsNullOrWhiteSpace(request.InitialLoanNotes))
            {
                return ConsumerResult<ConsumerRelationshipDto>.Failure(
                    ConsumerErrorCodes.NotesRequired,
                    "A purpose / note is required for this Utang entry.",
                    400);
            }

            var shared = request.ShareWithCounterparty && contact.LinkedUserIdentityId is not null;
            var entry = CreateEntry(
                request.InitialLoanEntryId,
                relationship,
                "Loan",
                amount,
                amount,
                userId,
                utcNow,
                shared ? "Pending" : "Confirmed",
                request.InitialLoanNotes,
                request.DueDateUtc,
                request.TransactionDate,
                "Regular",
                null);
            db.PersonalUtangEntries.Add(entry);
            if (!shared)
            {
                relationship.CurrentBalance = amount;
            }
        }

        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return ConsumerResult<ConsumerRelationshipDto>.Success(ToRelationship(relationship, userId), 201);
    }

    public async Task<IReadOnlyList<ConsumerUtangEntryDto>> ListHistoryAsync(
        Guid userId,
        Guid relationshipId,
        CancellationToken cancellationToken)
    {
        if (await GetRelationshipAsync(userId, relationshipId, cancellationToken).ConfigureAwait(false) is null)
        {
            return [];
        }

        var rows = await db.PersonalUtangEntries.AsNoTracking()
            .Where(x => x.RelationshipId == relationshipId)
            .OrderBy(x => x.CreatedAtUtc)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);
        return rows.Select(ToEntry).ToList();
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

        return await GetRelationshipAsync(userId, entry.RelationshipId, cancellationToken).ConfigureAwait(false) is null
            ? null
            : ToEntry(entry);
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
        if (relationship is null || relationship.LedgerOwnerUserIdentityId != userId)
        {
            return ConsumerResult<ConsumerUtangEntryDto>.Failure(ConsumerErrorCodes.NotFound, "Relationship was not found.", 404);
        }

        if (relationship.Status != "Active")
        {
            return ConsumerResult<ConsumerUtangEntryDto>.Failure(ConsumerErrorCodes.Conflict, "Relationship is not active.", 409);
        }

        if (request.ExpectedVersion is int expected && expected != relationship.AggregateVersion)
        {
            return ConsumerResult<ConsumerUtangEntryDto>.Failure(ConsumerErrorCodes.Conflict, "Relationship was updated by another request.", 409);
        }

        if (!TrySignedDelta(request, out var signedDelta, out var error))
        {
            return ConsumerResult<ConsumerUtangEntryDto>.Failure(error!.Value.Code, error.Value.Message, 400);
        }

        var shared = relationship.CreditorUserIdentityId is not null && relationship.DebtorUserIdentityId is not null;
        var status = shared ? "Pending" : "Confirmed";
        var balanceAfter = status == "Confirmed" ? relationship.CurrentBalance + signedDelta : relationship.CurrentBalance;
        var entry = CreateEntry(
            request.EntryId,
            relationship,
            request.EntryType,
            request.Amount,
            signedDelta,
            userId,
            utcNow,
            status,
            request.Notes,
            request.DueDateUtc,
            request.TransactionDate,
            "Regular",
            null);
        entry.BalanceAfter = balanceAfter;
        db.PersonalUtangEntries.Add(entry);
        if (status == "Confirmed")
        {
            relationship.CurrentBalance = balanceAfter;
        }

        relationship.UpdatedAtUtc = utcNow;
        relationship.AggregateVersion += 1;
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return ConsumerResult<ConsumerUtangEntryDto>.Success(ToEntry(entry), 201);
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

    public async Task<ConsumerResult<ConsumerRelationshipDto>> SettleAsync(
        Guid userId,
        Guid relationshipId,
        int? expectedVersion,
        string? notes,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        var relationship = await db.PersonalDebtRelationships
            .SingleOrDefaultAsync(x => x.Id == relationshipId && x.LedgerOwnerUserIdentityId == userId, cancellationToken)
            .ConfigureAwait(false);
        if (relationship is null)
        {
            return ConsumerResult<ConsumerRelationshipDto>.Failure(ConsumerErrorCodes.NotFound, "Relationship was not found.", 404);
        }

        if (expectedVersion is int expected && expected != relationship.AggregateVersion)
        {
            return ConsumerResult<ConsumerRelationshipDto>.Failure(ConsumerErrorCodes.Conflict, "Relationship was updated by another request.", 409);
        }

        if (relationship.CurrentBalance == 0m)
        {
            return ConsumerResult<ConsumerRelationshipDto>.Failure(ConsumerErrorCodes.Validation, "Relationship balance is already settled.", 400);
        }

        var amount = Math.Abs(relationship.CurrentBalance);
        var signed = -relationship.CurrentBalance;
        var entry = CreateEntry(
            null,
            relationship,
            "Payment",
            amount,
            signed,
            userId,
            utcNow,
            "Confirmed",
            notes,
            null,
            null,
            "Settlement",
            relationship.CurrentBalance);
        entry.BalanceAfter = 0m;
        db.PersonalUtangEntries.Add(entry);
        relationship.CurrentBalance = 0m;
        relationship.UpdatedAtUtc = utcNow;
        relationship.AggregateVersion += 1;
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return ConsumerResult<ConsumerRelationshipDto>.Success(ToRelationship(relationship, userId));
    }

    public async Task<ConsumerResult<ConsumerRelationshipDto>> CloseAsync(
        Guid userId,
        Guid relationshipId,
        int? expectedVersion,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        var relationship = await db.PersonalDebtRelationships
            .SingleOrDefaultAsync(x => x.Id == relationshipId && x.LedgerOwnerUserIdentityId == userId, cancellationToken)
            .ConfigureAwait(false);
        if (relationship is null)
        {
            return ConsumerResult<ConsumerRelationshipDto>.Failure(ConsumerErrorCodes.NotFound, "Relationship was not found.", 404);
        }

        if (expectedVersion is int expected && expected != relationship.AggregateVersion)
        {
            return ConsumerResult<ConsumerRelationshipDto>.Failure(ConsumerErrorCodes.Conflict, "Relationship was updated by another request.", 409);
        }

        if (relationship.CurrentBalance != 0m)
        {
            return ConsumerResult<ConsumerRelationshipDto>.Failure(ConsumerErrorCodes.Conflict, "Relationship must be settled before close.", 409);
        }

        relationship.Status = "Closed";
        relationship.UpdatedAtUtc = utcNow;
        relationship.AggregateVersion += 1;
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return ConsumerResult<ConsumerRelationshipDto>.Success(ToRelationship(relationship, userId));
    }

    public async Task<ConsumerDashboardDto> GetDashboardAsync(
        Guid userId,
        Guid accountProfileId,
        CancellationToken cancellationToken)
    {
        var contactCount = await db.PersonalContacts.AsNoTracking()
            .CountAsync(x => x.OwnerUserIdentityId == userId && !x.IsDeleted, cancellationToken)
            .ConfigureAwait(false);
        var relationships = await VisibleRelationships(userId).AsNoTracking()
            .Where(x => x.Status == "Active")
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);

        decimal lent = 0m, borrowed = 0m, sharedLent = 0m, sharedBorrowed = 0m;
        var ownedActive = 0;
        var sharedActive = 0;
        foreach (var row in relationships)
        {
            var dto = ToRelationship(row, userId);
            if (dto.IsLedgerOwner)
            {
                ownedActive++;
                if (dto.Perspective == "lent")
                {
                    lent += dto.CurrentBalance;
                }
                else
                {
                    borrowed += dto.CurrentBalance;
                }
            }
            else
            {
                sharedActive++;
                if (dto.Perspective == "lent")
                {
                    sharedLent += dto.CurrentBalance;
                }
                else
                {
                    sharedBorrowed += dto.CurrentBalance;
                }
            }
        }

        var pending = await db.PersonalUtangEntries.AsNoTracking()
            .CountAsync(
                x => x.Status == "Pending"
                    && db.PersonalDebtRelationships.Any(r =>
                        r.Id == x.RelationshipId
                        && (r.LedgerOwnerUserIdentityId == userId
                            || r.CreditorUserIdentityId == userId
                            || r.DebtorUserIdentityId == userId)),
                cancellationToken)
            .ConfigureAwait(false);

        return new ConsumerDashboardDto(
            userId,
            accountProfileId,
            "Personal",
            true,
            contactCount,
            ownedActive,
            lent,
            borrowed,
            pending,
            sharedLent,
            sharedBorrowed,
            sharedActive);
    }

    public async Task<IReadOnlyList<ConsumerTodoDto>> ListTodosAsync(Guid ownerId, string? status, CancellationToken cancellationToken)
    {
        var query = db.PersonalTodos.AsNoTracking().Where(x => x.OwnerUserIdentityId == ownerId);
        if (!string.IsNullOrWhiteSpace(status)
            && !status.Equals("all", StringComparison.OrdinalIgnoreCase))
        {
            var normalized = status.Equals("active", StringComparison.OrdinalIgnoreCase) ? "Open" : status;
            query = query.Where(x => x.Status == normalized);
        }

        var rows = await query.OrderByDescending(x => x.UpdatedAtUtc).ToListAsync(cancellationToken).ConfigureAwait(false);
        return rows.Select(ToTodo).ToList();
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
        if (string.IsNullOrWhiteSpace(request.Title))
        {
            return ConsumerResult<ConsumerTodoDto>.Failure(ConsumerErrorCodes.Validation, "Title is required.", 400);
        }

        var record = new PersonalTodoRecord
        {
            Id = Guid.NewGuid(),
            OwnerUserIdentityId = ownerId,
            Title = request.Title.Trim(),
            Notes = TrimOrNull(request.Notes),
            DueAtUtc = request.DueAtUtc,
            ReminderAtUtc = request.ReminderAtUtc,
            Priority = string.IsNullOrWhiteSpace(request.Priority) ? "None" : request.Priority.Trim(),
            Status = "Open",
            RelatedEntityType = TrimOrNull(request.RelatedEntityType),
            RelatedEntityId = request.RelatedEntityId,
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

        record.Title = request.Title.Trim();
        record.Notes = TrimOrNull(request.Notes);
        record.DueAtUtc = request.DueAtUtc;
        if (record.ReminderAtUtc != request.ReminderAtUtc)
        {
            record.ReminderNotifiedAtUtc = null;
        }

        record.ReminderAtUtc = request.ReminderAtUtc;
        record.Priority = string.IsNullOrWhiteSpace(request.Priority) ? record.Priority : request.Priority.Trim();
        record.RelatedEntityType = TrimOrNull(request.RelatedEntityType);
        record.RelatedEntityId = request.RelatedEntityId;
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

    public async Task<ConsumerResult> DeleteTodoAsync(Guid ownerId, Guid todoId, CancellationToken cancellationToken)
    {
        var record = await OwnedTodoAsync(ownerId, todoId, cancellationToken).ConfigureAwait(false);
        if (record is null)
        {
            return ConsumerResult.Failure(ConsumerErrorCodes.NotFound, "Personal to-do was not found.", 404);
        }

        db.PersonalTodos.Remove(record);
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return ConsumerResult.Success();
    }

    public async Task<IReadOnlyList<ConsumerReminderDto>> ListRemindersAsync(Guid userId, Guid relationshipId, CancellationToken cancellationToken)
    {
        if (await GetRelationshipAsync(userId, relationshipId, cancellationToken).ConfigureAwait(false) is null)
        {
            return [];
        }

        var rows = await db.PersonalReminders.AsNoTracking()
            .Where(x => x.DebtRelationshipId == relationshipId)
            .OrderBy(x => x.ScheduledForUtc)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);
        return rows.Select(ToReminder).ToList();
    }

    public async Task<ConsumerResult<ConsumerReminderDto>> CreateReminderAsync(
        Guid userId,
        Guid relationshipId,
        CreateConsumerReminderRequest request,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        var relationship = await db.PersonalDebtRelationships
            .SingleOrDefaultAsync(x => x.Id == relationshipId && x.LedgerOwnerUserIdentityId == userId, cancellationToken)
            .ConfigureAwait(false);
        if (relationship is null)
        {
            return ConsumerResult<ConsumerReminderDto>.Failure(ConsumerErrorCodes.NotFound, "Relationship was not found.", 404);
        }

        var record = new PersonalReminderRecord
        {
            Id = Guid.NewGuid(),
            DebtRelationshipId = relationshipId,
            CreatedByUserIdentityId = userId,
            Audience = TrimOrNull(request.Audience),
            ScheduleType = string.IsNullOrWhiteSpace(request.ScheduleType) ? "OneTime" : request.ScheduleType.Trim(),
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

    public async Task<ConsumerResult<ConsumerReminderDto>> CancelReminderAsync(
        Guid userId,
        Guid reminderId,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        var record = await db.PersonalReminders
            .SingleOrDefaultAsync(x => x.Id == reminderId && x.CreatedByUserIdentityId == userId, cancellationToken)
            .ConfigureAwait(false);
        if (record is null)
        {
            return ConsumerResult<ConsumerReminderDto>.Failure(ConsumerErrorCodes.NotFound, "Reminder was not found.", 404);
        }

        record.Status = "Cancelled";
        record.NextDeliveryAtUtc = null;
        record.UpdatedAtUtc = utcNow;
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return ConsumerResult<ConsumerReminderDto>.Success(ToReminder(record));
    }

    public async Task<IReadOnlyList<ConsumerNotificationDto>> ListNotificationsAsync(
        Guid userId,
        bool unreadOnly,
        int page,
        int pageSize,
        CancellationToken cancellationToken)
    {
        var take = Math.Clamp(pageSize <= 0 ? 20 : pageSize, 1, 100);
        var skip = Math.Max(page <= 1 ? 0 : (page - 1) * take, 0);
        var query = db.PersonalInAppNotifications.AsNoTracking().Where(x => x.RecipientUserIdentityId == userId);
        if (unreadOnly)
        {
            query = query.Where(x => !x.IsRead);
        }

        var rows = await query.OrderByDescending(x => x.CreatedAtUtc).Skip(skip).Take(take)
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

        record.IsRead = true;
        record.ReadAtUtc = utcNow;
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return ConsumerResult<ConsumerNotificationDto>.Success(ToNotification(record));
    }

    public async Task<IReadOnlyList<ConsumerBlockedBusinessDto>> ListBlocksAsync(Guid userId, CancellationToken cancellationToken)
    {
        var rows = await db.PersonalOrganizationConnectionBlocks.AsNoTracking()
            .Where(x => x.PersonalUserIdentityId == userId && x.Status == "Active")
            .OrderByDescending(x => x.BlockedAtUtc)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);
        return rows.Select(ToBlock).ToList();
    }

    public async Task<ConsumerResult<ConsumerBlockedBusinessDto>> BlockOrganizationAsync(
        Guid userId,
        Guid organizationId,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        if (organizationId == Guid.Empty)
        {
            return ConsumerResult<ConsumerBlockedBusinessDto>.Failure(ConsumerErrorCodes.Validation, "Organization id is required.", 400);
        }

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
        else
        {
            existing.Status = "Active";
            existing.BlockedAtUtc = utcNow;
            existing.UnblockedAtUtc = null;
            existing.UpdatedAtUtc = utcNow;
        }

        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return ConsumerResult<ConsumerBlockedBusinessDto>.Success(ToBlock(existing));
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
        return ConsumerResult<ConsumerBlockedBusinessDto>.Success(ToBlock(existing));
    }

    public Task<bool> IsOrganizationBlockedAsync(Guid userId, Guid organizationId, CancellationToken cancellationToken) =>
        db.PersonalOrganizationConnectionBlocks.AsNoTracking()
            .AnyAsync(
                x => x.PersonalUserIdentityId == userId && x.OrganizationId == organizationId && x.Status == "Active",
                cancellationToken);

    public async Task<IReadOnlyList<ConsumerConnectionDto>> ListConnectionsAsync(
        Guid userId,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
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

        var rows = await db.PersonalConnectionRequests.AsNoTracking()
            .Where(x => x.RequesterUserIdentityId == userId || x.TargetUserIdentityId == userId)
            .OrderByDescending(x => x.CreatedAtUtc)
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
        var contact = await db.PersonalContacts
            .SingleOrDefaultAsync(x => x.Id == contactId && x.OwnerUserIdentityId == userId && !x.IsDeleted, cancellationToken)
            .ConfigureAwait(false);
        if (contact is null)
        {
            return ConsumerResult<ConsumerConnectionDto>.Failure(ConsumerErrorCodes.NotFound, "Contact was not found.", 404);
        }

        var target = contact.ResolvedUserIdentityId ?? contact.LinkedUserIdentityId;
        if (target is not Guid targetUserId || targetUserId == Guid.Empty)
        {
            return ConsumerResult<ConsumerConnectionDto>.Failure(
                ConsumerErrorCodes.Validation,
                "Contact must resolve to an ExItS identity before requesting connection.",
                400);
        }

        if (contact.ConnectedAtUtc is not null)
        {
            return ConsumerResult<ConsumerConnectionDto>.Failure(ConsumerErrorCodes.Conflict, "Contact is already connected.", 409);
        }

        if (contact.BlockedAtUtc is not null)
        {
            return ConsumerResult<ConsumerConnectionDto>.Failure(ConsumerErrorCodes.Forbidden, "Unblock this person before requesting connection.", 403);
        }

        var reverseBlocked = await db.PersonalContacts.AsNoTracking()
            .AnyAsync(
                x => x.OwnerUserIdentityId == targetUserId
                    && !x.IsDeleted
                    && x.BlockedAtUtc != null
                    && (x.LinkedUserIdentityId == userId || x.ResolvedUserIdentityId == userId),
                cancellationToken)
            .ConfigureAwait(false);
        if (reverseBlocked)
        {
            return ConsumerResult<ConsumerConnectionDto>.Failure(ConsumerErrorCodes.Forbidden, "Connection is blocked.", 403);
        }

        var existingPending = await db.PersonalConnectionRequests
            .AnyAsync(
                x => x.Status == "Pending"
                    && ((x.RequesterUserIdentityId == userId && x.TargetUserIdentityId == targetUserId)
                        || (x.RequesterUserIdentityId == targetUserId && x.TargetUserIdentityId == userId)),
                cancellationToken)
            .ConfigureAwait(false);
        if (existingPending)
        {
            return ConsumerResult<ConsumerConnectionDto>.Failure(
                ConsumerErrorCodes.Conflict,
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
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return ConsumerResult<ConsumerConnectionDto>.Success(ToConnection(request, userId, contact), 201);
    }

    public Task<ConsumerResult<ConsumerConnectionDto>> AcceptConnectionAsync(
        Guid userId,
        Guid requestId,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken) =>
        ResolveConnectionAsync(userId, requestId, utcNow, "Accepted", cancellationToken);

    public Task<ConsumerResult<ConsumerConnectionDto>> DeclineConnectionAsync(
        Guid userId,
        Guid requestId,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken) =>
        ResolveConnectionAsync(userId, requestId, utcNow, "Declined", cancellationToken);

    public Task<ConsumerResult<ConsumerConnectionDto>> RevokeConnectionAsync(
        Guid userId,
        Guid requestId,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken) =>
        ResolveConnectionAsync(userId, requestId, utcNow, "Revoked", cancellationToken);

    public async Task<ConsumerResult<ConsumerContactDto>> UnlinkContactAsync(
        Guid userId,
        Guid contactId,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        var contact = await OwnedContactAsync(userId, contactId, cancellationToken).ConfigureAwait(false);
        if (contact is null)
        {
            return ConsumerResult<ConsumerContactDto>.Failure(ConsumerErrorCodes.NotFound, "Contact was not found.", 404);
        }

        var peerId = contact.LinkedUserIdentityId ?? contact.ResolvedUserIdentityId;
        contact.LinkedUserIdentityId = null;
        contact.ConnectedAtUtc = null;
        contact.UpdatedAtUtc = utcNow;
        if (peerId is Guid peer)
        {
            var peerContact = await db.PersonalContacts
                .FirstOrDefaultAsync(
                    x => x.OwnerUserIdentityId == peer
                        && !x.IsDeleted
                        && (x.LinkedUserIdentityId == userId || x.ResolvedUserIdentityId == userId),
                    cancellationToken)
                .ConfigureAwait(false);
            if (peerContact is not null)
            {
                peerContact.LinkedUserIdentityId = null;
                peerContact.ConnectedAtUtc = null;
                peerContact.UpdatedAtUtc = utcNow;
            }
        }

        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return ConsumerResult<ConsumerContactDto>.Success(ToContact(contact));
    }

    public async Task<IReadOnlyList<ConsumerReminderDto>> ListDueRemindersAsync(
        Guid userId,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        var rows = await db.PersonalReminders.AsNoTracking()
            .Where(x => x.CreatedByUserIdentityId == userId
                && x.Status == "Scheduled"
                && x.NextDeliveryAtUtc != null
                && x.NextDeliveryAtUtc <= utcNow)
            .OrderBy(x => x.NextDeliveryAtUtc)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);
        return rows.Select(ToReminder).ToList();
    }

    public async Task<IReadOnlyList<ConsumerDeliveryAuditDto>> ListDeliveryAuditAsync(
        Guid userId,
        Guid? reminderId,
        CancellationToken cancellationToken)
    {
        var query = db.PersonalNotificationDeliveries.AsNoTracking()
            .Where(x => x.RecipientUserIdentityId == userId);
        if (reminderId is Guid id)
        {
            query = query.Where(x => x.ReminderId == id);
        }

        var rows = await query.OrderByDescending(x => x.AttemptedAtUtc).Take(100).ToListAsync(cancellationToken)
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

    public async Task<ConsumerFeatureActiveDto> GetFeatureActiveAsync(
        Guid userId,
        string featureCode,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        var active = await HasActiveEntitlementAsync(userId, featureCode, utcNow, cancellationToken).ConfigureAwait(false);
        var entitlement = await db.PersonalFeatureEntitlements.AsNoTracking()
            .Where(x => x.PersonalUserId == userId && x.FeatureCode == featureCode && x.Status == "Active")
            .OrderByDescending(x => x.StartsAtUtc)
            .FirstOrDefaultAsync(cancellationToken)
            .ConfigureAwait(false);
        return new ConsumerFeatureActiveDto(featureCode, active, entitlement?.EndsAtUtc);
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

    public Task<bool> HasActiveEntitlementAsync(
        Guid userId,
        string featureCode,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken) =>
        db.PersonalFeatureEntitlements.AsNoTracking()
            .AnyAsync(
                x => x.PersonalUserId == userId
                    && x.FeatureCode == featureCode
                    && x.Status == "Active"
                    && x.StartsAtUtc <= utcNow
                    && (x.EndsAtUtc == null || x.EndsAtUtc > utcNow),
                cancellationToken);

    public async Task<int> DeliverDueWorkAsync(
        string workerId,
        DateTimeOffset utcNow,
        int take,
        CancellationToken cancellationToken)
    {
        await db.PersonalReminders
            .Where(x => x.Status == "Scheduled" && x.DeliveryAttemptCount >= 8)
            .ExecuteUpdateAsync(
                setters => setters
                    .SetProperty(x => x.Status, "DeadLetter")
                    .SetProperty(x => x.LeaseOwner, (string?)null)
                    .SetProperty(x => x.LeaseUntilUtc, (DateTimeOffset?)null)
                    .SetProperty(x => x.UpdatedAtUtc, utcNow),
                cancellationToken)
            .ConfigureAwait(false);

        var delivered = 0;
        delivered += await DeliverDueRemindersAsync(workerId, utcNow, take, cancellationToken).ConfigureAwait(false);
        delivered += await DeliverDueTodosAsync(workerId, utcNow, take, cancellationToken).ConfigureAwait(false);
        return delivered;
    }

    private async Task<int> DeliverDueRemindersAsync(string workerId, DateTimeOffset utcNow, int take, CancellationToken cancellationToken)
    {
        var leaseUntil = utcNow.AddSeconds(60);
        var claimed = await ClaimIdsAsync(
                """
                UPDATE consumer.personal_reminders
                SET lease_owner = @worker,
                    lease_until_utc = @leaseUntil,
                    delivery_attempt_count = delivery_attempt_count + 1,
                    updated_at_utc = @utcNow
                WHERE id IN (
                    SELECT id FROM consumer.personal_reminders
                    WHERE status = 'Scheduled'
                      AND next_delivery_at_utc IS NOT NULL
                      AND next_delivery_at_utc <= @utcNow
                      AND delivery_attempt_count < 8
                      AND (lease_until_utc IS NULL OR lease_until_utc < @utcNow)
                    ORDER BY next_delivery_at_utc
                    FOR UPDATE SKIP LOCKED
                    LIMIT @take
                )
                RETURNING id
                """,
                workerId,
                leaseUntil,
                utcNow,
                take,
                cancellationToken)
            .ConfigureAwait(false);

        var delivered = 0;
        foreach (var id in claimed)
        {
            var reminder = await db.PersonalReminders.SingleAsync(x => x.Id == id, cancellationToken).ConfigureAwait(false);
            if (reminder.DeliveryAttemptCount > 8)
            {
                reminder.Status = "DeadLetter";
                reminder.LeaseOwner = null;
                reminder.LeaseUntilUtc = null;
                continue;
            }

            if (!await db.PersonalUserProfiles.AnyAsync(x => x.UserIdentityId == reminder.CreatedByUserIdentityId, cancellationToken)
                    .ConfigureAwait(false))
            {
                reminder.LeaseOwner = null;
                reminder.LeaseUntilUtc = null;
                reminder.UpdatedAtUtc = utcNow;
                continue;
            }

            var deliveryKey = $"reminder:{reminder.Id}:{reminder.NextDeliveryAtUtc:O}";
            if (await db.PersonalNotificationDeliveries.AnyAsync(x => x.DeliveryKey == deliveryKey, cancellationToken).ConfigureAwait(false))
            {
                reminder.LeaseOwner = null;
                reminder.LeaseUntilUtc = null;
                continue;
            }

            var notification = new PersonalInAppNotificationRecord
            {
                Id = Guid.NewGuid(),
                RecipientUserIdentityId = reminder.CreatedByUserIdentityId,
                Title = "Utang reminder",
                Preview = string.IsNullOrWhiteSpace(reminder.Message) ? "A Personal Utang reminder is due." : reminder.Message!,
                RelatedType = "PersonalReminder",
                RelatedId = reminder.Id.ToString(),
                CreatedAtUtc = utcNow
            };
            db.PersonalInAppNotifications.Add(notification);
            db.PersonalNotificationDeliveries.Add(new PersonalNotificationDeliveryRecord
            {
                Id = Guid.NewGuid(),
                ReminderId = reminder.Id,
                NotificationId = notification.Id,
                RecipientUserIdentityId = reminder.CreatedByUserIdentityId,
                Channel = "InApp",
                Status = "Delivered",
                PreviewText = notification.Preview,
                AttemptedAtUtc = utcNow,
                DeliveredAtUtc = utcNow,
                DeliveryKey = deliveryKey
            });
            reminder.Status = reminder.ScheduleType.Equals("OneTime", StringComparison.OrdinalIgnoreCase) ? "Delivered" : "Scheduled";
            reminder.DeliveredAtUtc = utcNow;
            reminder.NextDeliveryAtUtc = reminder.Status == "Scheduled" ? utcNow.AddDays(1) : null;
            reminder.LeaseOwner = null;
            reminder.LeaseUntilUtc = null;
            reminder.UpdatedAtUtc = utcNow;
            delivered++;
        }

        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return delivered;
    }

    private async Task<int> DeliverDueTodosAsync(string workerId, DateTimeOffset utcNow, int take, CancellationToken cancellationToken)
    {
        var leaseUntil = utcNow.AddSeconds(60);
        var claimed = await ClaimIdsAsync(
                """
                UPDATE consumer.personal_todos
                SET lease_owner = @worker,
                    lease_until_utc = @leaseUntil,
                    reminder_delivery_attempt_count = reminder_delivery_attempt_count + 1,
                    updated_at_utc = @utcNow
                WHERE id IN (
                    SELECT id FROM consumer.personal_todos
                    WHERE status = 'Open'
                      AND reminder_at_utc IS NOT NULL
                      AND reminder_at_utc <= @utcNow
                      AND reminder_notified_at_utc IS NULL
                      AND reminder_delivery_attempt_count < 8
                      AND (lease_until_utc IS NULL OR lease_until_utc < @utcNow)
                    ORDER BY reminder_at_utc
                    FOR UPDATE SKIP LOCKED
                    LIMIT @take
                )
                RETURNING id
                """,
                workerId,
                leaseUntil,
                utcNow,
                take,
                cancellationToken)
            .ConfigureAwait(false);

        var delivered = 0;
        foreach (var id in claimed)
        {
            var todo = await db.PersonalTodos.SingleAsync(x => x.Id == id, cancellationToken).ConfigureAwait(false);
            if (!await db.PersonalUserProfiles.AnyAsync(x => x.UserIdentityId == todo.OwnerUserIdentityId, cancellationToken)
                    .ConfigureAwait(false))
            {
                todo.LeaseOwner = null;
                todo.LeaseUntilUtc = null;
                todo.UpdatedAtUtc = utcNow;
                continue;
            }

            var deliveryKey = $"todo:{todo.Id}:{todo.ReminderAtUtc:O}";
            if (await db.PersonalNotificationDeliveries.AnyAsync(x => x.DeliveryKey == deliveryKey, cancellationToken).ConfigureAwait(false))
            {
                todo.ReminderNotifiedAtUtc = utcNow;
                todo.LeaseOwner = null;
                todo.LeaseUntilUtc = null;
                continue;
            }

            var notification = new PersonalInAppNotificationRecord
            {
                Id = Guid.NewGuid(),
                RecipientUserIdentityId = todo.OwnerUserIdentityId,
                Title = "To-do reminder",
                Preview = todo.Title,
                RelatedType = "PersonalTodo",
                RelatedId = todo.Id.ToString(),
                CreatedAtUtc = utcNow
            };
            db.PersonalInAppNotifications.Add(notification);
            db.PersonalNotificationDeliveries.Add(new PersonalNotificationDeliveryRecord
            {
                Id = Guid.NewGuid(),
                NotificationId = notification.Id,
                RecipientUserIdentityId = todo.OwnerUserIdentityId,
                Channel = "InApp",
                Status = "Delivered",
                PreviewText = todo.Title,
                AttemptedAtUtc = utcNow,
                DeliveredAtUtc = utcNow,
                DeliveryKey = deliveryKey
            });
            todo.ReminderNotifiedAtUtc = utcNow;
            todo.LeaseOwner = null;
            todo.LeaseUntilUtc = null;
            todo.UpdatedAtUtc = utcNow;
            delivered++;
        }

        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return delivered;
    }

    private async Task<ConsumerResult<ConsumerConnectionDto>> ResolveConnectionAsync(
        Guid userId,
        Guid requestId,
        DateTimeOffset utcNow,
        string status,
        CancellationToken cancellationToken)
    {
        var request = await db.PersonalConnectionRequests
            .SingleOrDefaultAsync(x => x.Id == requestId, cancellationToken)
            .ConfigureAwait(false);
        if (request is null
            || (request.RequesterUserIdentityId != userId && request.TargetUserIdentityId != userId))
        {
            return ConsumerResult<ConsumerConnectionDto>.Failure(ConsumerErrorCodes.NotFound, "Connection request was not found.", 404);
        }

        if (status is "Accepted" or "Declined" && request.TargetUserIdentityId != userId)
        {
            return ConsumerResult<ConsumerConnectionDto>.Failure(ConsumerErrorCodes.Forbidden, "Only the recipient can accept or decline.", 403);
        }

        if (status == "Revoked" && request.RequesterUserIdentityId != userId)
        {
            return ConsumerResult<ConsumerConnectionDto>.Failure(ConsumerErrorCodes.Forbidden, "Only the requester can revoke.", 403);
        }

        if (request.Status != "Pending")
        {
            return ConsumerResult<ConsumerConnectionDto>.Failure(ConsumerErrorCodes.Conflict, "Connection request is not pending.", 409);
        }

        request.Status = status;
        request.UpdatedAtUtc = utcNow;
        request.RespondedByUserIdentityId = userId;
        if (status == "Accepted")
        {
            request.AcceptedAtUtc = utcNow;
            var requesterContact = await db.PersonalContacts
                .SingleOrDefaultAsync(x => x.Id == request.RequesterContactId, cancellationToken)
                .ConfigureAwait(false);
            if (requesterContact is not null)
            {
                requesterContact.LinkedUserIdentityId = request.TargetUserIdentityId;
                requesterContact.ResolvedUserIdentityId = request.TargetUserIdentityId;
                requesterContact.ConnectedAtUtc = utcNow;
                requesterContact.UpdatedAtUtc = utcNow;
            }
        }
        else if (status == "Declined")
        {
            request.DeclinedAtUtc = utcNow;
        }
        else
        {
            request.RevokedAtUtc = utcNow;
        }

        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        var contact = await db.PersonalContacts.AsNoTracking()
            .SingleOrDefaultAsync(x => x.Id == request.RequesterContactId, cancellationToken)
            .ConfigureAwait(false);
        return ConsumerResult<ConsumerConnectionDto>.Success(ToConnection(request, userId, contact));
    }

    private async Task<List<Guid>> ClaimIdsAsync(
        string sql,
        string workerId,
        DateTimeOffset leaseUntil,
        DateTimeOffset utcNow,
        int take,
        CancellationToken cancellationToken)
    {
        var connection = db.Database.GetDbConnection();
        if (connection.State != ConnectionState.Open)
        {
            await db.Database.OpenConnectionAsync(cancellationToken).ConfigureAwait(false);
        }

        await using var command = connection.CreateCommand();
        command.CommandText = sql;
        command.Parameters.Add(new NpgsqlParameter("worker", workerId));
        command.Parameters.Add(new NpgsqlParameter("leaseUntil", leaseUntil));
        command.Parameters.Add(new NpgsqlParameter("utcNow", utcNow));
        command.Parameters.Add(new NpgsqlParameter("take", take));
        var ids = new List<Guid>();
        await using var reader = await command.ExecuteReaderAsync(cancellationToken).ConfigureAwait(false);
        while (await reader.ReadAsync(cancellationToken).ConfigureAwait(false))
        {
            ids.Add(reader.GetGuid(0));
        }

        return ids;
    }

    private async Task<ConsumerResult<ConsumerUtangEntryDto>> ResolveEntryAsync(
        Guid userId,
        Guid relationshipId,
        Guid entryId,
        int? expectedVersion,
        DateTimeOffset utcNow,
        string status,
        string? reason,
        CancellationToken cancellationToken)
    {
        var relationship = await db.PersonalDebtRelationships
            .SingleOrDefaultAsync(x => x.Id == relationshipId, cancellationToken)
            .ConfigureAwait(false);
        var entry = await db.PersonalUtangEntries
            .SingleOrDefaultAsync(x => x.Id == entryId && x.RelationshipId == relationshipId, cancellationToken)
            .ConfigureAwait(false);
        if (relationship is null || entry is null || !CanSee(relationship, userId))
        {
            return ConsumerResult<ConsumerUtangEntryDto>.Failure(ConsumerErrorCodes.NotFound, "Utang entry was not found.", 404);
        }

        if (expectedVersion is int expected && expected != relationship.AggregateVersion)
        {
            return ConsumerResult<ConsumerUtangEntryDto>.Failure(ConsumerErrorCodes.Conflict, "Relationship was updated by another request.", 409);
        }

        if (entry.Status == status)
        {
            return ConsumerResult<ConsumerUtangEntryDto>.Success(ToEntry(entry));
        }

        if (entry.Status != "Pending")
        {
            return ConsumerResult<ConsumerUtangEntryDto>.Failure(ConsumerErrorCodes.Conflict, "Only pending entries can be resolved.", 409);
        }

        if (status == "Confirmed" && relationship.LedgerOwnerUserIdentityId == userId)
        {
            return ConsumerResult<ConsumerUtangEntryDto>.Failure(ConsumerErrorCodes.Forbidden, "The ledger owner cannot confirm their own pending entry.", 403);
        }

        entry.Status = status;
        entry.ResolvedByUserIdentityId = userId;
        entry.ResolvedAtUtc = utcNow;
        entry.DisputeReason = reason;
        if (status == "Confirmed")
        {
            relationship.CurrentBalance += entry.SignedDelta;
            entry.BalanceAfter = relationship.CurrentBalance;
        }

        relationship.UpdatedAtUtc = utcNow;
        relationship.AggregateVersion += 1;
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return ConsumerResult<ConsumerUtangEntryDto>.Success(ToEntry(entry));
    }

    private async Task<ConsumerResult<ConsumerTodoDto>> MutateTodoAsync(
        Guid ownerId,
        Guid todoId,
        int? expectedVersion,
        DateTimeOffset utcNow,
        string status,
        CancellationToken cancellationToken)
    {
        var record = await OwnedTodoAsync(ownerId, todoId, cancellationToken).ConfigureAwait(false);
        if (record is null)
        {
            return ConsumerResult<ConsumerTodoDto>.Failure(ConsumerErrorCodes.NotFound, "Personal to-do was not found.", 404);
        }

        if (expectedVersion is int expected && expected != record.Version)
        {
            return ConsumerResult<ConsumerTodoDto>.Failure(ConsumerErrorCodes.Conflict, "Personal to-do was updated by another request.", 409);
        }

        record.Status = status;
        record.CompletedAtUtc = status == "Completed" ? utcNow : null;
        record.UpdatedAtUtc = utcNow;
        record.Version += 1;
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return ConsumerResult<ConsumerTodoDto>.Success(ToTodo(record));
    }

    private IQueryable<PersonalDebtRelationshipRecord> VisibleRelationships(Guid userId) =>
        db.PersonalDebtRelationships.Where(x =>
            x.LedgerOwnerUserIdentityId == userId
            || x.CreditorUserIdentityId == userId
            || x.DebtorUserIdentityId == userId);

    private Task<PersonalContactRecord?> OwnedContactAsync(Guid ownerId, Guid contactId, CancellationToken cancellationToken) =>
        db.PersonalContacts.SingleOrDefaultAsync(x => x.Id == contactId && x.OwnerUserIdentityId == ownerId, cancellationToken);

    private Task<PersonalTodoRecord?> OwnedTodoAsync(Guid ownerId, Guid todoId, CancellationToken cancellationToken) =>
        db.PersonalTodos.SingleOrDefaultAsync(x => x.Id == todoId && x.OwnerUserIdentityId == ownerId, cancellationToken);

    private async Task ClearPrimaryAsync(Guid userId, CancellationToken cancellationToken)
    {
        var primaries = await db.PersonalAddresses.Where(x => x.UserIdentityId == userId && x.IsPrimary)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);
        foreach (var address in primaries)
        {
            address.IsPrimary = false;
        }
    }

    private static bool CanSee(PersonalDebtRelationshipRecord relationship, Guid userId) =>
        relationship.LedgerOwnerUserIdentityId == userId
        || relationship.CreditorUserIdentityId == userId
        || relationship.DebtorUserIdentityId == userId;

    private static bool MatchesPerspective(ConsumerRelationshipDto dto, string perspective) =>
        perspective.Equals("lent", StringComparison.OrdinalIgnoreCase) ? dto.Perspective == "lent"
        : perspective.Equals("borrowed", StringComparison.OrdinalIgnoreCase) ? dto.Perspective == "borrowed"
        : true;

    private static bool TrySignedDelta(
        RecordConsumerUtangEntryRequest request,
        out decimal signedDelta,
        out (string Code, string Message)? error)
    {
        signedDelta = 0m;
        error = null;
        if (request.Amount <= 0m && request.EntryType != "Adjustment")
        {
            error = (ConsumerErrorCodes.Validation, "Amount must be greater than zero.");
            return false;
        }

        if ((request.EntryType is "Loan" or "Adjustment") && string.IsNullOrWhiteSpace(request.Notes))
        {
            error = (ConsumerErrorCodes.NotesRequired, "A purpose / note is required for this Utang entry.");
            return false;
        }

        signedDelta = request.EntryType switch
        {
            "Loan" => request.Amount,
            "Payment" => -request.Amount,
            "Adjustment" => request.AdjustmentDelta ?? request.Amount,
            _ => 0m
        };
        if (request.EntryType is not ("Loan" or "Payment" or "Adjustment"))
        {
            error = (ConsumerErrorCodes.Validation, "Entry type must be Loan, Payment, or Adjustment.");
            return false;
        }

        return true;
    }

    private static PersonalUtangEntryRecord CreateEntry(
        Guid? entryId,
        PersonalDebtRelationshipRecord relationship,
        string entryType,
        decimal amount,
        decimal signedDelta,
        Guid userId,
        DateTimeOffset utcNow,
        string status,
        string? notes,
        DateTimeOffset? dueDateUtc,
        DateOnly? transactionDate,
        string intent,
        decimal? settlementSnapshot) =>
        new()
        {
            Id = entryId is Guid id && id != Guid.Empty ? id : Guid.NewGuid(),
            RelationshipId = relationship.Id,
            EntryType = entryType,
            Amount = amount,
            SignedDelta = signedDelta,
            BalanceAfter = relationship.CurrentBalance,
            Notes = TrimOrNull(notes),
            DueDateUtc = dueDateUtc,
            TransactionDate = transactionDate,
            CreatedByUserIdentityId = userId,
            CreatedAtUtc = utcNow,
            Status = status,
            Intent = intent,
            SettlementBalanceSnapshot = settlementSnapshot,
            ConfirmationSource = "None"
        };

    private static ConsumerProfileDto ToProfile(
        PersonalUserProfileRecord profile,
        Guid accountProfileId,
        string? username,
        string? displayName,
        string? email,
        IReadOnlyList<PersonalAddressRecord> addresses) =>
        new(
            profile.UserIdentityId,
            accountProfileId,
            username,
            displayName,
            email,
            "Personal",
            "Active",
            profile.MiddleName,
            profile.DateOfBirth?.ToString("yyyy-MM-dd"),
            profile.Gender,
            profile.Nationality,
            profile.ProfilePhotoUrl,
            profile.AlternativeMobile,
            profile.ShowProfilePhoto,
            profile.ShowDisplayName,
            profile.ShowCity,
            profile.ShowMobile,
            profile.ShowEmail,
            addresses.Select(ToAddress).ToList());

    private static ConsumerAddressDto ToAddress(PersonalAddressRecord record) =>
        new(record.Id, record.AddressType, record.Country, record.AddressLine1, record.AddressLine2, record.Barangay, record.CityMunicipality, record.ProvinceState, record.PostalCode, record.IsPrimary);

    private static ConsumerAccountSettingsDto ToSettings(PersonalAccountSettingsRecord settings) =>
        new(settings.UserIdentityId, settings.EmailNotificationsEnabled, settings.PushNotificationsEnabled, settings.InAppNotificationsEnabled, settings.ReminderNotificationsEnabled, settings.Version);

    private static ConsumerContactDto ToContact(PersonalContactRecord record) =>
        new(record.Id, record.DisplayName, record.Phone, record.Email, record.LinkedUserIdentityId, record.ResolvedUserIdentityId, record.ResolvedPublicUserId, record.ConnectedAtUtc, record.BlockedAtUtc, record.Status, record.CreatedAtUtc, record.IsDeleted, record.DeletedAtUtc);

    private static ConsumerRelationshipDto ToRelationship(PersonalDebtRelationshipRecord row, Guid userId)
    {
        var owner = row.LedgerOwnerUserIdentityId == userId;
        var lent = row.CreditorUserIdentityId == userId || (owner && row.DebtorContactId is not null);
        return new ConsumerRelationshipDto(
            row.Id,
            lent ? "lent" : "borrowed",
            row.CreditorUserIdentityId,
            row.CreditorContactId,
            row.DebtorUserIdentityId,
            row.DebtorContactId,
            row.CurrencyCode,
            row.CurrentBalance,
            row.DueDateUtc,
            row.Status,
            row.AggregateVersion,
            row.UpdatedAtUtc,
            row.CreditorUserIdentityId is not null && row.DebtorUserIdentityId is not null,
            row.CreditorUserIdentityId is null || row.DebtorUserIdentityId is null,
            row.LedgerOwnerUserIdentityId,
            owner,
            row.TransactionDate);
    }

    private static ConsumerUtangEntryDto ToEntry(PersonalUtangEntryRecord row) =>
        new(row.Id, row.RelationshipId, row.EntryType, row.Amount, row.SignedDelta, row.BalanceAfter, row.Notes, row.DueDateUtc, row.CreatedByUserIdentityId, row.CreatedAtUtc, row.Status, row.Intent, row.TransactionDate);

    private static ConsumerTodoDto ToTodo(PersonalTodoRecord row) =>
        new(row.Id, row.OwnerUserIdentityId, row.Title, row.Notes, row.DueAtUtc, row.ReminderAtUtc, row.ReminderNotifiedAtUtc, row.Priority, row.Status, row.RelatedEntityType, row.RelatedEntityId, row.CreatedAtUtc, row.UpdatedAtUtc, row.CompletedAtUtc, row.Version);

    private static ConsumerReminderDto ToReminder(PersonalReminderRecord row) =>
        new(row.Id, row.DebtRelationshipId, row.CreatedByUserIdentityId, row.Audience, row.ScheduleType, row.Message, row.ScheduledForUtc, row.NextDeliveryAtUtc, row.Status, row.CreatedAtUtc, row.DeliveredAtUtc, row.DeliveryAttemptCount);

    private static ConsumerNotificationDto ToNotification(PersonalInAppNotificationRecord row) =>
        new(row.Id, row.RecipientUserIdentityId, row.Title, row.Preview, row.RelatedType, row.RelatedId, row.IsRead, row.CreatedAtUtc, row.ReadAtUtc);

    private static ConsumerBlockedBusinessDto ToBlock(PersonalOrganizationConnectionBlockRecord row) =>
        new(row.Id, row.OrganizationId, row.Status, row.BlockedAtUtc, row.UnblockedAtUtc);

    private static ConsumerConnectionDto ToConnection(
        PersonalConnectionRequestRecord row,
        Guid viewerId,
        PersonalContactRecord? contact) =>
        new(
            row.Id,
            row.RequesterUserIdentityId,
            row.TargetUserIdentityId,
            row.RequesterContactId,
            contact?.DisplayName ?? "Someone",
            contact?.ResolvedPublicUserId,
            null,
            row.Status,
            row.CreatedAtUtc,
            row.UpdatedAtUtc,
            row.ExpiresAtUtc,
            row.AcceptedAtUtc,
            row.DeclinedAtUtc,
            row.RevokedAtUtc,
            row.RequesterUserIdentityId == viewerId ? "Outgoing" : "Incoming");

    private static string? TrimOrNull(string? value) => string.IsNullOrWhiteSpace(value) ? null : value.Trim();

    private static DateOnly? ParseDate(string? value) =>
        DateOnly.TryParse(value, out var parsed) ? parsed : null;
}
