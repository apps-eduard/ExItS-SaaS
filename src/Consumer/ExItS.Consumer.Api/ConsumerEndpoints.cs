using System.Text.Json;
using ExItS.Consumer.Api.Identity;
using ExItS.Consumer.Application;
using ExItS.Consumer.Application.Identity;
using ExItS.Consumer.Infrastructure.Persistence;

namespace ExItS.Consumer.Api;

internal static class ConsumerEndpoints
{
    private static readonly JsonSerializerOptions WebJsonOptions = new(JsonSerializerDefaults.Web);

    public static IEndpointRouteBuilder MapConsumerEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapGet("/health", () => Results.Ok(new { status = "Healthy", service = "consumer-api" }));
        app.MapGet("/health/ready", async (ConsumerDbContext db, CancellationToken ct) =>
        {
            var canConnect = await db.Database.CanConnectAsync(ct).ConfigureAwait(false);
            return canConnect
                ? Results.Ok(new { status = "Ready", database = ConsumerDbContext.LiveDatabaseName })
                : Results.Json(new { status = "Unavailable" }, statusCode: 503);
        });

        var personal = app.MapGroup("/api/v1/personal");
        personal.MapGet("/health", () => Results.Ok(new { status = "Healthy", scope = "Personal" }));

        personal.MapGet("/me", async (HttpContext http, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? Results.Ok(new
            {
                userIdentityId = caller!.UserId,
                accountProfileId = caller.AccountProfileId,
                accountClass = "Personal",
                allowedScope = "Personal",
                scope = "Personal"
            });
        });

        personal.MapGet("/dashboard", async (HttpContext http, IPlatformIdentityClient identity, IConsumerStore store, ConsumerRuntimeService runtime, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? Results.Ok(await runtime.GetDashboardAsync(caller!, ct).ConfigureAwait(false));
        });

        personal.MapGet("/account/lifecycle", async (HttpContext http, IPlatformIdentityClient identity, IConsumerStore store, ConsumerRuntimeService runtime, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? Results.Ok(runtime.GetLifecycle(caller!));
        });

        // -----------------------------------------------------------------
        // Profile, photo, addresses & connection profile
        // -----------------------------------------------------------------
        personal.MapGet("/profile", async (HttpContext http, IPlatformIdentityClient identity, IConsumerStore store, ConsumerRuntimeService runtime, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? Results.Ok(await runtime.GetProfileAsync(caller!, ct).ConfigureAwait(false));
        });

