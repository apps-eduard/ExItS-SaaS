using Npgsql;

namespace ExItS.Consumer.Infrastructure.Persistence;

public sealed record ConsumerProvisionedDatabase(
    string DatabaseName,
    string OwnerRole,
    string AppRole,
    string OwnerConnectionString,
    string AppConnectionString);

/// <summary>
/// Isolated Consumer database provisioning. Refuses Local Validation and fast-local ports.
/// Passwords are caller-supplied and never logged.
/// </summary>
public static class ConsumerDatabaseProvisioning
{
    public const string DefaultOwnerRole = "exits_consumer_owner";
    public const string DefaultAppRole = "exits_consumer_app";

    public static async Task<ConsumerProvisionedDatabase> ProvisionAsync(
        string adminConnectionString,
        string databaseName,
        string ownerPassword,
        string appPassword,
        string ownerRole = DefaultOwnerRole,
        string appRole = DefaultAppRole,
        CancellationToken cancellationToken = default)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(adminConnectionString);
        ArgumentException.ThrowIfNullOrWhiteSpace(databaseName);
        ArgumentException.ThrowIfNullOrWhiteSpace(ownerPassword);
        ArgumentException.ThrowIfNullOrWhiteSpace(appPassword);
        ConsumerDatabaseTargetGuard.EnsureDisposableOrDesignTarget(adminConnectionString);
        if (databaseName.Contains("platform", StringComparison.OrdinalIgnoreCase)
            || databaseName.Contains("pos", StringComparison.OrdinalIgnoreCase)
            || databaseName.Contains("pinoybusiness", StringComparison.OrdinalIgnoreCase))
        {
            throw new InvalidOperationException("Consumer provisioning must not create Platform or POS databases.");
        }

        var admin = new NpgsqlConnectionStringBuilder(adminConnectionString);
        await EnsureRoleAsync(adminConnectionString, ownerRole, ownerPassword, cancellationToken).ConfigureAwait(false);
        await EnsureRoleAsync(adminConnectionString, appRole, appPassword, cancellationToken).ConfigureAwait(false);
        await EnsureDatabaseAsync(adminConnectionString, databaseName, ownerRole, appRole, cancellationToken).ConfigureAwait(false);

        var ownerCs = BuildRoleConnectionString(admin, databaseName, ownerRole, ownerPassword);
        var appCs = BuildRoleConnectionString(admin, databaseName, appRole, appPassword);
        await PrepareSchemaPrivilegesAsync(ownerCs, appRole, cancellationToken).ConfigureAwait(false);

