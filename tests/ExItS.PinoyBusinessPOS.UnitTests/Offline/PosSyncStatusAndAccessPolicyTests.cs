using ExItS.PinoyBusinessPOS.Application.Abstractions;
using ExItS.PinoyBusinessPOS.Application.Auth;
using ExItS.PinoyBusinessPOS.Application.Offline;

namespace ExItS.PinoyBusinessPOS.UnitTests.Offline;

public sealed class PosSyncStatusAndAccessPolicyTests
{
    [Fact]
    public async Task Sync_status_maps_online_and_offline()
    {
        var connectivity = new FakeConnectivity(online: true);
        var current = new CurrentUserContext();
        var policy = new ProtectedShellAccessPolicy(current, connectivity);
        await policy.InitializeAsync();
        var sync = new PosSyncStatusService(connectivity, policy);
        await sync.InitializeAsync();

        Assert.Equal(PosSyncStatusKind.Online, sync.Current.Kind);
        Assert.Null(sync.Current.PendingCount);
        Assert.Null(sync.Current.LastSyncedAtUtc);

        connectivity.SetOnline(false);
        await Task.Delay(10);
        Assert.Equal(PosSyncStatusKind.Offline, sync.Current.Kind);
        Assert.NotEqual(PosSyncStatusKind.PendingSync, sync.Current.Kind);
        Assert.NotEqual(PosSyncStatusKind.Syncing, sync.Current.Kind);
        Assert.NotEqual(PosSyncStatusKind.SyncFailed, sync.Current.Kind);
        Assert.NotEqual(PosSyncStatusKind.LastSynced, sync.Current.Kind);
    }

    [Fact]
    public async Task Reconnect_required_when_authenticated_offline()
    {
        var connectivity = new FakeConnectivity(online: false);
        var current = new CurrentUserContext();
        current.Set(new AuthSession(
            Guid.NewGuid(), "User", "user", "u@example.com",
            Guid.NewGuid(), "Org",
            DateTimeOffset.UtcNow, DateTimeOffset.UtcNow.AddHours(1),
            HasPosAccess: true, AccessReasonCode: "allowed"));

        var policy = new ProtectedShellAccessPolicy(current, connectivity);
        await policy.InitializeAsync();

        Assert.True(policy.RequiresReconnectToVerifyAccess);
        Assert.False(policy.CanEnterProtectedShell);

        var sync = new PosSyncStatusService(connectivity, policy);
        await sync.InitializeAsync();
        Assert.Equal(PosSyncStatusKind.ReconnectRequired, sync.Current.Kind);
    }

    [Fact]
    public async Task Protected_shell_requires_online_validated_access()
    {
        var connectivity = new FakeConnectivity(online: true);
        var current = new CurrentUserContext();
        var policy = new ProtectedShellAccessPolicy(current, connectivity);
        await policy.InitializeAsync();
        Assert.False(policy.CanEnterProtectedShell);

        current.Set(new AuthSession(
            Guid.NewGuid(), "User", "user", "u@example.com",
            Guid.NewGuid(), "Org",
            DateTimeOffset.UtcNow, DateTimeOffset.UtcNow.AddHours(1),
            HasPosAccess: true, AccessReasonCode: "allowed"));

        Assert.True(policy.CanEnterProtectedShell);
        Assert.False(policy.RequiresReconnectToVerifyAccess);
    }

    [Fact]
    public void NotifySessionAccessChanged_rearms_shell_after_clear_without_initialize()
    {
        var connectivity = new FakeConnectivity(online: true);
        var current = new CurrentUserContext();
        var policy = new ProtectedShellAccessPolicy(current, connectivity);
        policy.ClearProcessValidation();

        current.Set(new AuthSession(
            Guid.NewGuid(), "User", "user", "u@example.com",
            Guid.NewGuid(), "Org",
            DateTimeOffset.UtcNow, DateTimeOffset.UtcNow.AddHours(1),
            HasPosAccess: true, AccessReasonCode: "allowed"));

        Assert.False(policy.CanEnterProtectedShell);

        policy.NotifySessionAccessChanged();

        Assert.True(policy.CanEnterProtectedShell);
        Assert.False(policy.RequiresReconnectToVerifyAccess);
    }