        personal.MapPut("/profile", async (HttpContext http, UpdateConsumerProfileRequest body, IPlatformIdentityClient identity, IConsumerStore store, ConsumerRuntimeService runtime, CancellationToken ct) =>
        {
            var credentials = ConsumerAuthentication.ReadCredentials(http);
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? ConsumerAuthentication.FromResult(
                await runtime.UpdateProfileAuthoritativeAsync(caller!, body, credentials, identity, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });

        personal.MapGet("/profile/photo", async (HttpContext http, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            if (failure is not null) return failure;
            var photo = await store.ReadProfilePhotoAsync(caller!.UserId, ct).ConfigureAwait(false);
            if (photo is null)
            {
                return ConsumerAuthentication.Problem(ConsumerErrorCodes.NotFound, "Profile photo was not found.", 404);
            }

            http.Response.Headers["X-Content-Type-Options"] = "nosniff";
            http.Response.Headers["Cache-Control"] = "private, no-store";
            return Results.File(photo.Content, photo.ContentType);
        });

        personal.MapPost("/profile/photo", async (HttpContext http, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            if (failure is not null) return failure;

            var (bytes, declaredContentType) = await ReadUploadedPhotoPayloadAsync(http, ct).ConfigureAwait(false);
            if (bytes is null)
            {
                return ConsumerAuthentication.Problem(ConsumerErrorCodes.ProfilePhotoInvalid, "Uploaded photo must be JPEG, PNG, or WebP and at most 2 MB.", 400);
            }

            var uploaded = await store.UploadProfilePhotoAsync(
                caller!.UserId,
                caller.AccountProfileId,
                bytes,
                DateTimeOffset.UtcNow,
                caller.Username,
                caller.DisplayName,
                caller.Email,
                ct,
                caller.PublicUserId,
                caller.QrPayload,
                caller.Phone,
                caller.FirstName,
                caller.LastName,
                declaredContentType).ConfigureAwait(false);
            return ConsumerAuthentication.FromResult(uploaded);
        });

        personal.MapPost("/profile/addresses", async (HttpContext http, UpsertConsumerAddressRequest body, IPlatformIdentityClient identity, IConsumerStore store, ConsumerRuntimeService runtime, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? ConsumerAuthentication.FromResult(await runtime.AddAddressAsync(caller!, body, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });

        personal.MapPut("/profile/addresses/{addressId:guid}", async (HttpContext http, Guid addressId, UpsertConsumerAddressRequest body, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? ConsumerAuthentication.FromResult(await store.UpdateAddressAsync(caller!, addressId, body, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });

        personal.MapDelete("/profile/addresses/{addressId:guid}", async (HttpContext http, Guid addressId, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? ConsumerAuthentication.FromResult(await store.DeleteAddressAsync(caller!, addressId, ct).ConfigureAwait(false));
        });

        personal.MapPost("/profile/addresses/{addressId:guid}/primary", async (HttpContext http, Guid addressId, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? ConsumerAuthentication.FromResult(await store.SetPrimaryAddressAsync(caller!, addressId, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });

        personal.MapGet("/people/{subjectUserId:guid}/profile", async (HttpContext http, Guid subjectUserId, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            if (failure is not null) return failure;
            var selfContext = caller!.UserId == subjectUserId ? caller : null;
            return ConsumerAuthentication.FromResult(await store.GetConnectionProfileAsync(caller.UserId, subjectUserId, selfContext, ct).ConfigureAwait(false));
        });

        // -----------------------------------------------------------------
        // Account settings & shared Utang preferences
        // -----------------------------------------------------------------
        personal.MapGet("/settings", async (HttpContext http, IPlatformIdentityClient identity, IConsumerStore store, ConsumerRuntimeService runtime, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? Results.Ok(await runtime.GetSettingsAsync(caller!, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });

        personal.MapPut("/settings", async (HttpContext http, UpdateConsumerAccountSettingsRequest body, IPlatformIdentityClient identity, IConsumerStore store, ConsumerRuntimeService runtime, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? ConsumerAuthentication.FromResult(await runtime.UpdateSettingsAsync(caller!, body, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });

        personal.MapGet("/shared-utang-preferences/{counterpartyUserIdentityId:guid}", async (HttpContext http, Guid counterpartyUserIdentityId, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? ConsumerAuthentication.FromResult(await store.GetSharedUtangPreferenceAsync(caller!.UserId, counterpartyUserIdentityId, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });

        personal.MapPut("/shared-utang-preferences/{counterpartyUserIdentityId:guid}", async (HttpContext http, Guid counterpartyUserIdentityId, UpdateConsumerSharedUtangPreferenceRequest body, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? ConsumerAuthentication.FromResult(await store.UpdateSharedUtangPreferenceAsync(caller!.UserId, counterpartyUserIdentityId, body, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });

        // -----------------------------------------------------------------
        // Contacts & People connections
        // -----------------------------------------------------------------
        personal.MapGet("/utang/contacts", async (HttpContext http, int? page, int? pageSize, IPlatformIdentityClient identity, IConsumerStore store, ConsumerRuntimeService runtime, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? Results.Ok(await runtime.ListContactsAsync(caller!, false, ct, page, pageSize).ConfigureAwait(false));
        });

        personal.MapGet("/utang/contacts/deleted", async (HttpContext http, int? page, int? pageSize, IPlatformIdentityClient identity, IConsumerStore store, ConsumerRuntimeService runtime, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? Results.Ok(await runtime.ListContactsAsync(caller!, true, ct, page, pageSize).ConfigureAwait(false));
        });

        personal.MapGet("/utang/contacts/{contactId:guid}", async (HttpContext http, Guid contactId, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            if (failure is not null) return failure;
            var contact = await store.GetContactAsync(caller!.UserId, contactId, ct).ConfigureAwait(false);
            return contact is null ? ConsumerAuthentication.Problem(ConsumerErrorCodes.NotFound, "Contact was not found.", 404) : Results.Ok(contact);
        });

        personal.MapPost("/utang/contacts", async (HttpContext http, CreateConsumerContactRequest body, IPlatformIdentityClient identity, IConsumerStore store, ConsumerRuntimeService runtime, CancellationToken ct) =>
        {
            var credentials = ConsumerAuthentication.ReadCredentials(http);
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            if (failure is not null) return failure;

            ConsumerResolvedPublicUser? resolvedTarget = null;
            var publicToken = FirstNonEmpty(body.PublicUserId, body.ResolvedPublicUserId, body.QrPayload, body.PublicUserIdOrQrPayload);
            if (!string.IsNullOrWhiteSpace(publicToken) && body.ResolvedUserIdentityId is null)
            {
                var resolved = await identity.ResolvePublicUserDetailedAsync(publicToken, credentials, ct).ConfigureAwait(false);
                if (!resolved.IsSuccess)
                {
                    return ConsumerAuthentication.Problem(resolved.ErrorCode!, resolved.ErrorMessage!, resolved.StatusCode);
                }

                resolvedTarget = resolved.Value;
            }

            var created = await runtime.CreateContactAsync(caller!, body, DateTimeOffset.UtcNow, ct, resolvedTarget).ConfigureAwait(false);
            return CreatedOrStatus(created, dto => $"/api/v1/personal/utang/contacts/{dto.Id}");
        });

        personal.MapPut("/utang/contacts/{contactId:guid}", async (HttpContext http, Guid contactId, UpdateConsumerContactRequest body, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var credentials = ConsumerAuthentication.ReadCredentials(http);
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            if (failure is not null) return failure;

            ConsumerResolvedPublicUser? resolvedTarget = null;
            var publicToken = FirstNonEmpty(body.PublicUserId, body.ResolvedPublicUserId, body.QrPayload, body.PublicUserIdOrQrPayload);
            if (!string.IsNullOrWhiteSpace(publicToken) && body.ResolvedUserIdentityId is null)
            {
                var resolved = await identity.ResolvePublicUserDetailedAsync(publicToken, credentials, ct).ConfigureAwait(false);
                if (!resolved.IsSuccess)
                {
                    return ConsumerAuthentication.Problem(resolved.ErrorCode!, resolved.ErrorMessage!, resolved.StatusCode);
                }

                resolvedTarget = resolved.Value;
            }

            return ConsumerAuthentication.FromResult(await store.UpdateContactAsync(caller!.UserId, contactId, body, DateTimeOffset.UtcNow, ct, resolvedTarget).ConfigureAwait(false));
        });

        personal.MapPost("/utang/contacts/{contactId:guid}/link", async (HttpContext http, Guid contactId, LinkConsumerContactRequest body, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var credentials = ConsumerAuthentication.ReadCredentials(http);
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            if (failure is not null) return failure;

            ConsumerResolvedPublicUser? resolvedTarget = null;
            var publicToken = FirstNonEmpty(body.PublicUserId, body.QrPayload, body.PublicUserIdOrQrPayload);
            if (!string.IsNullOrWhiteSpace(publicToken) && body.LinkedUserIdentityId is null)
            {
                var resolved = await identity.ResolvePublicUserDetailedAsync(publicToken, credentials, ct).ConfigureAwait(false);
                if (!resolved.IsSuccess)
                {
                    return ConsumerAuthentication.Problem(resolved.ErrorCode!, resolved.ErrorMessage!, resolved.StatusCode);
                }

                resolvedTarget = resolved.Value;
            }

            return ConsumerAuthentication.FromResult(await store.LinkContactAsync(caller!.UserId, contactId, body, DateTimeOffset.UtcNow, ct, resolvedTarget).ConfigureAwait(false));
        });

        personal.MapGet("/utang/contacts/{contactId:guid}/delete-eligibility", async (HttpContext http, Guid contactId, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? ConsumerAuthentication.FromResult(await store.AssessContactDeleteEligibilityAsync(caller!.UserId, contactId, ct).ConfigureAwait(false));
        });

        personal.MapPost("/utang/contacts/{contactId:guid}/soft-delete", async (HttpContext http, Guid contactId, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? ConsumerAuthentication.FromResult(await store.SoftDeleteContactAsync(caller!.UserId, contactId, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });

        personal.MapPost("/utang/contacts/{contactId:guid}/restore", async (HttpContext http, Guid contactId, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? ConsumerAuthentication.FromResult(await store.RestoreContactAsync(caller!.UserId, contactId, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });

        personal.MapPost("/people/{contactId:guid}/block", async (HttpContext http, Guid contactId, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? ConsumerAuthentication.FromResult(await store.SetContactBlockedAsync(caller!.UserId, contactId, true, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });

        personal.MapPost("/people/{contactId:guid}/unblock", async (HttpContext http, Guid contactId, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? ConsumerAuthentication.FromResult(await store.SetContactBlockedAsync(caller!.UserId, contactId, false, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });

        personal.MapPost("/people/{contactId:guid}/unlink", async (HttpContext http, Guid contactId, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? ConsumerAuthentication.FromResult(await store.UnlinkContactAsync(caller!.UserId, contactId, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });

        personal.MapGet("/connections", async (HttpContext http, int? page, int? pageSize, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? Results.Ok(await store.ListConnectionsAsync(caller!.UserId, DateTimeOffset.UtcNow, ct, page, pageSize).ConfigureAwait(false));
        });

        personal.MapPost("/people/{contactId:guid}/connection-request", async (HttpContext http, Guid contactId, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            if (failure is not null) return failure;
            var res = await store.RequestConnectionAsync(caller!.UserId, contactId, DateTimeOffset.UtcNow, ct).ConfigureAwait(false);
            return CreatedOrStatus(res, _ => "/api/v1/personal/connections");
        });

        personal.MapPost("/connections/{requestId:guid}/accept", async (HttpContext http, Guid requestId, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? ConsumerAuthentication.FromResult(
                await store.AcceptConnectionAsync(caller!.UserId, caller.DisplayName, caller.PublicUserId, requestId, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });

        personal.MapPost("/connections/{requestId:guid}/decline", async (HttpContext http, Guid requestId, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? ConsumerAuthentication.FromResult(await store.DeclineConnectionAsync(caller!.UserId, requestId, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });

        personal.MapPost("/connections/{requestId:guid}/revoke", async (HttpContext http, Guid requestId, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? ConsumerAuthentication.FromResult(await store.RevokeConnectionAsync(caller!.UserId, requestId, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });

        // -----------------------------------------------------------------
        // Utang relationships, entries, confirm/dispute/cancel, settle, close
        // -----------------------------------------------------------------
        personal.MapPost("/utang/relationships", async (HttpContext http, CreateConsumerRelationshipRequest body, IPlatformIdentityClient identity, IConsumerStore store, ConsumerRuntimeService runtime, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            if (failure is not null) return failure;
            var created = await runtime.CreateRelationshipAsync(caller!, body, DateTimeOffset.UtcNow, ct).ConfigureAwait(false);
            return CreatedOrStatus(created, dto => $"/api/v1/personal/utang/relationships/{dto.Id}");
        });

        personal.MapGet("/utang/relationships/lent", async (HttpContext http, int? page, int? pageSize, IPlatformIdentityClient identity, IConsumerStore store, ConsumerRuntimeService runtime, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? Results.Ok(await runtime.ListRelationshipsAsync(caller!, "lent", ct, page, pageSize).ConfigureAwait(false));
        });

        personal.MapGet("/utang/relationships/borrowed", async (HttpContext http, int? page, int? pageSize, IPlatformIdentityClient identity, IConsumerStore store, ConsumerRuntimeService runtime, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? Results.Ok(await runtime.ListRelationshipsAsync(caller!, "borrowed", ct, page, pageSize).ConfigureAwait(false));
        });

        personal.MapGet("/utang/relationships/{relationshipId:guid}", async (HttpContext http, Guid relationshipId, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            if (failure is not null) return failure;
            var relationship = await store.GetRelationshipAsync(caller!.UserId, relationshipId, ct).ConfigureAwait(false);
            return relationship is null ? ConsumerAuthentication.Problem(ConsumerErrorCodes.NotFound, "Relationship was not found.", 404) : Results.Ok(relationship);
        });

        personal.MapGet("/utang/relationships/{relationshipId:guid}/balance", async (HttpContext http, Guid relationshipId, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            if (failure is not null) return failure;
            var balance = await store.GetRelationshipBalanceAsync(caller!.UserId, relationshipId, ct).ConfigureAwait(false);
            return balance is null
                ? ConsumerAuthentication.Problem(ConsumerErrorCodes.NotFound, "Relationship was not found.", 404)
                : Results.Ok(balance);
        });

        personal.MapGet("/utang/relationships/{relationshipId:guid}/history", async (HttpContext http, Guid relationshipId, int? page, int? pageSize, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? ConsumerAuthentication.FromResult(await store.ListHistoryAsync(caller!.UserId, relationshipId, ct, page, pageSize).ConfigureAwait(false));
        });

        personal.MapPost("/utang/relationships/{relationshipId:guid}/entries", async (HttpContext http, Guid relationshipId, RecordConsumerUtangEntryRequest body, IPlatformIdentityClient identity, IConsumerStore store, ConsumerRuntimeService runtime, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            if (failure is not null) return failure;
            var recorded = await runtime.RecordEntryAsync(caller!, relationshipId, body, DateTimeOffset.UtcNow, ct).ConfigureAwait(false);
            return CreatedOrStatus(recorded, dto => $"/api/v1/personal/utang/entries/{dto.Id}");
        });

        personal.MapGet("/utang/entries/{entryId:guid}", async (HttpContext http, Guid entryId, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            if (failure is not null) return failure;
            var entry = await store.GetEntryAsync(caller!.UserId, entryId, ct).ConfigureAwait(false);
            return entry is null ? ConsumerAuthentication.Problem(ConsumerErrorCodes.NotFound, "Utang entry was not found.", 404) : Results.Ok(entry);
        });

        personal.MapPost("/utang/relationships/{relationshipId:guid}/entries/{entryId:guid}/confirm", async (HttpContext http, Guid relationshipId, Guid entryId, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            if (failure is not null) return failure;
            var body = await ReadOptionalJsonAsync<ConsumerTodoVersionRequest>(http, ct).ConfigureAwait(false);
            return ConsumerAuthentication.FromResult(await store.ConfirmEntryAsync(caller!.UserId, relationshipId, entryId, body?.ExpectedVersion, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });

        personal.MapPost("/utang/relationships/{relationshipId:guid}/entries/{entryId:guid}/dispute", async (HttpContext http, Guid relationshipId, Guid entryId, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            if (failure is not null) return failure;
            var body = await ReadOptionalJsonAsync<DisputeBody>(http, ct).ConfigureAwait(false);
            return ConsumerAuthentication.FromResult(await store.DisputeEntryAsync(caller!.UserId, relationshipId, entryId, body?.Reason, body?.ExpectedVersion, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });

        personal.MapPost("/utang/relationships/{relationshipId:guid}/entries/{entryId:guid}/cancel", async (HttpContext http, Guid relationshipId, Guid entryId, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            if (failure is not null) return failure;
            var body = await ReadOptionalJsonAsync<ConsumerTodoVersionRequest>(http, ct).ConfigureAwait(false);
            return ConsumerAuthentication.FromResult(await store.CancelEntryAsync(caller!.UserId, relationshipId, entryId, body?.ExpectedVersion, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });

        personal.MapPost("/utang/relationships/{relationshipId:guid}/settle", async (HttpContext http, Guid relationshipId, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            if (failure is not null) return failure;
            var body = await ReadOptionalJsonAsync<SettleConsumerRelationshipRequest>(http, ct).ConfigureAwait(false)
                ?? new SettleConsumerRelationshipRequest();
            return ConsumerAuthentication.FromResult(await store.SettleAsync(caller!.UserId, relationshipId, body, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });

        personal.MapPost("/utang/relationships/{relationshipId:guid}/close", async (HttpContext http, Guid relationshipId, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            if (failure is not null) return failure;
            var body = await ReadOptionalJsonAsync<ConsumerTodoVersionRequest>(http, ct).ConfigureAwait(false);
            return ConsumerAuthentication.FromResult(await store.CloseAsync(caller!.UserId, relationshipId, body?.ExpectedVersion, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });

        // -----------------------------------------------------------------
        // Utang invitations
        // -----------------------------------------------------------------
        personal.MapPost("/utang/relationships/{relationshipId:guid}/invitations", async (HttpContext http, Guid relationshipId, CreateConsumerUtangInvitationRequest body, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            if (failure is not null) return failure;
            var created = await store.CreateInvitationAsync(caller!.UserId, relationshipId, body, DateTimeOffset.UtcNow, ct).ConfigureAwait(false);
            return CreatedOrStatus(created, dto => $"/api/v1/personal/utang/invitations/{dto.Id}");
        });

        personal.MapGet("/utang/invitations", async (HttpContext http, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? Results.Ok(await store.ListInvitationsAsync(caller!.UserId, caller.Email, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });

        personal.MapPost("/utang/invitations/accept", async (HttpContext http, ConsumerUtangInvitationTokenRequest body, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? ConsumerAuthentication.FromResult(await store.AcceptInvitationByTokenAsync(caller!.UserId, caller.DisplayName, caller.Email, body.Token, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });

        personal.MapPost("/utang/invitations/accept-by-id", async (HttpContext http, ConsumerUtangInvitationIdRequest body, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? ConsumerAuthentication.FromResult(await store.AcceptInvitationByIdAsync(caller!.UserId, caller.DisplayName, caller.Email, body.InvitationId, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });

        personal.MapPost("/utang/invitations/decline", async (HttpContext http, ConsumerUtangInvitationTokenRequest body, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? ConsumerAuthentication.FromResult(await store.DeclineInvitationByTokenAsync(caller!.UserId, caller.Email, body.Token, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });

        personal.MapPost("/utang/invitations/decline-by-id", async (HttpContext http, ConsumerUtangInvitationIdRequest body, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? ConsumerAuthentication.FromResult(await store.DeclineInvitationByIdAsync(caller!.UserId, caller.Email, body.InvitationId, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });

        personal.MapPost("/utang/invitations/{invitationId:guid}/resend", async (HttpContext http, Guid invitationId, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? ConsumerAuthentication.FromResult(await store.ResendInvitationAsync(caller!.UserId, invitationId, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });

        personal.MapPost("/utang/invitations/{invitationId:guid}/revoke", async (HttpContext http, Guid invitationId, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? ConsumerAuthentication.FromResult(await store.RevokeInvitationAsync(caller!.UserId, invitationId, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });

        // -----------------------------------------------------------------
        // Reminders & delivery audit
        // -----------------------------------------------------------------
        personal.MapGet("/utang/relationships/{relationshipId:guid}/reminders", async (HttpContext http, Guid relationshipId, int? page, int? pageSize, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? ConsumerAuthentication.FromResult(await store.ListRemindersAsync(caller!.UserId, relationshipId, ct, page, pageSize).ConfigureAwait(false));
        });

        personal.MapPost("/utang/relationships/{relationshipId:guid}/reminders", async (HttpContext http, Guid relationshipId, CreateConsumerReminderRequest body, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            if (failure is not null) return failure;
            var created = await store.CreateReminderAsync(caller!.UserId, relationshipId, body, DateTimeOffset.UtcNow, ct).ConfigureAwait(false);
            return CreatedOrStatus(created, dto => $"/api/v1/personal/utang/reminders/{dto.Id}");
        });

        personal.MapGet("/utang/reminders/due", async (HttpContext http, int? page, int? pageSize, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? Results.Ok(await store.ListDueRemindersAsync(caller!.UserId, DateTimeOffset.UtcNow, ct, page, pageSize).ConfigureAwait(false));
        });

        personal.MapPost("/utang/reminders/{reminderId:guid}/deliver", async (HttpContext http, Guid reminderId, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? ConsumerAuthentication.FromResult(await store.DeliverReminderManuallyAsync(caller!.UserId, reminderId, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });

        personal.MapGet("/utang/delivery-audit", async (HttpContext http, Guid? reminderId, int? page, int? pageSize, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? Results.Ok(await store.ListDeliveryAuditAsync(caller!.UserId, reminderId, ct, page, pageSize).ConfigureAwait(false));
        });

        personal.MapPost("/utang/reminders/{reminderId:guid}/cancel", async (HttpContext http, Guid reminderId, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? ConsumerAuthentication.FromResult(await store.CancelReminderAsync(caller!.UserId, reminderId, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });

        // -----------------------------------------------------------------
        // Personal To-Dos (PUT + PATCH + state transitions + expectedVersion)
        // -----------------------------------------------------------------
        var todos = personal.MapGroup("/todos");
        todos.MapGet("/", async (HttpContext http, string? status, int? page, int? pageSize, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? ConsumerAuthentication.FromResult(await store.ListTodosAsync(caller!.UserId, status, ct, page, pageSize).ConfigureAwait(false));
        });
        todos.MapGet("/{todoId:guid}", async (HttpContext http, Guid todoId, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            if (failure is not null) return failure;
            var todo = await store.GetTodoAsync(caller!.UserId, todoId, ct).ConfigureAwait(false);
            return todo is null ? ConsumerAuthentication.Problem(ConsumerErrorCodes.NotFound, "Personal to-do was not found.", 404) : Results.Ok(todo);
        });
        todos.MapPost("/", async (HttpContext http, CreateConsumerTodoRequest body, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            if (failure is not null) return failure;
            var created = await store.CreateTodoAsync(caller!.UserId, body, DateTimeOffset.UtcNow, ct).ConfigureAwait(false);
            return CreatedOrStatus(created, dto => $"/api/v1/personal/todos/{dto.Id}");
        });
        todos.MapPut("/{todoId:guid}", async (HttpContext http, Guid todoId, UpdateConsumerTodoRequest body, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? ConsumerAuthentication.FromResult(await store.UpdateTodoAsync(caller!.UserId, todoId, body, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });
        todos.MapPatch("/{todoId:guid}", async (HttpContext http, Guid todoId, UpdateConsumerTodoRequest body, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? ConsumerAuthentication.FromResult(await store.UpdateTodoAsync(caller!.UserId, todoId, body, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });
        todos.MapPost("/{todoId:guid}/complete", async (HttpContext http, Guid todoId, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            if (failure is not null) return failure;
            var body = await ReadOptionalJsonAsync<ConsumerTodoVersionRequest>(http, ct).ConfigureAwait(false);
            return ConsumerAuthentication.FromResult(await store.CompleteTodoAsync(caller!.UserId, todoId, body?.ExpectedVersion, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });
        todos.MapPost("/{todoId:guid}/reopen", async (HttpContext http, Guid todoId, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            if (failure is not null) return failure;
            var body = await ReadOptionalJsonAsync<ConsumerTodoVersionRequest>(http, ct).ConfigureAwait(false);
            return ConsumerAuthentication.FromResult(await store.ReopenTodoAsync(caller!.UserId, todoId, body?.ExpectedVersion, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });
        todos.MapPost("/{todoId:guid}/cancel", async (HttpContext http, Guid todoId, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            if (failure is not null) return failure;
            var body = await ReadOptionalJsonAsync<ConsumerTodoVersionRequest>(http, ct).ConfigureAwait(false);
            return ConsumerAuthentication.FromResult(await store.CancelTodoAsync(caller!.UserId, todoId, body?.ExpectedVersion, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });
        todos.MapDelete("/{todoId:guid}", async (HttpContext http, Guid todoId, int? expectedVersion, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? ConsumerAuthentication.FromResult(await store.DeleteTodoAsync(caller!.UserId, todoId, expectedVersion, ct).ConfigureAwait(false));
        });

        // -----------------------------------------------------------------
        // Notifications
        // -----------------------------------------------------------------
        personal.MapGet("/notifications", async (HttpContext http, string? scope, int? page, int? pageSize, bool? unreadOnly, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            if (failure is not null) return failure;

            var usePagedEnvelope = string.Equals(scope, "archived", StringComparison.OrdinalIgnoreCase)
                || unreadOnly is not null
                || page is not null
                || pageSize is not null;

            if (!usePagedEnvelope && (string.IsNullOrWhiteSpace(scope) || string.Equals(scope, "recent", StringComparison.OrdinalIgnoreCase)))
            {
                return Results.Ok(await store.ListRecentNotificationsAsync(caller!.UserId, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
            }

            return ConsumerAuthentication.FromResult(
                await store.ListNotificationsPagedAsync(caller!.UserId, scope, unreadOnly ?? false, page ?? 1, pageSize ?? 20, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });

        personal.MapGet("/notifications/unread-count", async (HttpContext http, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            if (failure is not null) return failure;
            var count = await store.CountUnreadNotificationsAsync(caller!.UserId, ct).ConfigureAwait(false);
            return Results.Ok(new ConsumerNotificationUnreadCountDto(count));
        });

        personal.MapPost("/notifications/{notificationId:guid}/read", async (HttpContext http, Guid notificationId, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? ConsumerAuthentication.FromResult(await store.MarkNotificationReadAsync(caller!.UserId, notificationId, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });

        // -----------------------------------------------------------------
        // Blocked businesses (authoritative org validation + display names)
        // -----------------------------------------------------------------
        personal.MapGet("/blocked-businesses", async (HttpContext http, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var credentials = ConsumerAuthentication.ReadCredentials(http);
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            if (failure is not null) return failure;

            IReadOnlyDictionary<Guid, string>? names = null;
            try
            {
                names = await identity.ListCallerOrganizationNamesAsync(credentials, ct).ConfigureAwait(false);
            }
            catch
            {
                names = null;
            }

            return Results.Ok(await store.ListBlocksAsync(caller!.UserId, names, ct).ConfigureAwait(false));
        });

        personal.MapPost("/blocked-businesses/{organizationId:guid}", async (HttpContext http, Guid organizationId, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var credentials = ConsumerAuthentication.ReadCredentials(http);
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            if (failure is not null) return failure;

            ConsumerOrganizationSnapshot? organization;
            try
            {
                organization = await identity.GetOrganizationSnapshotAsync(organizationId, credentials, ct).ConfigureAwait(false);
            }
            catch (Exception)
            {
                return ConsumerAuthentication.Problem(ConsumerErrorCodes.IdentityUnavailable, "Platform organization lookup is unavailable.", 503);
            }

            if (organization is null)
            {
                return ConsumerAuthentication.Problem(ConsumerErrorCodes.NotFound, "Organization was not found.", 404);
            }

            return ConsumerAuthentication.FromResult(
                await store.BlockOrganizationAsync(caller!.UserId, organization.OrganizationId, organization.OrganizationDisplayName, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });

        personal.MapPost("/blocked-businesses/{organizationId:guid}/unblock", async (HttpContext http, Guid organizationId, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? ConsumerAuthentication.FromResult(
                await store.UnblockOrganizationAsync(caller!.UserId, organizationId, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });

        personal.MapGet("/blocked-businesses/{organizationId:guid}/active", async (HttpContext http, Guid organizationId, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            if (failure is not null) return failure;
            try
            {
                return Results.Ok(new { blocked = await store.IsOrganizationBlockedAsync(caller!.UserId, organizationId, ct).ConfigureAwait(false) });
            }
            catch (Exception)
            {
                return ConsumerAuthentication.Problem(ConsumerErrorCodes.IdentityUnavailable, "Consumer block lookup is unavailable.", 503);
            }
        });

        // -----------------------------------------------------------------
        // Features, reward points & ads
        // -----------------------------------------------------------------
        personal.MapGet("/features/{featureCode}/active", async (HttpContext http, string featureCode, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? Results.Ok(await store.GetFeatureActiveAsync(caller!.UserId, featureCode, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });

        personal.MapPost("/features/{featureCode}/redeem", async (HttpContext http, string featureCode, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? ConsumerAuthentication.FromResult(await store.RedeemFeatureAsync(caller!.UserId, featureCode, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });

        personal.MapGet("/reward-points/balance", async (HttpContext http, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? Results.Ok(await store.GetRewardBalanceAsync(caller!.UserId, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });

        personal.MapGet("/reward-points/activity", async (HttpContext http, int? page, int? pageSize, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? Results.Ok(await store.ListRewardActivityAsync(caller!.UserId, page ?? 1, pageSize ?? 20, ct).ConfigureAwait(false));
        });

        personal.MapGet("/ads/eligibility", async (HttpContext http, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? Results.Ok(await store.GetAdEligibilityAsync(caller!.UserId, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });

        personal.MapPost("/reward-points/ad-claims", async (HttpContext http, ClaimConsumerAdRewardRequest body, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? ConsumerAuthentication.FromResult(await store.ClaimAdRewardAsync(caller!.UserId, body, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });

        return app;
    }

    private static IResult CreatedOrStatus<T>(ConsumerResult<T> result, Func<T, string> locationFactory) =>
        ConsumerAuthentication.FromResult(
            result,
            dto => result.StatusCode == 201
                ? Results.Created(locationFactory(dto), dto)
                : Results.Json(dto, statusCode: result.StatusCode));

    private static async Task<T?> ReadOptionalJsonAsync<T>(HttpContext http, CancellationToken ct)
        where T : class
    {
        if (http.Request.ContentLength is 0)
        {
            return null;
        }

        try
        {
            return await JsonSerializer.DeserializeAsync<T>(http.Request.Body, WebJsonOptions, ct).ConfigureAwait(false);
        }
        catch
        {
            return null;
        }
    }

    private static string? FirstNonEmpty(params string?[] candidates)
    {
        foreach (var c in candidates)
        {
            if (!string.IsNullOrWhiteSpace(c))
            {
                return c.Trim();
            }
        }

        return null;
    }

    private static async Task<(byte[]? Bytes, string? DeclaredContentType)> ReadUploadedPhotoPayloadAsync(HttpContext http, CancellationToken ct)
    {
        const int maxBytes = 2 * 1024 * 1024;
        if (http.Request.ContentLength is > (maxBytes + 64 * 1024))
        {
            return (null, null);
        }

        if (http.Request.HasFormContentType)
        {
            IFormCollection form;
            try
            {
                form = await http.Request.ReadFormAsync(ct).ConfigureAwait(false);
            }
            catch
            {
                return (null, null);
            }

            if (form.Files.Count != 1)
            {
                return (null, null);
            }

            var file = form.Files.GetFile("file") ?? form.Files[0];
            if (file.Length <= 0 || file.Length > maxBytes)
            {
                return (null, null);
            }

            using var ms = new MemoryStream((int)file.Length);
            await file.CopyToAsync(ms, ct).ConfigureAwait(false);
            if (ms.Length <= 0 || ms.Length > maxBytes)
            {
                return (null, null);
            }

            return (ms.ToArray(), file.ContentType);
        }

        using var rawStream = new MemoryStream();
        var buffer = new byte[16 * 1024];
        while (true)
        {
            var read = await http.Request.Body.ReadAsync(buffer, ct).ConfigureAwait(false);
            if (read == 0)
            {
                break;
            }

            if (rawStream.Length + read > maxBytes)
            {
                return (null, null);
            }

            rawStream.Write(buffer, 0, read);
        }

        return rawStream.Length == 0 ? (null, null) : (rawStream.ToArray(), http.Request.ContentType);
    }

    private sealed record DisputeBody(int? ExpectedVersion, string? Reason);
}
