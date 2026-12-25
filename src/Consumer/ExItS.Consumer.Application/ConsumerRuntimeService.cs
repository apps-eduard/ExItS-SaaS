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

        var identityUpdate = await identityClient.UpdatePersonalIdentityAsync(
                new UpdatePlatformPersonalIdentityRequest(
                    request.DisplayName ?? caller.DisplayName,
                    request.FirstName,
                    request.LastName,
                    request.Phone),
                credentials,
                cancellationToken)
            .ConfigureAwait(false);
        if (!identityUpdate.IsSuccess)
        {
            return ConsumerResult<ConsumerProfileDto>.Failure(
                identityUpdate.ErrorCode ?? ConsumerErrorCodes.IdentityUnavailable,
                identityUpdate.ErrorMessage ?? "Failed to persist Personal identity fields.",
                identityUpdate.StatusCode);
        }

        var persistedIdentity = identityUpdate.Value!;
        return await store.UpdateProfileAsync(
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
                System.Globalization.CultureInfo.InvariantCulture,
                System.Globalization.DateTimeStyles.None,
                out _))
        {
            return ConsumerResult<ConsumerProfileDto>.Failure(
                ConsumerErrorCodes.Validation,
                "Date of birth must be formatted as YYYY-MM-DD.",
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
