namespace ExItS.Consumer.Infrastructure.Identity;

/// <summary>
/// Identity validation and deletion lifecycle after cross-owner FKs become opaque IDs.
/// Platform remains the identity authority. Consumer never opens the Platform database.
/// </summary>
public static class ConsumerIdentityLifecycle
{
    public const string RequiredAccountClass = "Personal";

    public static ConsumerIdentityValidationResult ValidateWrite(
        Guid identityId,
        ConsumerIdentitySnapshot? snapshot)
    {
        if (identityId == Guid.Empty)
        {
            return ConsumerIdentityValidationResult.Rejected("Identity id is required.");
        }

        if (snapshot is null)
        {
            return ConsumerIdentityValidationResult.Rejected("Platform identity was not found.");
        }

        if (snapshot.IdentityId != identityId)
        {
            return ConsumerIdentityValidationResult.Rejected("Platform identity snapshot does not match the requested id.");
        }

        if (!string.Equals(snapshot.AccountClass, RequiredAccountClass, StringComparison.Ordinal))
        {
            return ConsumerIdentityValidationResult.Rejected("Organization staff and Platform identities cannot own Consumer rows.");
        }

        if (snapshot.HomeOrganizationId is not null)
        {
            return ConsumerIdentityValidationResult.Rejected("Staff identities with HomeOrganizationId cannot own Consumer rows.");
        }

        if (snapshot.IsDisabled)
        {
            return ConsumerIdentityValidationResult.Rejected("Disabled Personal identities cannot receive new Consumer writes.");
        }

        return ConsumerIdentityValidationResult.Accepted();
    }

    public static ConsumerOrganizationValidationResult ValidateOrganization(
        Guid organizationId,
        ConsumerOrganizationSnapshot? snapshot)
    {
        if (organizationId == Guid.Empty)
        {
            return ConsumerOrganizationValidationResult.Rejected("Organization id is required.");
        }

        if (snapshot is null || snapshot.OrganizationId != organizationId)
        {
            return ConsumerOrganizationValidationResult.Rejected("Platform organization was not found.");
        }

        return ConsumerOrganizationValidationResult.Accepted();
    }

    /// <summary>
    /// Platform user deletion no longer cascades into Consumer. Disable login first,
    /// then run an explicit Consumer cleanup or retention job. No silent cascade.
    /// </summary>
    public static IReadOnlyList<string> DeletionLifecycleSteps { get; } =
    [
        "Platform disables or deletes the Personal identity and keeps credentials/sessions on ExItS_Platform.",
        "Platform emits an identity-lifecycle event or command; it does not open ExItS_Consumer.",
        "Consumer validates the event and applies the owner-approved retention policy.",
        "Former Cascade columns are cleaned or anonymized by Consumer jobs, not by a database FK.",
        "Former Restrict columns keep historical ledger rows until an explicit erasure workflow.",
        "Former SetNull columns clear optional linked/resolved/accepted identity ids.",
        "POS continues to tolerate a missing Personal public id."
    ];
}

public sealed record ConsumerIdentitySnapshot(
    Guid IdentityId,
    string AccountClass,
    Guid? HomeOrganizationId,
    bool IsDisabled);

public sealed record ConsumerOrganizationSnapshot(Guid OrganizationId);

public sealed record ConsumerIdentityValidationResult(bool IsAccepted, string? Reason)
{
    public static ConsumerIdentityValidationResult Accepted() => new(true, null);

    public static ConsumerIdentityValidationResult Rejected(string reason) => new(false, reason);
}

public sealed record ConsumerOrganizationValidationResult(bool IsAccepted, string? Reason)
{
    public static ConsumerOrganizationValidationResult Accepted() => new(true, null);

    public static ConsumerOrganizationValidationResult Rejected(string reason) => new(false, reason);
}
