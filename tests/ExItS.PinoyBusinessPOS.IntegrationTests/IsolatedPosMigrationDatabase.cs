using ExItS.PinoyBusinessPOS.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Testcontainers.PostgreSql;

namespace ExItS.PinoyBusinessPOS.IntegrationTests;

/// <summary>
/// Disposable PostgreSQL for destructive POS migration rollback tests.
/// Never shares the API <see cref="PosPostgreSqlFixture"/> database.
/// </summary>
public sealed class IsolatedPosMigrationDatabase : IAsyncLifetime
{
    private readonly PostgreSqlContainer _container = new PostgreSqlBuilder()
        .WithImage("postgres:18")
        .Build();

    public string ConnectionString { get; private set; } = string.Empty;

    public async Task InitializeAsync()
    {
        await _container.StartAsync().ConfigureAwait(false);
        ConnectionString = _container.GetConnectionString();
        EnsureDisposableTarget(ConnectionString);
    }

    public async Task DisposeAsync() => await _container.DisposeAsync().ConfigureAwait(false);

    public DbContextOptions<PosDbContext> CreateOptions() =>
        new DbContextOptionsBuilder<PosDbContext>()
            .UseNpgsql(ConnectionString)
            .Options;

    public static void EnsureDisposableTarget(string connectionString)
    {
        if (connectionString.Contains("15533", StringComparison.Ordinal)
            || connectionString.Contains("15534", StringComparison.Ordinal))
        {
            throw new InvalidOperationException(
                "Migration tests must not target shared Local Validation or development databases.");
        }
    }
}
