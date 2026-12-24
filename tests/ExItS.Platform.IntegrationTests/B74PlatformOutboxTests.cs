using System.Net.Http.Json;
using System.Text.Json;
using ExItS.Platform.Application.Workflows;
using ExItS.Platform.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace ExItS.Platform.IntegrationTests;

public sealed partial class B74ConsumerWorkflowAcceptanceTests
{
    [Fact]
    public async Task B74Platform_reconciliation_counts_only_owned_pending_and_dead_letters_without_a_page_limit()
    {
        var a = await SeedMigratableBusinessAsync("outa");
        var b = await SeedMigratableBusinessAsync("outb");
        await using var scope = _factory.Services.CreateAsyncScope();
        var store = scope.ServiceProvider.GetRequiredService<IPlatformWorkflowStore>();
        var db = scope.ServiceProvider.GetRequiredService<PlatformDbContext>();
        // Older batch payloads had no organization ID. A conflicting payload must not override the batch owner.
        var message = OutboxEvent(PlatformOutboxEventTypes.UtangDestinationRequested) with
        {
            AggregateType = "PersonalUtangMigrationBatch",
            AggregateId = a.BatchId,
            NextAttemptAtUtc = DateTimeOffset.UtcNow.AddYears(12)
        };
        for (var i = 0; i < 501; i++)
        {
            await store.EnqueueOutboxAsync(message with { Id = Guid.NewGuid(), EventId = Guid.NewGuid() });
        }

        await store.EnqueueOutboxAsync(message with
        {
            PayloadJson = JsonSerializer.Serialize(new { organizationId = b.OrganizationId }),
            Status = PlatformOutboxStatuses.DeadLetter
        });
        await store.EnqueueOutboxAsync(OutboxEvent(PlatformOutboxEventTypes.AccountDeletionCoordinated) with
        {
            AggregateType = "PlatformUser", AggregateId = a.UserId
        });
        await db.SaveChangesAsync();

        async Task<(int Pending, int Dead)> CountsAsync(MigrationSeed seed)
        {
            using var request = Authed(HttpMethod.Get,
                $"/api/v1/organizations/{seed.OrganizationId}/utang-migrations/reconciliation", seed.OrgToken);
            using var response = await _client.SendAsync(request);
            response.EnsureSuccessStatusCode();
            var body = await response.Content.ReadFromJsonAsync<JsonElement>();
            return (body.GetProperty("pendingOutboxCount").GetInt32(), body.GetProperty("deadLetterOutboxCount").GetInt32());
        }

        Assert.Equal((0, 0), await CountsAsync(b));
        Assert.Equal((501, 1), await CountsAsync(a));
    }

    [Fact]
    public async Task B74Platform_organization_unlink_and_replay_emit_one_revocation()
    {
        var link = await SeedAcceptedCustomerLinkAsync("rev");
        await using var scope = _factory.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<PlatformDbContext>();
        var id = await db.LinkedCustomerAppUsers.Where(x => x.OrganizationId == link.OrganizationId
            && x.UserIdentityId == link.CustomerUserId).Select(x => x.Id).SingleAsync();
        for (var i = 0; i < 2; i++)
        {
            using var request = Authed(HttpMethod.Post,
                $"/api/v1/organizations/{link.OrganizationId}/linked-customer-app-users/{id}/revoke", link.OwnerToken);
            using var response = await _client.SendAsync(request);
            response.EnsureSuccessStatusCode();
        }

        Assert.Equal(0, await CountActiveLinksAsync(link.OrganizationId, link.CustomerUserId));
        var revoked = await db.PlatformOutboxMessages.SingleAsync(x =>
            x.AggregateId == id && x.EventType == PlatformOutboxEventTypes.CustomerLinkRevoked);
        using var payload = JsonDocument.Parse(revoked.PayloadJson);
        Assert.Equal(link.OrganizationId, payload.RootElement.GetProperty("organizationId").GetGuid());
        Assert.Equal(link.CustomerUserId, payload.RootElement.GetProperty("personalUserIdentityId").GetGuid());
        Assert.Equal(PlatformOutboxStatuses.Pending, revoked.Status);
    }

    [Fact]
    public async Task B74Platform_dispatch_skips_locked_rows_and_recovers_after_rollback()
    {
        var locked = OutboxEvent(PlatformOutboxEventTypes.OrganizationDisconnectBlockRequested);
        var other = OutboxEvent(PlatformOutboxEventTypes.OrganizationDisconnectBlockRequested);
        await using var scope = _factory.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<PlatformDbContext>();
        var store = scope.ServiceProvider.GetRequiredService<IPlatformWorkflowStore>();
        await store.EnqueueOutboxAsync(locked);
        await store.EnqueueOutboxAsync(other);
        await db.SaveChangesAsync();
        await using var worker = _factory.Services.CreateAsyncScope();
        var dispatch = worker.ServiceProvider.GetRequiredService<DispatchPlatformOutbox>();
        await using (var claim = await db.Database.BeginTransactionAsync())
        {
            await db.Database.ExecuteSqlAsync($"SELECT id FROM platform.outbox_messages WHERE id = {locked.Id} FOR UPDATE");
            using var timeout = new CancellationTokenSource(TimeSpan.FromSeconds(5));
            await dispatch.ExecuteAsync(timeout.Token);
            Assert.Equal(0, await AttemptsAsync(locked));
            Assert.Equal(1, await AttemptsAsync(other));
            await claim.RollbackAsync();
        }

        await dispatch.ExecuteAsync();
        Assert.Equal(1, await AttemptsAsync(locked));
        Assert.False(await store.InboxContainsAsync(locked.EventId));

        Task<int> AttemptsAsync(PlatformOutboxMessage message) =>
            db.PlatformOutboxMessages.Where(x => x.Id == message.Id).Select(x => x.AttemptCount).SingleAsync();
    }

    private static PlatformOutboxMessage OutboxEvent(string type) =>
        new(Guid.NewGuid(), "PersonalOrganizationConnectionBlock", Guid.NewGuid(), type, Guid.NewGuid(),
            "{}", PlatformOutboxStatuses.Pending, 0, null, DateTimeOffset.UnixEpoch, null, null);
}
