using ExItS.Platform.Domain.Common;
using ExItS.Platform.Domain.Settings;
using ExItS.Platform.Infrastructure;
using ExItS.Platform.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Npgsql;

namespace ExItS.Platform.UnitTests.Settings;

public sealed class PlatformSettingsTests
{
    [Fact]
    public void M31_AUD_01_Platform_infrastructure_applies_explicit_default_pool_budget_for_postgres_100_limit()
    {
        var config = new ConfigurationBuilder()
            .AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["ConnectionStrings:PlatformDatabase"] = "Host=127.0.0.1;Port=5432;Database=exits_platform_test;Username=exits;Password=exits"
            })
            .Build();

        var services = new ServiceCollection();
        services.AddLogging();
        services.AddPlatformPersistence(config);
        using var sp = services.BuildServiceProvider();
        using var scope = sp.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<PlatformDbContext>();
        var csb = new NpgsqlConnectionStringBuilder(db.Database.GetConnectionString()!);

        Assert.Equal(24, csb.MaxPoolSize);

        // Explicit connection-string MaxPoolSize override is preserved.
        var explicitConn = PlatformDependencyInjectionPoolCheck("Host=127.0.0.1;Port=5432;Database=exits_platform_test;Username=exits;Password=exits;MaxPoolSize=16");
        Assert.Equal(16, explicitConn.MaxPoolSize);
    }

    private static NpgsqlConnectionStringBuilder PlatformDependencyInjectionPoolCheck(string connectionString)
    {
        var config = new ConfigurationBuilder()
            .AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["ConnectionStrings:PlatformDatabase"] = connectionString
            })
            .Build();

        var services = new ServiceCollection();
        services.AddLogging();
        services.AddPlatformPersistence(config);
        using var sp = services.BuildServiceProvider();
        using var scope = sp.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<PlatformDbContext>();
        return new NpgsqlConnectionStringBuilder(db.Database.GetConnectionString()!);
    }

    [Fact]
    public void UpdateGeneral_rejects_invalid_support_email()
    {
        var settings = PlatformSettings.CreateDefaults(DateTimeOffset.UtcNow, "actor@test");
        var ex = Assert.Throws<DomainException>(() =>
            settings.UpdateGeneral(
                "ExItS",
                "not-an-email",
                PlatformBrandingDefaults.Empty,
                DateTimeOffset.UtcNow,
                "actor@test",
                expectedVersion: 1));
        Assert.Equal(DomainErrorCodes.InvalidEmail, ex.ErrorCode);
    }

    [Fact]
    public void UpdateRegional_rejects_invalid_currency_code()
    {
        var settings = PlatformSettings.CreateDefaults(DateTimeOffset.UtcNow, "actor@test");
        var ex = Assert.Throws<DomainException>(() =>
            settings.UpdateRegional(
                "UTC",
                "en-US",
                "xx",
                "US",
                null,
                null,
                DateTimeOffset.UtcNow,
                "actor@test",
                expectedVersion: 1));
        Assert.Equal(DomainErrorCodes.InvalidPlatformSettings, ex.ErrorCode);
    }
}
