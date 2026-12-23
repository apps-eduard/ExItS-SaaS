using ExItS.PinoyBusinessPOS.Application.Abstractions;
using ExItS.PinoyBusinessPOS.Application.Auth;
using ExItS.PinoyBusinessPOS.Application.Offline;
using ExItS.PinoyBusinessPOS.Application.Support;
using ExItS.PinoyBusinessPOS.Domain.Permissions;

namespace ExItS.PinoyBusinessPOS.UnitTests.Support;

public sealed class SupportDiagnosticsTests
{
    [Fact]
    public async Task Personal_user_can_view_personal_diagnostics_via_service()
    {
        var userId = Guid.NewGuid();
        var profileId = Guid.NewGuid();
        var session = PersonalSession(userId, profileId);
        var personal = new StubProvider(SupportDiagnosticsScope.Personal, SupportDiagnosticsAccessKind.Allowed)
        {
            Snapshot = SamplePersonal(userId, profileId, pending: 2, failed: 1)
        };
        var org = new StubProvider(SupportDiagnosticsScope.Organization, SupportDiagnosticsAccessKind.Forbidden);
        var svc = new SupportDiagnosticsService(new FakeCurrentUser(session), [personal, org]);

        var result = await svc.CaptureForCurrentSessionAsync();

        Assert.Equal(SupportDiagnosticsAccessKind.Allowed, result.Access);
        Assert.Equal(SupportDiagnosticsScope.Personal, result.Snapshot!.Scope);
        Assert.Equal(2, result.Snapshot.PendingSyncCount);
        Assert.Null(result.Snapshot.OrganizationId);
    }

    [Fact]
    public async Task Owner_can_view_organization_diagnostics_via_service()
    {
        var userId = Guid.NewGuid();
        var orgId = Guid.NewGuid();
        var session = OrgSession(userId, orgId);
        var personal = new StubProvider(SupportDiagnosticsScope.Personal, SupportDiagnosticsAccessKind.Forbidden);
        var org = new StubProvider(SupportDiagnosticsScope.Organization, SupportDiagnosticsAccessKind.Allowed)
        {
            Snapshot = SampleOrg(userId, orgId, pending: 5, failed: 3)
        };
        var svc = new SupportDiagnosticsService(new FakeCurrentUser(session), [personal, org]);

        var result = await svc.CaptureForCurrentSessionAsync();

        Assert.Equal(SupportDiagnosticsAccessKind.Allowed, result.Access);
        Assert.Equal(orgId, result.Snapshot!.OrganizationId);
        Assert.Null(result.Snapshot.PersonalProfileId);
    }

    [Fact]
    public void Copied_report_contains_no_secrets()
    {
        var report = SupportDiagnosticsReportFormatter.Format(
            SamplePersonal(Guid.NewGuid(), Guid.NewGuid(), 1, 0));

        Assert.Contains("Scope: Personal", report, StringComparison.Ordinal);
        Assert.DoesNotContain("access_token", report, StringComparison.OrdinalIgnoreCase);
        Assert.DoesNotContain("refresh_token", report, StringComparison.OrdinalIgnoreCase);
        Assert.DoesNotContain("HashBase64", report, StringComparison.OrdinalIgnoreCase);
        Assert.DoesNotContain("Bearer ", report, StringComparison.OrdinalIgnoreCase);
        Assert.DoesNotContain("password=", report, StringComparison.OrdinalIgnoreCase);
        Assert.Contains("omits credentials", report, StringComparison.OrdinalIgnoreCase);
    }

    [Fact]
    public void Public_org_id_extracted_from_staff_username_host()
    {
        Assert.Equal("ORG001842", SupportDiagnosticsPublicIds.TryExtractPublicOrganizationId("maria@ORG001842"));
    }

