using ExItS.Consumer.Infrastructure;
using ExItS.Consumer.Infrastructure.Persistence;

if (args.Length == 0)
{
    Console.Error.WriteLine("Usage: provision|migrate");
    return 2;
}

try
{
    return args[0].ToLowerInvariant() switch
    {
        "provision" => await ProvisionAsync(),
        "migrate" => await MigrateAsync(),
        _ => Fail("Unknown command.")
    };
}
catch (Exception ex)
{
    Console.Error.WriteLine(ex.Message);
    return 1;
}

static int Fail(string message)
{
    Console.Error.WriteLine(message);
    return 2;
}

static async Task<int> ProvisionAsync()
{
    var admin = RequireEnv("EXITS_CONSUMER_ADMIN_DATABASE");
    var ownerPassword = RequireEnv("EXITS_CONSUMER_OWNER_PASSWORD");
    var appPassword = RequireEnv("EXITS_CONSUMER_APP_PASSWORD");
    var backupPassword = RequireEnv("EXITS_CONSUMER_BACKUP_PASSWORD");
    var databaseName = Environment.GetEnvironmentVariable("EXITS_CONSUMER_DATABASE_NAME") ?? "exits_consumer";

    ConsumerDatabaseTargetGuard.EnsureDisposableOrDesignTarget(admin);
    var provisioned = await ConsumerDatabaseProvisioning.ProvisionAsync(
        admin,
        databaseName,
        ownerPassword,
        appPassword,
        backupPassword);
    Console.WriteLine($"Database={provisioned.DatabaseName}");
    Console.WriteLine($"OwnerRole={provisioned.OwnerRole}");
    Console.WriteLine($"AppRole={provisioned.AppRole}");
    Console.WriteLine($"BackupRole={provisioned.BackupRole}");
    return 0;
}

static async Task<int> MigrateAsync()
{
    var owner = RequireEnv("EXITS_CONSUMER_OWNER_DATABASE");
    ConsumerDatabaseTargetGuard.EnsureDisposableOrDesignTarget(owner);
    await ConsumerDatabaseProvisioning.ApplyMigrationsAsOwnerAsync(owner);
    await ConsumerDatabaseProvisioning.GrantAppDmlAsync(owner);
    await ConsumerDatabaseProvisioning.GrantBackupReadAsync(owner);

    var options = ConsumerPersistence.CreateOptions(owner);
    await using var db = new ConsumerDbContext(options);
    await ConsumerCleanInitialization.SeedKnownFeatureDefinitionsAsync(db, DateTimeOffset.UtcNow);
    Console.WriteLine("MIGRATE_OK");
    return 0;
}

static string RequireEnv(string name)
{
    var value = Environment.GetEnvironmentVariable(name);
    if (string.IsNullOrWhiteSpace(value))
    {
        throw new InvalidOperationException($"Set {name}. Do not commit credentials.");
    }

    return value;
}
