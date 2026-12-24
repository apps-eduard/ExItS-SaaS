namespace ExItS.Consumer.Infrastructure.Identity;

/// <summary>
/// B7.1 identity and deletion contracts. B7.3 enforces write-time identity checks on the
/// dedicated Consumer API host. Platform Personal runtime remains until authorized cutover.
/// Deletion, retention, and CASCADE replacement remain mandatory cutover gates.
/// </summary>
public static class ConsumerRuntimeImplementationGates
{
    public static IReadOnlyList<string> MandatoryBeforeConsumerRuntime { get; } =
    [
        "A dedicated Consumer API host must call ConsumerIdentityLifecycle.ValidateWrite on every Consumer write.",
        "Consumer must introspect Platform identity snapshots over a service contract and must not open ExItS_Platform.",
        "Disabled Personal identities, Organization staff, Platform identities, and HomeOrganizationId-bound identities must be rejected at runtime.",
        "Platform identity disable/delete must emit a lifecycle event; Consumer must apply retention without a cross-database cascade.",
        "Former Cascade columns require Consumer cleanup jobs. Former Restrict ledger rows require an explicit erasure workflow.",
        "Former SetNull optional identity columns must be cleared by Consumer, not by a Platform foreign key.",
        "POS must continue to tolerate a missing Personal public id.",
        "Per-database purge must replace the current Platform platform_users CASCADE helper."
    ];
}
