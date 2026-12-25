using System.Globalization;
using ExItS.Consumer.Application.Identity;

namespace ExItS.Consumer.Application;

public sealed class ConsumerRuntimeService(IConsumerStore store)
{
    public Task EnsureReadyAsync(ConsumerCallerContext caller, DateTimeOffset utcNow, CancellationToken cancellationToken) =>
        store.EnsureProfileAsync(caller.UserId, utcNow, cancellationToken);

    public Task<ConsumerDashboardDto> GetDashboardAsync(ConsumerCallerContext caller, CancellationToken cancellationToken, bool ordersAvailable = false) =>
        store.GetDashboardAsync(caller.UserId, caller.AccountProfileId, cancellationToken, ordersAvailable);

    public Task<ConsumerProfileDto> GetProfileAsync(ConsumerCallerContext caller, CancellationToken cancellationToken) =>
        store.GetProfileAsync(
            caller.UserId,
            caller.AccountProfileId,
            caller.Username,
            caller.DisplayName,
            caller.Email,
            cancellationToken,
            caller.PublicUserId,
            caller.QrPayload,
            caller.Phone,
            caller.FirstName,
            caller.LastName);

    public Task<ConsumerResult<ConsumerProfileDto>> UpdateProfileAsync(
        ConsumerCallerContext caller,
        UpdateConsumerProfileRequest request,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken) =>
        store.UpdateProfileAsync(
            caller.UserId,
            caller.AccountProfileId,
            request,
            utcNow,
            caller.Username,
            caller.DisplayName,
            caller.Email,
            cancellationToken,
            caller.PublicUserId,
            caller.QrPayload,
            caller.Phone,
            caller.FirstName,
            caller.LastName);

    /// <summary>
    /// Coordinates Personal profile updates across <c>ExItS_Platform</c> (identity fields) and
    /// <c>ExItS_Consumer</c> (Consumer profile &amp; primary address fields).
    /// Pre-validates Consumer constraints before mutating Platform, attempts compensating Platform
    /// rollback if Consumer persistence fails, never returns false 200 OK on partial failure or
    /// upstream outage, and converges cleanly on idempotent retries.
    /// </summary>
    public async Task<ConsumerResult<ConsumerProfileDto>> UpdateProfileAuthoritativeAsync(
        ConsumerCallerContext caller,
        UpdateConsumerProfileRequest request,
        PlatformCallerCredentials credentials,
        IPlatformIdentityClient identityClient,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        var precheck = ValidateConsumerProfileInputs(request);
        if (!precheck.IsSuccess)
        {
            return precheck;
        }

        var priorPlatformSnapshot = new UpdatePlatformPersonalIdentityRequest(
            DisplayName: caller.DisplayName,
            FirstName: caller.FirstName ?? string.Empty,
            LastName: caller.LastName ?? string.Empty,
            Phone: caller.Phone ?? string.Empty);

        ConsumerResult<PlatformPersonalIdentitySnapshot> identityUpdate;
        try
        {
            identityUpdate = await identityClient.UpdatePersonalIdentityAsync(
                    new UpdatePlatformPersonalIdentityRequest(
                        request.DisplayName,
                        request.FirstName,
                        request.LastName,
                        request.Phone),
                    credentials,
                    cancellationToken)
                .ConfigureAwait(false);
        }
        catch (OperationCanceledException) when (cancellationToken.IsCancellationRequested)
        {
            throw;
        }
        catch (Exception)
        {
            return ConsumerResult<ConsumerProfileDto>.Failure(
                ConsumerErrorCodes.IdentityUnavailable,
                "Platform identity service is unavailable.",
                503);
        }

        if (!identityUpdate.IsSuccess || identityUpdate.Value is null)
        {
            return ConsumerResult<ConsumerProfileDto>.Failure(
                identityUpdate.ErrorCode ?? ConsumerErrorCodes.IdentityUnavailable,
                identityUpdate.ErrorMessage ?? "Failed to persist Personal identity fields.",
                identityUpdate.StatusCode is >= 400 and <= 599 ? identityUpdate.StatusCode : 503);
        }

        var persistedIdentity = identityUpdate.Value;
        try
        {
            var consumerUpdate = await store.UpdateProfileAsync(
                    caller.UserId,
                    persistedIdentity.AccountProfileId != Guid.Empty ? persistedIdentity.AccountProfileId : caller.AccountProfileId,
                    request,
                    utcNow,
                    !string.IsNullOrWhiteSpace(persistedIdentity.Username) ? persistedIdentity.Username : caller.Username,
                    persistedIdentity.DisplayName,
                    !string.IsNullOrWhiteSpace(persistedIdentity.Email) ? persistedIdentity.Email : caller.Email,
                    cancellationToken,
                    persistedIdentity.PublicUserId ?? caller.PublicUserId,
                    persistedIdentity.QrPayload ?? caller.QrPayload,
                    persistedIdentity.Phone,
                    persistedIdentity.FirstName,
                    persistedIdentity.LastName)
                .ConfigureAwait(false);

            if (!consumerUpdate.IsSuccess)
            {
                await TryCompensatePlatformIdentityAsync(identityClient, priorPlatformSnapshot, credentials)
                    .ConfigureAwait(false);
                return consumerUpdate;
            }

            return consumerUpdate;
        }
        catch (OperationCanceledException) when (cancellationToken.IsCancellationRequested)
        {
            throw;
        }
        catch (Exception)
        {
            await TryCompensatePlatformIdentityAsync(identityClient, priorPlatformSnapshot, credentials)
                .ConfigureAwait(false);
            return ConsumerResult<ConsumerProfileDto>.Failure(
                ConsumerErrorCodes.PersistenceUnavailable,
                "Consumer profile persistence is temporarily unavailable; please retry.",
                503);
        }
    }