    [Fact]
    public async Task Continuous_session_allows_offline_shell_after_online_validation()
    {
        var connectivity = new FakeConnectivity(online: true);
        var current = new CurrentUserContext();
        current.Set(new AuthSession(
            Guid.NewGuid(), "User", "user", "u@example.com",
            Guid.NewGuid(), "Org",
            DateTimeOffset.UtcNow, DateTimeOffset.UtcNow.AddHours(1),
            HasPosAccess: true, AccessReasonCode: "allowed"));

        var policy = new ProtectedShellAccessPolicy(current, connectivity);
        await policy.InitializeAsync();

        Assert.True(policy.CanEnterProtectedShell);
        Assert.True(policy.AllowsOfflineMutation);
        Assert.False(policy.RequiresReconnectToVerifyAccess);

        connectivity.SetOnline(false);
        await Task.Delay(10);

        Assert.True(policy.CanEnterProtectedShell);
        Assert.True(policy.AllowsOfflineMutation);
        Assert.False(policy.RequiresReconnectToVerifyAccess);
    }

    [Fact]
    public async Task RecoveryRequired_via_SetRecoveryRequired_uses_KeyUnavailable_detail()
    {
        var connectivity = new FakeConnectivity(online: true);
        var current = new CurrentUserContext();
        current.Set(CreateSession());
        var policy = new ProtectedShellAccessPolicy(current, connectivity);
        await policy.InitializeAsync();
        var sync = new PosSyncStatusService(connectivity, policy);
        await sync.InitializeAsync();

        Assert.Equal(PosSyncStatusKind.Online, sync.Current.Kind);

        sync.SetRecoveryRequired(true);
        await Task.Delay(20);

        Assert.Equal(PosSyncStatusKind.RecoveryRequired, sync.Current.Kind);
        Assert.Equal("SyncStatus_KeyUnavailable", sync.Current.SafeDetailKey);
    }

    [Fact]
    public async Task Reconnect_wins_over_SetRecoveryRequired_key_flag()
    {
        var connectivity = new FakeConnectivity(online: true);
        var current = new CurrentUserContext();
        current.Set(CreateSession());
        var policy = new ProtectedShellAccessPolicy(current, connectivity);
        await policy.InitializeAsync();
        var sync = new PosSyncStatusService(connectivity, policy);
        await sync.InitializeAsync();

        sync.SetRecoveryRequired(true);
        await Task.Delay(20);
        Assert.Equal(PosSyncStatusKind.RecoveryRequired, sync.Current.Kind);

        sync.SetReconnectRequired(true);
        await Task.Delay(20);
        Assert.Equal(PosSyncStatusKind.ReconnectRequired, sync.Current.Kind);
    }

    [Fact]
    public async Task Api_unreachable_shows_offline_even_when_device_network_is_up()
    {
        var connectivity = new FakeConnectivity(online: true);
        var current = new CurrentUserContext();
        current.Set(CreateSession());
        var policy = new ProtectedShellAccessPolicy(current, connectivity);
        await policy.InitializeAsync();
        var sync = new PosSyncStatusService(connectivity, policy);
        await sync.InitializeAsync();

        Assert.Equal(PosSyncStatusKind.Online, sync.Current.Kind);

        sync.NotifyApiReachability(false);
        await Task.Delay(20);

        Assert.Equal(PosSyncStatusKind.Offline, sync.Current.Kind);

        sync.NotifyApiReachability(true);
        await Task.Delay(20);

        Assert.Equal(PosSyncStatusKind.Online, sync.Current.Kind);
    }

    private static AuthSession CreateSession() =>
        new(
            Guid.NewGuid(), "User", "user", "u@example.com",
            Guid.NewGuid(), "Org",
            DateTimeOffset.UtcNow, DateTimeOffset.UtcNow.AddHours(1),
            HasPosAccess: true, AccessReasonCode: "allowed");

    private sealed class FakeConnectivity(bool online) : IConnectivityService
    {
        private bool _online = online;

        public event EventHandler<ConnectivityStatus>? ConnectivityChanged;

        public Task<bool> IsConnectedAsync(CancellationToken ct = default) => Task.FromResult(_online);

        public void SetOnline(bool value)
        {
            _online = value;
            ConnectivityChanged?.Invoke(this, value ? ConnectivityStatus.Online : ConnectivityStatus.Offline);
        }
    }
}