    [Fact]
    public void Offline_owner_grant_requires_matching_org_and_owner_role()
    {
        var userId = Guid.NewGuid();
        var orgId = Guid.NewGuid();
        var otherOrg = Guid.NewGuid();
        var now = DateTimeOffset.UtcNow;
        var session = OrgSession(userId, orgId);
        var ownerGrant = new OfflineOperatingGrant(
            OfflineOperatingGrant.CurrentSchemaVersion, userId, orgId, "Shop", "device",
            PosRoleCodes.Owner, Array.Empty<string>(), null, "Name", "user", "user@example.com",
            now, now, now.AddDays(1), OfflineGrantScopeKind.Organization,
            BranchId: Guid.NewGuid(), PosDeviceId: Guid.NewGuid());
        var cashierGrant = ownerGrant with { RoleCode = PosRoleCodes.Cashier };

        Assert.True(PlatformOrganizationOwnerProbe.MatchesOfflineOwnerGrant(ownerGrant, session, orgId, now));
        Assert.False(PlatformOrganizationOwnerProbe.MatchesOfflineOwnerGrant(ownerGrant, session, otherOrg, now));
        Assert.False(PlatformOrganizationOwnerProbe.MatchesOfflineOwnerGrant(cashierGrant, session, orgId, now));
    }

    private static AuthSession PersonalSession(Guid userId, Guid? profileId) =>
        new(
            userId, "Pat", "pat", "pat@example.com", null, null,
            DateTimeOffset.UtcNow, DateTimeOffset.UtcNow.AddHours(1),
            false, null, AccountClass: "Personal", AccountProfileId: profileId);

    private static AuthSession OrgSession(Guid userId, Guid orgId) =>
        new(
            userId, "Owner", "owner", "owner@example.com", orgId, "Shop",
            DateTimeOffset.UtcNow, DateTimeOffset.UtcNow.AddHours(1),
            true, null);

    private static SupportDiagnosticsSnapshot SamplePersonal(Guid userId, Guid? profileId, int pending, int failed) =>
        new(
            DateTimeOffset.UtcNow, SupportDiagnosticsScope.Personal, "Offline", "abcd1234…", "1.0+1",
            "Healthy", 6, DateTimeOffset.UtcNow, pending, failed, "Personal · valid · unlocked",
            DateTimeOffset.UtcNow.AddDays(1), true, DateTimeOffset.UtcNow, userId, profileId,
            null, null, null, null);

    private static SupportDiagnosticsSnapshot SampleOrg(Guid userId, Guid orgId, int pending, int failed) =>
        new(
            DateTimeOffset.UtcNow, SupportDiagnosticsScope.Organization, "Online", "abcd1234…", "1.0+1",
            "Healthy", 6, DateTimeOffset.UtcNow, pending, failed, "Organization · valid · unlocked",
            DateTimeOffset.UtcNow.AddDays(1), true, DateTimeOffset.UtcNow, userId, null,
            orgId, "ORG001842", "Owner", "Shop");

    private sealed class StubProvider(
        SupportDiagnosticsScope scope,
        SupportDiagnosticsAccessKind access) : ISupportDiagnosticsProvider
    {
        public SupportDiagnosticsScope Scope { get; } = scope;
        public SupportDiagnosticsSnapshot? Snapshot { get; init; }

        public Task<SupportDiagnosticsAccessKind> EvaluateAccessAsync(AuthSession? session, CancellationToken ct = default) =>
            Task.FromResult(access);

        public Task<SupportDiagnosticsSnapshot> CaptureAsync(AuthSession session, CancellationToken ct = default) =>
            Task.FromResult(Snapshot ?? SupportDiagnosticsSnapshot.EmptyDenied(Scope, DateTimeOffset.UtcNow));

        public Task RetrySyncAsync(CancellationToken ct = default) => Task.CompletedTask;
    }

    private sealed class FakeCurrentUser(AuthSession? session) : ICurrentUserContext
    {
        public AuthSession? Session { get; private set; } = session;
        public bool IsAuthenticated => Session is not null;
        public bool HasPosAccess => Session?.HasPosAccess == true;
        public event Func<Task>? Changed
        {
            add { }
            remove { }
        }
        public void Set(AuthSession? s) => Session = s;
        public void Clear() => Session = null;
    }
}
