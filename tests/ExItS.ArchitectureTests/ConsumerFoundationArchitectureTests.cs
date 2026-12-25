namespace ExItS.ArchitectureTests;

public sealed class ConsumerFoundationArchitectureTests
{
    private static string RepoRoot()
    {
        var dir = new DirectoryInfo(AppContext.BaseDirectory);
        while (dir is not null)
        {
            if (File.Exists(Path.Combine(dir.FullName, "ExItS.slnx")))
            {
                return dir.FullName;
            }

            dir = dir.Parent;
        }

        throw new InvalidOperationException("Could not locate ExItS.slnx from test base directory.");
    }

    [Fact]
    public void Consumer_persistence_is_independent_and_platform_runtime_still_maps_personal_tables()
    {
        var root = RepoRoot();
        var slnx = File.ReadAllText(Path.Combine(root, "ExItS.slnx"));
        Assert.Contains("ExItS.Consumer.Infrastructure", slnx, StringComparison.Ordinal);
        Assert.Contains("ExItS.Consumer.IntegrationTests", slnx, StringComparison.Ordinal);
        Assert.Contains("ExItS.Consumer.CrossService.IntegrationTests", slnx, StringComparison.Ordinal);

        var consumerCsproj = File.ReadAllText(Path.Combine(root, "src/Consumer/ExItS.Consumer.Infrastructure/ExItS.Consumer.Infrastructure.csproj"));
        Assert.DoesNotContain("ExItS.Platform.Infrastructure", consumerCsproj, StringComparison.Ordinal);
        Assert.DoesNotContain("ExItS.PinoyBusinessPOS.Infrastructure", consumerCsproj, StringComparison.Ordinal);

        var platformApi = File.ReadAllText(Path.Combine(root, "src/Platform/ExItS.Platform.Api/ExItS.Platform.Api.csproj"));
        Assert.DoesNotContain("ExItS.Consumer.Infrastructure", platformApi, StringComparison.Ordinal);

        var pinoyOne = File.ReadAllText(Path.Combine(root, "src/Consumer/PinoyOne/ExItS.PinoyOne.Web/package.json"));
        Assert.DoesNotContain("ExItS.Consumer.Infrastructure", pinoyOne, StringComparison.Ordinal);

        var platformContext = File.ReadAllText(Path.Combine(root, "src/Platform/ExItS.Platform.Infrastructure/Persistence/PlatformDbContext.cs"));
        Assert.Equal(21, CountOccurrences(platformContext, "ToTable(\"personal_"));

        var consumerContext = File.ReadAllText(Path.Combine(root, "src/Consumer/ExItS.Consumer.Infrastructure/Persistence/ConsumerDbContext.cs"));
        Assert.Contains("HasDefaultSchema(SchemaName)", consumerContext, StringComparison.Ordinal);
        Assert.DoesNotContain("PlatformUserRecord", consumerContext, StringComparison.Ordinal);
        Assert.DoesNotContain("HasOne<Organization", consumerContext, StringComparison.Ordinal);
        Assert.Contains("is_deleted = FALSE", consumerContext, StringComparison.Ordinal);

        var migration = File.ReadAllText(Path.Combine(root, "src/Consumer/ExItS.Consumer.Infrastructure/Persistence/Migrations/20261224023402_InitialConsumerBaseline.cs"));
        Assert.Contains("ux_personal_connection_requests_pending_user_pair", migration, StringComparison.Ordinal);
        Assert.DoesNotContain("platform_users", migration, StringComparison.Ordinal);
        Assert.DoesNotContain("principalTable: \"organizations\"", migration, StringComparison.Ordinal);

        var indexMigration = File.ReadAllText(Path.Combine(root, "src/Consumer/ExItS.Consumer.Infrastructure/Persistence/Migrations/20261224082046_AddConsumerSupportingIndexes.cs"));
        Assert.Contains("IX_personal_connection_requests_target_user_identity_id", indexMigration, StringComparison.Ordinal);
        Assert.Contains("IX_personal_contacts_linked_user_identity_id", indexMigration, StringComparison.Ordinal);
        Assert.Contains("IX_personal_contacts_resolved_user_identity_id", indexMigration, StringComparison.Ordinal);
        Assert.Contains("IX_personal_organization_connection_blocks_organization_id", indexMigration, StringComparison.Ordinal);
        Assert.Contains("IX_personal_reminders_created_by_user_identity_id", indexMigration, StringComparison.Ordinal);
        Assert.Contains("ix_personal_shared_utang_prefs_counterparty", indexMigration, StringComparison.Ordinal);
        Assert.Contains("IX_personal_utang_entries_created_by_user_identity_id", indexMigration, StringComparison.Ordinal);
        Assert.Contains("IX_personal_utang_entries_resolved_by_user_identity_id", indexMigration, StringComparison.Ordinal);
        Assert.Contains("IX_personal_utang_invitations_accepted_by_user_identity_id", indexMigration, StringComparison.Ordinal);

        var snapshot = File.ReadAllText(Path.Combine(root, "src/Consumer/ExItS.Consumer.Infrastructure/Persistence/Migrations/ConsumerDbContextModelSnapshot.cs"));
        Assert.Contains("IX_personal_connection_requests_target_user_identity_id", snapshot, StringComparison.Ordinal);
        Assert.Contains("IX_personal_contacts_linked_user_identity_id", snapshot, StringComparison.Ordinal);
        Assert.Contains("IX_personal_contacts_resolved_user_identity_id", snapshot, StringComparison.Ordinal);
        Assert.Contains("IX_personal_organization_connection_blocks_organization_id", snapshot, StringComparison.Ordinal);
        Assert.Contains("IX_personal_reminders_created_by_user_identity_id", snapshot, StringComparison.Ordinal);
        Assert.Contains("ix_personal_shared_utang_prefs_counterparty", snapshot, StringComparison.Ordinal);
        Assert.Contains("IX_personal_utang_entries_created_by_user_identity_id", snapshot, StringComparison.Ordinal);
        Assert.Contains("IX_personal_utang_entries_resolved_by_user_identity_id", snapshot, StringComparison.Ordinal);
        Assert.Contains("IX_personal_utang_invitations_accepted_by_user_identity_id", snapshot, StringComparison.Ordinal);

        var factory = File.ReadAllText(Path.Combine(root, "src/Consumer/ExItS.Consumer.Infrastructure/Persistence/ConsumerDbContextDesignTimeFactory.cs"));
        Assert.DoesNotContain("Port=5434", factory, StringComparison.Ordinal);
        Assert.Contains("EnsureDisposableOrDesignTarget", factory, StringComparison.Ordinal);
        Assert.Contains("Set CONSUMER_DATABASE", factory, StringComparison.Ordinal);

        var gates = File.ReadAllText(Path.Combine(root, "src/Consumer/ExItS.Consumer.Infrastructure/Identity/ConsumerRuntimeImplementationGates.cs"));
        Assert.Contains("ValidateWrite", gates, StringComparison.Ordinal);
        Assert.Contains("must not open ExItS_Platform", gates, StringComparison.Ordinal);
    }

