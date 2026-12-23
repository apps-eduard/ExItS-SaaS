using ExItS.PinoyBusinessPOS.Application.Abstractions;

namespace ExItS.PinoyBusinessPOS.Application.Offline;

/// <summary>
/// Truthful connectivity and session-access status resolver for shared POS API clients.
/// </summary>
public sealed class PosSyncStatusService : IPosSyncStatusService, IDisposable
{
    private readonly IConnectivityService _connectivity;
    private readonly IProtectedShellAccessPolicy _accessPolicy;
    private ConnectivityStatus _connectivityStatus = ConnectivityStatus.Unknown;
    private bool _reconnectRequired;
    private bool _recoveryRequired;
    private bool? _apiReachable;

    public PosSyncStatusService(
        IConnectivityService connectivity,
        IProtectedShellAccessPolicy accessPolicy)
    {
        _connectivity = connectivity;
        _accessPolicy = accessPolicy;
        _connectivity.ConnectivityChanged += OnConnectivityChanged;
        Current = new PosSyncStatusSnapshot(PosSyncStatusKind.Offline);
    }

    public PosSyncStatusSnapshot Current { get; private set; }

    public event Func<Task>? Changed;

    public async Task InitializeAsync(CancellationToken ct = default)
    {
        _connectivityStatus = await _connectivity.IsConnectedAsync(ct).ConfigureAwait(false)
            ? ConnectivityStatus.Online
            : ConnectivityStatus.Offline;
        Recompute();
        await NotifyAsync().ConfigureAwait(false);
    }

    public void SetReconnectRequired(bool required)
    {
        if (_reconnectRequired == required)
        {
            return;
        }

        _reconnectRequired = required;
        Refresh();
    }

    public void SetRecoveryRequired(bool required)
    {
        if (_recoveryRequired == required)
        {
            return;
        }

        _recoveryRequired = required;
        Refresh();
    }

    public void NotifyApiReachability(bool reachable)
    {
        if (_apiReachable == reachable)
        {
            return;
        }

        _apiReachable = reachable;
        Refresh();
    }

    public void Refresh()
    {
        _ = RefreshAsync();
    }

    private async Task RefreshAsync()
    {
        var previous = Current;
        Recompute();
        if (previous == Current)
        {
            return;
        }

        await NotifyAsync().ConfigureAwait(false);
    }

    private void Recompute()
    {
        if (_reconnectRequired || _accessPolicy.RequiresReconnectToVerifyAccess)
        {
            Current = new PosSyncStatusSnapshot(PosSyncStatusKind.ReconnectRequired, SafeDetailKey: "SyncStatus_Reconnect");
            return;
        }

        if (_recoveryRequired)
        {
            Current = new PosSyncStatusSnapshot(
                PosSyncStatusKind.RecoveryRequired,
                SafeDetailKey: "SyncStatus_KeyUnavailable");
            return;
        }

        Current = IsEffectivelyOnline()
            ? new PosSyncStatusSnapshot(PosSyncStatusKind.Online)
            : new PosSyncStatusSnapshot(PosSyncStatusKind.Offline);
    }

    private bool IsEffectivelyOnline() =>
        _connectivityStatus == ConnectivityStatus.Online && _apiReachable != false;

    private async void OnConnectivityChanged(object? sender, ConnectivityStatus status)
    {
        _connectivityStatus = status;
        Recompute();
        await NotifyAsync().ConfigureAwait(false);
    }

    private async Task NotifyAsync()
    {
        if (Changed is not null)
        {
            await Changed.Invoke().ConfigureAwait(false);
        }
    }

    public void Dispose()
    {
        _connectivity.ConnectivityChanged -= OnConnectivityChanged;
    }
}
