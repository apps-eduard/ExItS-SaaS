using ExItS.Consumer.Api.Identity;
using ExItS.Consumer.Application;
using ExItS.Consumer.Application.Identity;
using ExItS.Consumer.Infrastructure.Persistence;

namespace ExItS.Consumer.Api;

internal static class ConsumerEndpoints
{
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

        personal.MapGet("/profile", async (HttpContext http, IPlatformIdentityClient identity, IConsumerStore store, ConsumerRuntimeService runtime, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? Results.Ok(await runtime.GetProfileAsync(caller!, ct).ConfigureAwait(false));
        });

        personal.MapPut("/profile", async (HttpContext http, UpdateConsumerProfileRequest body, IPlatformIdentityClient identity, IConsumerStore store, ConsumerRuntimeService runtime, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? Results.Ok(await runtime.UpdateProfileAsync(caller!, body, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });

        personal.MapPost("/profile/addresses", async (HttpContext http, UpsertConsumerAddressRequest body, IPlatformIdentityClient identity, IConsumerStore store, ConsumerRuntimeService runtime, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? Results.Ok(await runtime.AddAddressAsync(caller!, body, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });

        personal.MapPut("/profile/addresses/{addressId:guid}", async (HttpContext http, Guid addressId, UpsertConsumerAddressRequest body, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            if (failure is not null) return failure;
            var updated = await store.UpdateAddressAsync(caller!.UserId, addressId, body, DateTimeOffset.UtcNow, ct).ConfigureAwait(false);
            return updated is null ? ConsumerAuthentication.Problem(ConsumerErrorCodes.NotFound, "Address was not found.", 404) : Results.Ok(updated);
        });

        personal.MapDelete("/profile/addresses/{addressId:guid}", async (HttpContext http, Guid addressId, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            if (failure is not null) return failure;
            return await store.DeleteAddressAsync(caller!.UserId, addressId, ct).ConfigureAwait(false)
                ? Results.NoContent()
                : ConsumerAuthentication.Problem(ConsumerErrorCodes.NotFound, "Address was not found.", 404);
        });

        personal.MapPost("/profile/addresses/{addressId:guid}/primary", async (HttpContext http, Guid addressId, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            if (failure is not null) return failure;
            var updated = await store.SetPrimaryAddressAsync(caller!.UserId, addressId, DateTimeOffset.UtcNow, ct).ConfigureAwait(false);
            return updated is null ? ConsumerAuthentication.Problem(ConsumerErrorCodes.NotFound, "Address was not found.", 404) : Results.Ok(updated);
        });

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

        personal.MapGet("/utang/contacts", async (HttpContext http, IPlatformIdentityClient identity, IConsumerStore store, ConsumerRuntimeService runtime, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? Results.Ok(await runtime.ListContactsAsync(caller!, false, ct).ConfigureAwait(false));
        });

        personal.MapGet("/utang/contacts/deleted", async (HttpContext http, IPlatformIdentityClient identity, IConsumerStore store, ConsumerRuntimeService runtime, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? Results.Ok(await runtime.ListContactsAsync(caller!, true, ct).ConfigureAwait(false));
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
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? ConsumerAuthentication.FromResult(await runtime.CreateContactAsync(caller!, body, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });

        personal.MapPut("/utang/contacts/{contactId:guid}", async (HttpContext http, Guid contactId, UpdateConsumerContactRequest body, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? ConsumerAuthentication.FromResult(await store.UpdateContactAsync(caller!.UserId, contactId, body, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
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

        personal.MapPost("/utang/relationships", async (HttpContext http, CreateConsumerRelationshipRequest body, IPlatformIdentityClient identity, IConsumerStore store, ConsumerRuntimeService runtime, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? ConsumerAuthentication.FromResult(await runtime.CreateRelationshipAsync(caller!, body, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });

        personal.MapGet("/utang/relationships/lent", async (HttpContext http, IPlatformIdentityClient identity, IConsumerStore store, ConsumerRuntimeService runtime, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? Results.Ok(await runtime.ListRelationshipsAsync(caller!, "lent", ct).ConfigureAwait(false));
        });

        personal.MapGet("/utang/relationships/borrowed", async (HttpContext http, IPlatformIdentityClient identity, IConsumerStore store, ConsumerRuntimeService runtime, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? Results.Ok(await runtime.ListRelationshipsAsync(caller!, "borrowed", ct).ConfigureAwait(false));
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
            var relationship = await store.GetRelationshipAsync(caller!.UserId, relationshipId, ct).ConfigureAwait(false);
            return relationship is null
                ? ConsumerAuthentication.Problem(ConsumerErrorCodes.NotFound, "Relationship was not found.", 404)
                : Results.Ok(new { relationship.Id, relationship.CurrentBalance, relationship.CurrencyCode, relationship.Version });
        });

        personal.MapGet("/utang/relationships/{relationshipId:guid}/history", async (HttpContext http, Guid relationshipId, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? Results.Ok(await store.ListHistoryAsync(caller!.UserId, relationshipId, ct).ConfigureAwait(false));
        });

        personal.MapPost("/utang/relationships/{relationshipId:guid}/entries", async (HttpContext http, Guid relationshipId, RecordConsumerUtangEntryRequest body, IPlatformIdentityClient identity, IConsumerStore store, ConsumerRuntimeService runtime, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? ConsumerAuthentication.FromResult(await runtime.RecordEntryAsync(caller!, relationshipId, body, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });

        personal.MapGet("/utang/entries/{entryId:guid}", async (HttpContext http, Guid entryId, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            if (failure is not null) return failure;
            var entry = await store.GetEntryAsync(caller!.UserId, entryId, ct).ConfigureAwait(false);
            return entry is null ? ConsumerAuthentication.Problem(ConsumerErrorCodes.NotFound, "Utang entry was not found.", 404) : Results.Ok(entry);
        });

        personal.MapPost("/utang/relationships/{relationshipId:guid}/entries/{entryId:guid}/confirm", async (HttpContext http, Guid relationshipId, Guid entryId, ConsumerTodoVersionRequest body, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? ConsumerAuthentication.FromResult(await store.ConfirmEntryAsync(caller!.UserId, relationshipId, entryId, body.ExpectedVersion, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });

        personal.MapPost("/utang/relationships/{relationshipId:guid}/entries/{entryId:guid}/dispute", async (HttpContext http, Guid relationshipId, Guid entryId, DisputeBody body, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? ConsumerAuthentication.FromResult(await store.DisputeEntryAsync(caller!.UserId, relationshipId, entryId, body.Reason, body.ExpectedVersion, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });

        personal.MapPost("/utang/relationships/{relationshipId:guid}/entries/{entryId:guid}/cancel", async (HttpContext http, Guid relationshipId, Guid entryId, ConsumerTodoVersionRequest body, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? ConsumerAuthentication.FromResult(await store.CancelEntryAsync(caller!.UserId, relationshipId, entryId, body.ExpectedVersion, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });

        personal.MapPost("/utang/relationships/{relationshipId:guid}/settle", async (HttpContext http, Guid relationshipId, SettleBody body, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? ConsumerAuthentication.FromResult(await store.SettleAsync(caller!.UserId, relationshipId, body.ExpectedVersion, body.Notes, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });

        personal.MapPost("/utang/relationships/{relationshipId:guid}/close", async (HttpContext http, Guid relationshipId, ConsumerTodoVersionRequest body, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? ConsumerAuthentication.FromResult(await store.CloseAsync(caller!.UserId, relationshipId, body.ExpectedVersion, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });

        personal.MapGet("/utang/relationships/{relationshipId:guid}/reminders", async (HttpContext http, Guid relationshipId, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? Results.Ok(await store.ListRemindersAsync(caller!.UserId, relationshipId, ct).ConfigureAwait(false));
        });

        personal.MapPost("/utang/relationships/{relationshipId:guid}/reminders", async (HttpContext http, Guid relationshipId, CreateConsumerReminderRequest body, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? ConsumerAuthentication.FromResult(await store.CreateReminderAsync(caller!.UserId, relationshipId, body, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });

        personal.MapGet("/utang/reminders/due", async (HttpContext http, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? Results.Ok(await store.ListDueRemindersAsync(caller!.UserId, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });

        personal.MapGet("/utang/delivery-audit", async (HttpContext http, Guid? reminderId, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? Results.Ok(await store.ListDeliveryAuditAsync(caller!.UserId, reminderId, ct).ConfigureAwait(false));
        });

        personal.MapPost("/utang/reminders/{reminderId:guid}/cancel", async (HttpContext http, Guid reminderId, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? ConsumerAuthentication.FromResult(await store.CancelReminderAsync(caller!.UserId, reminderId, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });

        var todos = personal.MapGroup("/todos");
        todos.MapGet("/", async (HttpContext http, string? status, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? Results.Ok(await store.ListTodosAsync(caller!.UserId, status, ct).ConfigureAwait(false));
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
            return failure ?? ConsumerAuthentication.FromResult(await store.CreateTodoAsync(caller!.UserId, body, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });
        todos.MapPut("/{todoId:guid}", async (HttpContext http, Guid todoId, UpdateConsumerTodoRequest body, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? ConsumerAuthentication.FromResult(await store.UpdateTodoAsync(caller!.UserId, todoId, body, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });
        todos.MapPost("/{todoId:guid}/complete", async (HttpContext http, Guid todoId, ConsumerTodoVersionRequest body, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? ConsumerAuthentication.FromResult(await store.CompleteTodoAsync(caller!.UserId, todoId, body.ExpectedVersion, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });
        todos.MapPost("/{todoId:guid}/reopen", async (HttpContext http, Guid todoId, ConsumerTodoVersionRequest body, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? ConsumerAuthentication.FromResult(await store.ReopenTodoAsync(caller!.UserId, todoId, body.ExpectedVersion, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });
        todos.MapPost("/{todoId:guid}/cancel", async (HttpContext http, Guid todoId, ConsumerTodoVersionRequest body, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? ConsumerAuthentication.FromResult(await store.CancelTodoAsync(caller!.UserId, todoId, body.ExpectedVersion, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });
        todos.MapDelete("/{todoId:guid}", async (HttpContext http, Guid todoId, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? ConsumerAuthentication.FromResult(await store.DeleteTodoAsync(caller!.UserId, todoId, ct).ConfigureAwait(false));
        });

        personal.MapGet("/notifications", async (HttpContext http, int? page, int? pageSize, bool? unreadOnly, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? Results.Ok(await store.ListNotificationsAsync(caller!.UserId, unreadOnly ?? false, page ?? 1, pageSize ?? 20, ct).ConfigureAwait(false));
        });
        personal.MapGet("/notifications/unread-count", async (HttpContext http, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? Results.Ok(new { count = await store.CountUnreadNotificationsAsync(caller!.UserId, ct).ConfigureAwait(false) });
        });
        personal.MapPost("/notifications/{notificationId:guid}/read", async (HttpContext http, Guid notificationId, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? ConsumerAuthentication.FromResult(await store.MarkNotificationReadAsync(caller!.UserId, notificationId, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });

        personal.MapGet("/blocked-businesses", async (HttpContext http, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? Results.Ok(await store.ListBlocksAsync(caller!.UserId, ct).ConfigureAwait(false));
        });
        personal.MapPost("/blocked-businesses/{organizationId:guid}", async (HttpContext http, Guid organizationId, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            if (failure is not null) return failure;
            ConsumerOrganizationSnapshot? organization;
            try
            {
                organization = await identity.GetOrganizationSnapshotAsync(
                        organizationId,
                        ConsumerAuthentication.ReadCredentials(http),
                        ct)
                    .ConfigureAwait(false);
            }
            catch (Exception)
            {
                return ConsumerAuthentication.Problem(ConsumerErrorCodes.IdentityUnavailable, "Platform organization lookup is unavailable.", 503);
            }

            if (organization is null)
            {
                return ConsumerAuthentication.Problem(ConsumerErrorCodes.NotFound, "Organization was not found.", 404);
            }

            return ConsumerAuthentication.FromResult(await store.BlockOrganizationAsync(caller!.UserId, organization.OrganizationId, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });

        personal.MapGet("/connections", async (HttpContext http, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? Results.Ok(await store.ListConnectionsAsync(caller!.UserId, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });
        personal.MapPost("/people/{contactId:guid}/connection-request", async (HttpContext http, Guid contactId, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? ConsumerAuthentication.FromResult(await store.RequestConnectionAsync(caller!.UserId, contactId, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });
        personal.MapPost("/connections/{requestId:guid}/accept", async (HttpContext http, Guid requestId, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? ConsumerAuthentication.FromResult(await store.AcceptConnectionAsync(caller!.UserId, requestId, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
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
        personal.MapPost("/people/{contactId:guid}/unlink", async (HttpContext http, Guid contactId, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? ConsumerAuthentication.FromResult(await store.UnlinkContactAsync(caller!.UserId, contactId, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });
        personal.MapPost("/blocked-businesses/{organizationId:guid}/unblock", async (HttpContext http, Guid organizationId, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? ConsumerAuthentication.FromResult(await store.UnblockOrganizationAsync(caller!.UserId, organizationId, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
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

        personal.MapGet("/features/{featureCode}/active", async (HttpContext http, string featureCode, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? Results.Ok(await store.GetFeatureActiveAsync(caller!.UserId, featureCode, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });
        personal.MapGet("/reward-points/balance", async (HttpContext http, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            return failure ?? Results.Ok(await store.GetRewardBalanceAsync(caller!.UserId, DateTimeOffset.UtcNow, ct).ConfigureAwait(false));
        });
        personal.MapGet("/ads/eligibility", async (HttpContext http, IPlatformIdentityClient identity, IConsumerStore store, CancellationToken ct) =>
        {
            var (caller, failure) = await ConsumerAuthentication.RequirePersonalCallerAsync(http, identity, store, ct).ConfigureAwait(false);
            if (failure is not null) return failure;
            var adFree = await store.HasActiveEntitlementAsync(caller!.UserId, "personal-ad-free", DateTimeOffset.UtcNow, ct).ConfigureAwait(false);
            return Results.Ok(new { eligible = !adFree, adFree });
        });

        return app;
    }

    private sealed record DisputeBody(int? ExpectedVersion, string? Reason);
    private sealed record SettleBody(int? ExpectedVersion, string? Notes);
}