    private static async Task TryCompensatePlatformIdentityAsync(
        IPlatformIdentityClient identityClient,
        UpdatePlatformPersonalIdentityRequest priorSnapshot,
        PlatformCallerCredentials credentials)
    {
        if (string.IsNullOrWhiteSpace(priorSnapshot.DisplayName))
        {
            return;
        }

        try
        {
            using var cts = new CancellationTokenSource(TimeSpan.FromSeconds(5));
            await identityClient
                .UpdatePersonalIdentityAsync(priorSnapshot, credentials, cts.Token)
                .ConfigureAwait(false);
        }
        catch
        {
            // Best-effort compensation: never mask the Consumer persistence failure;
            // caller receives a non-200 failure and idempotent retry converges both databases.
        }
    }

    private static ConsumerResult<ConsumerProfileDto> ValidateConsumerProfileInputs(UpdateConsumerProfileRequest request)
    {
        if (request.DisplayName is not null && string.IsNullOrWhiteSpace(request.DisplayName))
        {
            return ConsumerResult<ConsumerProfileDto>.Failure(
                ConsumerErrorCodes.Validation,
                "Display name cannot be blank.",
                400);
        }

        if (!request.ClearDateOfBirth
            && !string.IsNullOrWhiteSpace(request.DateOfBirth)
            && !DateOnly.TryParse(
                request.DateOfBirth,
                CultureInfo.InvariantCulture,
                DateTimeStyles.None,
                out _))
        {
            return ConsumerResult<ConsumerProfileDto>.Failure(
                ConsumerErrorCodes.Validation,
                "Date of birth must be formatted as YYYY-MM-DD.",
                400);
        }

        if (ExceedsTrimmedMaxLength(request.MiddleName, 100, "Middle name", out var lengthError)
            || ExceedsTrimmedMaxLength(request.Gender, 32, "Gender", out lengthError)
            || ExceedsTrimmedMaxLength(request.Nationality, 100, "Nationality", out lengthError)
            || ExceedsTrimmedMaxLength(request.AlternativeMobile, 32, "Alternative mobile", out lengthError)
            || ExceedsTrimmedMaxLength(request.ProfilePhotoUrl, 2048, "Profile photo URL", out lengthError)
            || ExceedsTrimmedMaxLength(request.Country, 100, "Country", out lengthError)
            || ExceedsTrimmedMaxLength(request.AddressLine1, 200, "Address line 1", out lengthError)
            || ExceedsTrimmedMaxLength(request.AddressLine2, 200, "Address line 2", out lengthError)
            || ExceedsTrimmedMaxLength(request.Barangay, 100, "Barangay", out lengthError)
            || ExceedsTrimmedMaxLength(request.CityMunicipality, 100, "City or municipality", out lengthError)
            || ExceedsTrimmedMaxLength(request.ProvinceState ?? request.Province, 100, "Province or state", out lengthError)
            || ExceedsTrimmedMaxLength(request.PostalCode, 16, "Postal code", out lengthError))
        {
            return ConsumerResult<ConsumerProfileDto>.Failure(
                ConsumerErrorCodes.Validation,
                lengthError!,
                400);
        }

        static bool IsValidVisibility(string? value) =>
            value is null
            || string.Equals(value.Trim(), "Private", StringComparison.OrdinalIgnoreCase)
            || string.Equals(value.Trim(), "Connections", StringComparison.OrdinalIgnoreCase)
            || string.Equals(value.Trim(), "Public", StringComparison.OrdinalIgnoreCase);

        if (!IsValidVisibility(request.ShowProfilePhoto)
            || !IsValidVisibility(request.ShowDisplayName)
            || !IsValidVisibility(request.ShowCity)
            || !IsValidVisibility(request.ShowMobile)
            || !IsValidVisibility(request.ShowEmail))
        {
            return ConsumerResult<ConsumerProfileDto>.Failure(
                ConsumerErrorCodes.Validation,
                "Visibility setting must be Private, Connections, or Public.",
                400);
        }

        return ConsumerResult<ConsumerProfileDto>.Success(null!);
    }

