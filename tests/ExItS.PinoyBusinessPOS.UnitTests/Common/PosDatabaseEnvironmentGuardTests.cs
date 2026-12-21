using ExItS.PinoyBusinessPOS.Api.Common;
using Microsoft.AspNetCore.Builder;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Hosting;

namespace ExItS.PinoyBusinessPOS.UnitTests.Common;

/// <summary>
/// Local Validation and disposable isolated-stack database targeting (R-176).
/// </summary>
public sealed class PosDatabaseEnvironmentGuardTests
{
    private const string ContainerId = "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";
    private const string Marker = "Abcdefghijklmnopqrstuvwxyz012345";
    private const string Disposable = "Host=127.0.0.1;Port=25571;Database=exits_pos_isolated;Username=exits_isolated;Password=x";

    private static PosDisposableDatabaseOptions Options(
        int port = 25571,
        string database = "exits_pos_isolated",
        string owner = "exits_isolated",
        string containerId = ContainerId,
        string marker = Marker) =>
        new(true, containerId, marker, port, database, owner);

    [Theory]
    [InlineData("Host=127.0.0.1;Port=15534;Database=exits_pos;Username=pos;Password=x")]
    [InlineData("Host=localhost;Port=15534;Database=exits_pos;Username=pos;Password=x")]
    [InlineData("Host=pos-db;Port=5432;Database=exits_pos;Username=pos;Password=x")]
    public void Local_validation_accepts_its_shared_database_and_the_docker_profile(string connectionString)
    {
        Assert.Null(Record.Exception(() => PosProductionSecurityGuard.AssertLocalValidationDatabasePortOrThrow(connectionString)));
    }

    [Theory]
    [InlineData("Host=127.1;Port=25571;Database=exits_pos_isolated;Username=exits_isolated;Password=x")]
    [InlineData("Host=127.0.0.2;Port=25571;Database=exits_pos;Username=pos;Password=x")]
    [InlineData("Host=::1;Port=25571;Database=exits_pos;Username=pos;Password=x")]
    [InlineData("Host=LOCALHOST;Port=25571;Database=exits_pos;Username=pos;Password=x")]
    [InlineData("Host=127.0.0.1;Database=exits_pos;Username=pos;Password=x")]
    [InlineData("Host=pos-db,127.1;Port=25571;Database=exits_pos;Username=pos;Password=x")]
    [InlineData("Host=127.0.0.1;Port=5434;Database=exits_pos;Username=pos;Password=x")]
    public void Local_validation_refuses_every_other_loopback_target_including_the_former_127_1_workaround(string connectionString)
    {
        Assert.Throws<InvalidOperationException>(
            () => PosProductionSecurityGuard.AssertLocalValidationDatabasePortOrThrow(connectionString));
    }

    [Fact]
    public void Disposable_configuration_accepts_a_matching_declared_target()
    {
        Assert.Null(Record.Exception(() => PosDisposableDatabaseGuard.ValidateConfigurationOrThrow(Options(), Disposable)));
    }

    [Theory]
    [InlineData("Host=127.1;Port=25571;Database=exits_pos_isolated;Username=exits_isolated;Password=x")]
    [InlineData("Host=127.0.0.1,localhost;Port=25571;Database=exits_pos_isolated;Username=exits_isolated;Password=x")]
    [InlineData("Host=db.internal;Port=25571;Database=exits_pos_isolated;Username=exits_isolated;Password=x")]
    [InlineData("Host=127.0.0.1;Port=25572;Database=exits_pos_isolated;Username=exits_isolated;Password=x")]
    [InlineData("Host=127.0.0.1;Port=25571;Database=exits_pos;Username=exits_isolated;Password=x")]
    [InlineData("Host=127.0.0.1;Port=25571;Database=exits_pos_isolated;Username=postgres;Password=x")]
    [InlineData("not a connection string")]
    public void Disposable_configuration_refuses_ambiguous_or_mismatched_targets(string connectionString)
    {
        Assert.Throws<InvalidOperationException>(
            () => PosDisposableDatabaseGuard.ValidateConfigurationOrThrow(Options(), connectionString));
    }

