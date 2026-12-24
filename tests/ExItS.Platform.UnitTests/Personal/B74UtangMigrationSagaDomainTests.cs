using ExItS.Platform.Domain.Common;
using ExItS.Platform.Domain.Identity;
using ExItS.Platform.Domain.Organizations;
using ExItS.Platform.Domain.Personal;

namespace ExItS.Platform.UnitTests.Personal;

public sealed class B74UtangMigrationSagaDomainTests
{
    private static readonly DateTimeOffset Utc = new(2026, 12, 24, 12, 0, 0, TimeSpan.Zero);

    [Fact]
    public void Saga_advances_through_frozen_durable_states()
    {
        var batch = CreatePreview();
        batch.AcceptExecute();
        Assert.Equal(PersonalUtangMigrationBatchStatus.ExecuteAccepted, batch.Status);
        batch.MarkDestinationCommitted();
        Assert.Equal(PersonalUtangMigrationBatchStatus.DestinationCommitted, batch.Status);
        batch.MarkSourceDispositionApplied();
        Assert.Equal(PersonalUtangMigrationBatchStatus.SourceDispositionApplied, batch.Status);
        batch.MarkExecuted(Utc);
        Assert.Equal(PersonalUtangMigrationBatchStatus.Executed, batch.Status);
        Assert.True(batch.IsTerminalSuccess);
    }

    [Fact]
    public void Manual_reconcile_does_not_allow_executed_overwrite()
    {
        var batch = CreatePreview();
        batch.AcceptExecute();
        batch.MarkNeedsManualReconcile();
        Assert.Equal(PersonalUtangMigrationBatchStatus.NeedsManualReconcile, batch.Status);

        var executed = CreatePreview();
        executed.AcceptExecute();
        executed.MarkDestinationCommitted();
        executed.MarkSourceDispositionApplied();
        executed.MarkExecuted(Utc);
        var ex = Assert.Throws<DomainException>(() => executed.MarkNeedsManualReconcile());
        Assert.Equal(DomainErrorCodes.InvalidPersonalUtangMigrationStatusTransition, ex.ErrorCode);
    }

    private static PersonalUtangMigrationBatch CreatePreview() =>
        PersonalUtangMigrationBatch.CreatePreview(
            PlatformUserId.New(),
            PlatformOrganizationId.New(),
            "pinoy-business-pos",
            Utc,
            includeContact: true,
            includeOpeningBalance: true,
            includeSelectedHistory: false,
            includeDueDatesAndNotes: true,
            PersonalUtangSourceDisposition.Archive,
            linkedParticipantConsentAcknowledged: false,
            Utc);
}