    private static bool ExceedsTrimmedMaxLength(string? value, int maxLength, string fieldLabel, out string? error)
    {
        if (value is not null && value.Trim().Length > maxLength)
        {
            error = $"{fieldLabel} must be {maxLength} characters or fewer.";
            return true;
        }

        error = null;
        return false;
    }

    public Task<ConsumerResult<ConsumerProfileDto>> AddAddressAsync(
        ConsumerCallerContext caller,
        UpsertConsumerAddressRequest request,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken) =>
        store.AddAddressAsync(caller, request, utcNow, cancellationToken);

    public Task<ConsumerAccountSettingsDto> GetSettingsAsync(ConsumerCallerContext caller, DateTimeOffset utcNow, CancellationToken cancellationToken) =>
        store.GetSettingsAsync(caller.UserId, utcNow, cancellationToken);

    public Task<ConsumerResult<ConsumerAccountSettingsDto>> UpdateSettingsAsync(ConsumerCallerContext caller, UpdateConsumerAccountSettingsRequest request, DateTimeOffset utcNow, CancellationToken cancellationToken) =>
        store.UpdateSettingsAsync(caller.UserId, request, utcNow, cancellationToken);

    public Task<IReadOnlyList<ConsumerContactDto>> ListContactsAsync(ConsumerCallerContext caller, bool deleted, CancellationToken cancellationToken, int? page = null, int? pageSize = null) =>
        store.ListContactsAsync(caller.UserId, deleted, cancellationToken, page, pageSize);

    public Task<ConsumerResult<ConsumerContactDto>> CreateContactAsync(
        ConsumerCallerContext caller,
        CreateConsumerContactRequest request,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken,
        ConsumerResolvedPublicUser? resolvedTarget = null) =>
        store.CreateContactAsync(caller.UserId, request, utcNow, cancellationToken, resolvedTarget);