    [Theory]
    [InlineData(15534)]
    [InlineData(15533)]
    [InlineData(5434)]
    [InlineData(5432)]
    [InlineData(80)]
    public void Disposable_configuration_refuses_shared_and_reserved_ports(int port)
    {
        var connectionString = $"Host=127.0.0.1;Port={port};Database=exits_pos_isolated;Username=exits_isolated;Password=x";
        Assert.Throws<InvalidOperationException>(
            () => PosDisposableDatabaseGuard.ValidateConfigurationOrThrow(Options(port: port), connectionString));
    }

    [Theory]
    [InlineData("exits_pos")]
    [InlineData("ExItS_PinoyBusinessPOS")]
    [InlineData("postgres")]
    public void Disposable_configuration_refuses_shared_database_names(string database)
    {
        var connectionString = $"Host=127.0.0.1;Port=25571;Database={database};Username=exits_isolated;Password=x";
        Assert.Throws<InvalidOperationException>(
            () => PosDisposableDatabaseGuard.ValidateConfigurationOrThrow(Options(database: database), connectionString));
    }

    [Theory]
    [InlineData("", Marker)]
    [InlineData("exits-isolated-stack-pg", Marker)]
    [InlineData(ContainerId, "")]
    [InlineData(ContainerId, "short")]
    public void Disposable_configuration_requires_container_identity_and_marker(string containerId, string marker)
    {
        Assert.Throws<InvalidOperationException>(
            () => PosDisposableDatabaseGuard.ValidateConfigurationOrThrow(
                Options(containerId: containerId, marker: marker), Disposable));
    }

    [Fact]
    public void Disposable_mode_is_refused_in_production()
    {
        var builder = Builder(Environments.Production, localValidation: true);
        var exception = Assert.Throws<InvalidOperationException>(() => PosProductionSecurityGuard.ValidateOrThrow(builder));
        Assert.Contains("DisposableDatabase", exception.Message, StringComparison.Ordinal);
    }

    [Fact]
    public void Disposable_mode_is_refused_without_local_validation()
    {
        var builder = Builder(Environments.Development, localValidation: false);
        var exception = Assert.Throws<InvalidOperationException>(() => PosProductionSecurityGuard.ValidateOrThrow(builder));
        Assert.Contains("DisposableDatabase", exception.Message, StringComparison.Ordinal);
    }

    [Fact]
    public void Disposable_mode_refuses_a_mismatched_target_before_connecting()
    {
        var builder = Builder(
            Environments.Staging,
            localValidation: true,
            connectionString: "Host=127.0.0.1;Port=15534;Database=exits_pos;Username=pos;Password=x");
        var exception = Assert.Throws<InvalidOperationException>(() => PosProductionSecurityGuard.ValidateOrThrow(builder));
        Assert.StartsWith("Refusing the POS database", exception.Message, StringComparison.Ordinal);
    }

    private static WebApplicationBuilder Builder(string environment, bool localValidation, string connectionString = Disposable)
    {
        var builder = WebApplication.CreateBuilder();
        builder.Environment.EnvironmentName = environment;
        builder.Configuration.AddInMemoryCollection(
            new Dictionary<string, string?>(StringComparer.Ordinal)
            {
                ["LocalValidation:Enabled"] = localValidation ? "true" : "false",
                ["ConnectionStrings:PosDatabase"] = connectionString,
                ["DisposableDatabase:Enabled"] = "true",
                ["DisposableDatabase:ContainerId"] = ContainerId,
                ["DisposableDatabase:Marker"] = Marker,
                ["DisposableDatabase:Port"] = "25571",
                ["DisposableDatabase:Database"] = "exits_pos_isolated",
                ["DisposableDatabase:Owner"] = "exits_isolated",
            });
        return builder;
    }
}