    [Fact]
    public void Pool_budget_and_backup_kind_include_consumer()
    {
        var root = RepoRoot();
        var budget = File.ReadAllText(Path.Combine(root, "src/Consumer/ExItS.Consumer.Infrastructure/ConsumerConnectionPoolBudget.cs"));
        Assert.Contains("PlatformMaxPoolSize = 24", budget, StringComparison.Ordinal);
        Assert.Contains("PosMaxPoolSize = 32", budget, StringComparison.Ordinal);
        Assert.Contains("DefaultMaxPoolSize = 12", File.ReadAllText(Path.Combine(root, "src/Consumer/ExItS.Consumer.Infrastructure/DependencyInjection.cs")), StringComparison.Ordinal);
        Assert.Contains("DefaultMaxPoolSize = 24", File.ReadAllText(Path.Combine(root, "src/Platform/ExItS.Platform.Infrastructure/DependencyInjection.cs")), StringComparison.Ordinal);
        Assert.Contains("DefaultMaxPoolSize = 32", File.ReadAllText(Path.Combine(root, "src/Products/PinoyBusinessPOS/ExItS.PinoyBusinessPOS.Infrastructure/DependencyInjection.cs")), StringComparison.Ordinal);

        var backup = File.ReadAllText(Path.Combine(root, "src/Shared/ExItS.BackupRestore/BackupManifest.cs"));
        Assert.Contains("Consumer = 3", backup, StringComparison.Ordinal);

        var script = File.ReadAllText(Path.Combine(root, "ops/backup/Backup-ExItsDatabase.ps1"));
        Assert.Contains("Consumer", script, StringComparison.Ordinal);
        Assert.Contains("EXITS_CONSUMER_DATABASE", script, StringComparison.Ordinal);
    }

    private static int CountOccurrences(string text, string token)
    {
        var count = 0;
        var index = 0;
        while ((index = text.IndexOf(token, index, StringComparison.Ordinal)) >= 0)
        {
            count++;
            index += token.Length;
        }

        return count;
    }
}