    public Task<IReadOnlyList<ConsumerRelationshipDto>> ListRelationshipsAsync(ConsumerCallerContext caller, string perspective, CancellationToken cancellationToken, int? page = null, int? pageSize = null) =>
        store.ListRelationshipsAsync(caller.UserId, perspective, cancellationToken, page, pageSize);

    public Task<ConsumerResult<ConsumerRelationshipDto>> CreateRelationshipAsync(ConsumerCallerContext caller, CreateConsumerRelationshipRequest request, DateTimeOffset utcNow, CancellationToken cancellationToken) =>
        store.CreateRelationshipAsync(caller.UserId, request, utcNow, cancellationToken);

    public Task<ConsumerResult<ConsumerUtangEntryDto>> RecordEntryAsync(ConsumerCallerContext caller, Guid relationshipId, RecordConsumerUtangEntryRequest request, DateTimeOffset utcNow, CancellationToken cancellationToken) =>
        store.RecordEntryAsync(caller.UserId, relationshipId, request, utcNow, cancellationToken);

    public Task<ConsumerDashboardDto> ComposeDashboardAsync(ConsumerCallerContext caller, CancellationToken cancellationToken) =>
        store.GetDashboardAsync(caller.UserId, caller.AccountProfileId, cancellationToken);

    public ConsumerLifecycleDto GetLifecycle(ConsumerCallerContext caller) =>
        new(
            caller.UserId,
            "Platform",
            "retain-until-explicit-erasure",
            CascadeDelete: false,
            MutationAllowed: ConsumerCallerGuard.IsPersonalWriter(caller.Snapshot),
            Status: caller.Snapshot.IsDisabled ? "Disabled" : "Active");
}

public static class ConsumerCallerGuard
{
    public static ConsumerResult<ConsumerCallerContext> Authorize(PlatformCallerSession? session)
    {
        if (session is null || !session.Active || session.UserId == Guid.Empty)
        {
            return ConsumerResult<ConsumerCallerContext>.Failure(
                ConsumerErrorCodes.SessionInvalid,
                "Authentication is required.",
                401);
        }

        if (session.SessionApplication is not ("consumer" or "legacy"))
        {
            return ConsumerResult<ConsumerCallerContext>.Failure(
                ConsumerErrorCodes.SessionInvalid,
                "Session is not valid for the Consumer application.",
                401);
        }

        var snapshot = new ConsumerIdentitySnapshot(
            session.UserId,
            session.AccountClass,
            session.HomeOrganizationId,
            IsDisabled: !session.Active);

        if (!IsPersonalWriter(snapshot))
        {
            return ConsumerResult<ConsumerCallerContext>.Failure(
                ConsumerErrorCodes.AccountScopeDenied,
                "This action requires a Personal session.",
                403);
        }

        if (session.AccountProfileId is not Guid profileId || profileId == Guid.Empty)
        {
            return ConsumerResult<ConsumerCallerContext>.Failure(
                ConsumerErrorCodes.SessionInvalid,
                "Personal account profile is required.",
                401);
        }

        return ConsumerResult<ConsumerCallerContext>.Success(new ConsumerCallerContext
        {
            UserId = session.UserId,
            AccountProfileId = profileId,
            AccountClass = session.AccountClass,
            Snapshot = snapshot,
            DisplayName = session.DisplayName,
            Email = session.Email,
            Username = session.Username,
            PublicUserId = session.PublicUserId,
            QrPayload = session.QrPayload,
            Phone = session.Phone,
            FirstName = session.FirstName,
            LastName = session.LastName
        });
    }

    public static bool IsPersonalWriter(ConsumerIdentitySnapshot snapshot) =>
        snapshot.IdentityId != Guid.Empty
        && string.Equals(snapshot.AccountClass, "Personal", StringComparison.Ordinal)
        && snapshot.HomeOrganizationId is null
        && !snapshot.IsDisabled;
}
