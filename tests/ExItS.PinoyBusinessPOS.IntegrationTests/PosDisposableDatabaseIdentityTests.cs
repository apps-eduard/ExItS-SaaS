using ExItS.PinoyBusinessPOS.Api.Common;
using Npgsql;
using Testcontainers.PostgreSql;

namespace ExItS.PinoyBusinessPOS.IntegrationTests;

/// <summary>
/// R-176: the POS API accepts a disposable isolated-stack database only when the server itself carries the
/// declared container and ownership marker and the declared owner.
/// </summary>
public sealed class PosDisposableDatabaseIdentityTests : IAsyncLifetime
{
    private const string Owner = "exits_isolated";
    private const string Database = "exits_pos_isolated";
    private const string OwnerPassword = "isolatedOwnerPassword1";
    private const string Marker = "Abcdefghijklmnopqrstuvwxyz012345";

    private readonly PostgreSqlContainer _container = new PostgreSqlBuilder()
        .WithImage("postgres:18")
        .Build();

    private string _adminConnectionString = string.Empty;

    public async Task InitializeAsync()
    {
        await _container.StartAsync().ConfigureAwait(false);
        _adminConnectionString = _container.GetConnectionString();
        IsolatedPosMigrationDatabase.EnsureDisposableTarget(_adminConnectionString);

        await ExecuteAsync(_adminConnectionString, $"CREATE ROLE {Owner} LOGIN PASSWORD '{OwnerPassword}';").ConfigureAwait(false);
        await ExecuteAsync(_adminConnectionString, $"CREATE DATABASE {Database} OWNER {Owner};").ConfigureAwait(false);
        await ExecuteAsync(_adminConnectionString, "CREATE DATABASE unmarked_isolated OWNER " + Owner + ";").ConfigureAwait(false);
        await SetMarkerAsync(PosDisposableDatabaseGuard.BuildMarker(_container.Id, Marker)).ConfigureAwait(false);
    }

    public async Task DisposeAsync() => await _container.DisposeAsync().ConfigureAwait(false);

    [Fact]
    public void Accepts_the_declared_container_owner_and_marker()
    {
        Assert.Null(Record.Exception(() => PosDisposableDatabaseGuard.VerifyDatabaseIdentityOrThrow(Options(), OwnerConnection(Database))));
    }

    [Fact]
    public void Refuses_a_different_ownership_marker()
    {
        var exception = Assert.Throws<InvalidOperationException>(() =>
            PosDisposableDatabaseGuard.VerifyDatabaseIdentityOrThrow(
                Options(marker: "Zyxwvutsrqponmlkjihgfedcba987654"), OwnerConnection(Database)));
        Assert.Contains("marker", exception.Message, StringComparison.Ordinal);
    }

    [Fact]
    public void Refuses_a_different_container_identity()
    {
        var otherContainer = new string('f', 64);
        Assert.Throws<InvalidOperationException>(() =>
            PosDisposableDatabaseGuard.VerifyDatabaseIdentityOrThrow(Options(containerId: otherContainer), OwnerConnection(Database)));
    }

    [Fact]
    public void Refuses_a_database_without_a_marker()
    {
        Assert.Throws<InvalidOperationException>(() =>
            PosDisposableDatabaseGuard.VerifyDatabaseIdentityOrThrow(Options(database: "unmarked_isolated"), OwnerConnection("unmarked_isolated")));
    }

    [Fact]
    public void Refuses_a_database_with_a_different_owner()
    {
        var exception = Assert.Throws<InvalidOperationException>(() =>
            PosDisposableDatabaseGuard.VerifyDatabaseIdentityOrThrow(Options(owner: "someone_else"), OwnerConnection(Database)));
        Assert.Contains("owned", exception.Message, StringComparison.Ordinal);
    }

    [Fact]
    public void Refuses_when_connected_to_a_database_other_than_the_declared_one()
    {
        Assert.Throws<InvalidOperationException>(() =>
            PosDisposableDatabaseGuard.VerifyDatabaseIdentityOrThrow(Options(), OwnerConnection("unmarked_isolated")));
    }

    [Fact]
    public void Refuses_an_unreachable_database()
    {
        var unreachable = new NpgsqlConnectionStringBuilder(OwnerConnection(Database)) { Port = 1, Timeout = 2 }.ConnectionString;
        var exception = Assert.Throws<InvalidOperationException>(() =>
            PosDisposableDatabaseGuard.VerifyDatabaseIdentityOrThrow(Options(), unreachable));
        Assert.Contains("unreachable", exception.Message, StringComparison.Ordinal);
    }

    private PosDisposableDatabaseOptions Options(
        string? containerId = null,
        string marker = Marker,
        string owner = Owner,
        string database = Database) =>
        new(true, containerId ?? _container.Id, marker, _container.GetMappedPublicPort(5432), database, owner);

    private string OwnerConnection(string database) =>
        new NpgsqlConnectionStringBuilder(_adminConnectionString)
        {
            Database = database,
            Username = Owner,
            Password = OwnerPassword,
            Pooling = false,
        }.ConnectionString;

    private async Task SetMarkerAsync(string marker)
    {
        var escaped = marker.Replace("'", "''", StringComparison.Ordinal);
        await ExecuteAsync(_adminConnectionString, $"COMMENT ON DATABASE {Database} IS '{escaped}';").ConfigureAwait(false);
    }

    private static async Task ExecuteAsync(string connectionString, string sql)
    {
        await using var connection = new NpgsqlConnection(connectionString);
        await connection.OpenAsync().ConfigureAwait(false);
        await using var command = connection.CreateCommand();
        command.CommandText = sql;
        await command.ExecuteNonQueryAsync().ConfigureAwait(false);
    }
}