        return new ConsumerProvisionedDatabase(databaseName, ownerRole, appRole, ownerCs, appCs);
    }

    public static async Task GrantAppDmlAsync(
        string ownerConnectionString,
        string appRole = DefaultAppRole,
        CancellationToken cancellationToken = default)
    {
        await using var connection = new NpgsqlConnection(ownerConnectionString);
        await connection.OpenAsync(cancellationToken).ConfigureAwait(false);
        await using var cmd = connection.CreateCommand();
        cmd.CommandText =
            $"""
             GRANT USAGE ON SCHEMA {QuoteIdent(ConsumerDbContext.SchemaName)} TO {QuoteIdent(appRole)};
             GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA {QuoteIdent(ConsumerDbContext.SchemaName)} TO {QuoteIdent(appRole)};
             GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA {QuoteIdent(ConsumerDbContext.SchemaName)} TO {QuoteIdent(appRole)};
             ALTER DEFAULT PRIVILEGES IN SCHEMA {QuoteIdent(ConsumerDbContext.SchemaName)}
               GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO {QuoteIdent(appRole)};
             REVOKE CREATE ON SCHEMA {QuoteIdent(ConsumerDbContext.SchemaName)} FROM {QuoteIdent(appRole)};
             """;
        await cmd.ExecuteNonQueryAsync(cancellationToken).ConfigureAwait(false);
    }

    private static async Task EnsureRoleAsync(
        string adminConnectionString,
        string role,
        string password,
        CancellationToken cancellationToken)
    {
        await using var connection = new NpgsqlConnection(adminConnectionString);
        await connection.OpenAsync(cancellationToken).ConfigureAwait(false);
        await using var exists = connection.CreateCommand();
        exists.CommandText = "SELECT 1 FROM pg_roles WHERE rolname = @role;";
        exists.Parameters.AddWithValue("role", role);
        var found = await exists.ExecuteScalarAsync(cancellationToken).ConfigureAwait(false);
        await using var cmd = connection.CreateCommand();
        if (found is null)
        {
            cmd.CommandText = $"CREATE ROLE {QuoteIdent(role)} LOGIN PASSWORD {QuoteLiteral(password)} NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT;";
        }
        else
        {
            cmd.CommandText = $"ALTER ROLE {QuoteIdent(role)} LOGIN PASSWORD {QuoteLiteral(password)} NOSUPERUSER NOCREATEDB NOCREATEROLE;";
        }

        await cmd.ExecuteNonQueryAsync(cancellationToken).ConfigureAwait(false);
    }

    private static async Task EnsureDatabaseAsync(
        string adminConnectionString,
        string databaseName,
        string ownerRole,
        string appRole,
        CancellationToken cancellationToken)
    {
        await using var connection = new NpgsqlConnection(adminConnectionString);
        await connection.OpenAsync(cancellationToken).ConfigureAwait(false);
        await using var exists = connection.CreateCommand();
        exists.CommandText = "SELECT 1 FROM pg_database WHERE datname = @name;";
        exists.Parameters.AddWithValue("name", databaseName);
        var found = await exists.ExecuteScalarAsync(cancellationToken).ConfigureAwait(false);
        if (found is null)
        {
            await using var cmd = connection.CreateCommand();
            cmd.CommandText = $"CREATE DATABASE {QuoteIdent(databaseName)} OWNER {QuoteIdent(ownerRole)};";
            await cmd.ExecuteNonQueryAsync(cancellationToken).ConfigureAwait(false);
        }

        await using var revoke = connection.CreateCommand();
        revoke.CommandText = $"REVOKE ALL ON DATABASE {QuoteIdent(databaseName)} FROM PUBLIC;";
        await revoke.ExecuteNonQueryAsync(cancellationToken).ConfigureAwait(false);

        await using var grant = connection.CreateCommand();
        grant.CommandText =
            $"""
             GRANT CONNECT, TEMPORARY ON DATABASE {QuoteIdent(databaseName)} TO {QuoteIdent(ownerRole)};
             GRANT CONNECT ON DATABASE {QuoteIdent(databaseName)} TO {QuoteIdent(appRole)};
             """;
        await grant.ExecuteNonQueryAsync(cancellationToken).ConfigureAwait(false);
    }

    private static async Task PrepareSchemaPrivilegesAsync(
        string ownerConnectionString,
        string appRole,
        CancellationToken cancellationToken)
    {
        await using var connection = new NpgsqlConnection(ownerConnectionString);
        await connection.OpenAsync(cancellationToken).ConfigureAwait(false);
        await using var cmd = connection.CreateCommand();
        cmd.CommandText =
            $"""
             CREATE SCHEMA IF NOT EXISTS {QuoteIdent(ConsumerDbContext.SchemaName)};
             GRANT USAGE ON SCHEMA {QuoteIdent(ConsumerDbContext.SchemaName)} TO {QuoteIdent(appRole)};
             REVOKE CREATE ON SCHEMA {QuoteIdent(ConsumerDbContext.SchemaName)} FROM {QuoteIdent(appRole)};
             REVOKE CREATE ON SCHEMA public FROM {QuoteIdent(appRole)};
             """;
        await cmd.ExecuteNonQueryAsync(cancellationToken).ConfigureAwait(false);
    }

    private static string BuildRoleConnectionString(
        NpgsqlConnectionStringBuilder admin,
        string databaseName,
        string role,
        string password) =>
        new NpgsqlConnectionStringBuilder
        {
            Host = admin.Host,
            Port = admin.Port,
            Database = databaseName,
            Username = role,
            Password = password,
            MaxPoolSize = DependencyInjection.DefaultMaxPoolSize
        }.ConnectionString;

    private static string QuoteIdent(string ident) => "\"" + ident.Replace("\"", "\"\"", StringComparison.Ordinal) + "\"";

    private static string QuoteLiteral(string value) => "'" + value.Replace("'", "''", StringComparison.Ordinal) + "'";
}
