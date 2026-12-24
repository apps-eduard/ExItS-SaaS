using Microsoft.EntityFrameworkCore;

namespace ExItS.Consumer.Infrastructure.Persistence;

/// <summary>
/// Clean-initialization seed for known Personal feature definitions.
/// Does not copy Local Validation rows. Platform runtime remains the write authority until cutover.
/// </summary>
public static class ConsumerCleanInitialization
{
    public const string DigitalRecordsExtended = "personal-digital-records-extended";
    public const string AdFree = "personal-ad-free";

    public static async Task SeedKnownFeatureDefinitionsAsync(
        ConsumerDbContext db,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken = default)
    {
        await EnsureDefinitionAsync(
            db,
            DigitalRecordsExtended,
            "Digital Records Extended History",
            100,
            utcNow,
            cancellationToken).ConfigureAwait(false);
        await EnsureDefinitionAsync(
            db,
            AdFree,
            "Ad-Free Personal",
            150,
            utcNow,
            cancellationToken).ConfigureAwait(false);
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
    }

    private static async Task EnsureDefinitionAsync(
        ConsumerDbContext db,
        string featureCode,
        string displayName,
        int rewardPointsPrice,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        var existing = await db.PersonalFeatureDefinitions
            .SingleOrDefaultAsync(row => row.FeatureCode == featureCode, cancellationToken)
            .ConfigureAwait(false);
        if (existing is not null)
        {
            return;
        }

        db.PersonalFeatureDefinitions.Add(new PersonalFeatureDefinitionRecord
        {
            FeatureCode = featureCode,
            DisplayName = displayName,
            IsActive = true,
            RewardPointsPrice = rewardPointsPrice,
            DefaultEntitlementDurationDays = null,
            CreatedAtUtc = utcNow,
            UpdatedAtUtc = utcNow
        });
    }
}
