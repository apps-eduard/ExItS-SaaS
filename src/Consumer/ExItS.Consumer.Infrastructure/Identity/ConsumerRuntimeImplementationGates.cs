namespace ExItS.Consumer.Infrastructure.Identity;

/// <summary>
/// Unwired B7.1 identity and deletion contracts. These remain mandatory runtime gates
/// before Consumer API hosting or production cutover. Foundation code does not enforce them.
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
