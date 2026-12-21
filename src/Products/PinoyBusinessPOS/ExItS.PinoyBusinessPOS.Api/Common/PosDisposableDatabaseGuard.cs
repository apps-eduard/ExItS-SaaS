using System.Globalization;
using System.Text.RegularExpressions;
using Npgsql;

namespace ExItS.PinoyBusinessPOS.Api.Common;

/// <summary>
/// Development-only disposable database declared by tools/Start-IsolatedApplicationStack.ps1.
/// Honoured only with LocalValidation:Enabled outside Production.
/// </summary>
internal sealed record PosDisposableDatabaseOptions(
    bool Enabled,
    string? ContainerId,
    string? Marker,
    int Port,
    string? Database,
    string? Owner)
{
    public const string SectionName = "DisposableDatabase";

    public static PosDisposableDatabaseOptions From(IConfiguration configuration)
    {
        var section = configuration.GetSection(SectionName);
        return new PosDisposableDatabaseOptions(
            section.GetValue<bool>("Enabled"),
            section["ContainerId"]?.Trim(),
            section["Marker"]?.Trim(),
            section.GetValue<int>("Port"),
            section["Database"]?.Trim(),
            section["Owner"]?.Trim());
    }
}

/// <summary>
/// Accepts the POS database only when the connection string, the declared disposable database and the
/// database's own ownership marker all agree. Shared Local Validation and development ports, shared
/// database names, superuser logins and ambiguous hosts are refused.
/// </summary>
internal static partial class PosDisposableDatabaseGuard
{
    public const string MarkerPrefix = "exits-disposable-stack:v1";

    private static readonly int[] ReservedPorts = [5432, 5433, 5434, 15533, 15534];

    private static readonly string[] SharedDatabaseNames =
    [
        "exits_pos", "exits_platform", "ExItS_PinoyBusinessPOS", "ExItS_Platform", "postgres", "template0", "template1",
    ];

    public static string BuildMarker(string containerId, string marker) =>
        $"{MarkerPrefix};container={containerId};marker={marker}";

    public static void ValidateConfigurationOrThrow(PosDisposableDatabaseOptions options, string? connectionString)
    {
        if (string.IsNullOrWhiteSpace(options.ContainerId) || !ContainerIdPattern().IsMatch(options.ContainerId))
        {
            throw Refused("DisposableDatabase:ContainerId must be the full 64-character container ID.");
        }

        if (string.IsNullOrWhiteSpace(options.Marker) || !MarkerPattern().IsMatch(options.Marker))
        {
            throw Refused("DisposableDatabase:Marker must be a generated value of at least 32 letters or digits.");
        }

        if (options.Port is < 1024 or > 65535 || ReservedPorts.Contains(options.Port))
        {
            throw Refused($"DisposableDatabase:Port {options.Port.ToString(CultureInfo.InvariantCulture)} is shared or reserved.");
        }

        if (string.IsNullOrWhiteSpace(options.Database)
            || SharedDatabaseNames.Contains(options.Database, StringComparer.OrdinalIgnoreCase))
        {
            throw Refused("DisposableDatabase:Database must name a disposable database, not a shared one.");
        }

        if (string.IsNullOrWhiteSpace(options.Owner)
            || string.Equals(options.Owner, "postgres", StringComparison.OrdinalIgnoreCase))
        {
            throw Refused("DisposableDatabase:Owner must name the disposable database owner, not postgres.");
        }

        NpgsqlConnectionStringBuilder builder;
        try
        {
            builder = new NpgsqlConnectionStringBuilder(connectionString);
        }
        catch (ArgumentException)
        {
            throw Refused("ConnectionStrings:PosDatabase is not a valid PostgreSQL connection string.");
        }

        var host = builder.Host?.Trim();
        if (host is not ("127.0.0.1" or "localhost" or "::1"))
        {
            throw Refused("The disposable POS database must use one canonical loopback host (127.0.0.1, localhost or ::1).");
        }

        if (builder.Port != options.Port)
        {
            throw Refused("ConnectionStrings:PosDatabase port does not match DisposableDatabase:Port.");
        }

        if (!string.Equals(builder.Database, options.Database, StringComparison.Ordinal))
        {
            throw Refused("ConnectionStrings:PosDatabase database does not match DisposableDatabase:Database.");
        }

        if (!string.Equals(builder.Username, options.Owner, StringComparison.Ordinal))
        {
            throw Refused("ConnectionStrings:PosDatabase user does not match DisposableDatabase:Owner.");
        }
    }

    /// <summary>Reads the database's ownership marker and owner from the server itself.</summary>
    public static void VerifyDatabaseIdentityOrThrow(PosDisposableDatabaseOptions options, string connectionString)
    {
        string? comment;
        string? owner;
        string? database;
        try
        {
            using var connection = new NpgsqlConnection(connectionString);
            connection.Open();
            using var command = connection.CreateCommand();
            command.CommandText = """
                SELECT shobj_description(d.oid, 'pg_database'), pg_get_userbyid(d.datdba), d.datname
                FROM pg_database d
                WHERE d.datname = current_database()
                """;
            using var reader = command.ExecuteReader();
            if (!reader.Read())
            {
                throw Refused("The disposable POS database could not be identified.");
            }

            comment = reader.IsDBNull(0) ? null : reader.GetString(0);
            owner = reader.GetString(1);
            database = reader.GetString(2);
        }
        catch (NpgsqlException exception)
        {
            throw new InvalidOperationException(
                "Refusing the POS database: the disposable database is unreachable, so its identity cannot be verified.",
                exception);
        }

        if (!string.Equals(database, options.Database, StringComparison.Ordinal))
        {
            throw Refused("The connected database is not the declared disposable database.");
        }

        if (!string.Equals(owner, options.Owner, StringComparison.Ordinal))
        {
            throw Refused("The connected database is not owned by the declared disposable owner.");
        }

        if (!string.Equals(comment, BuildMarker(options.ContainerId!, options.Marker!), StringComparison.Ordinal))
        {
            throw Refused("The connected database does not carry this disposable stack's container and ownership marker.");
        }
    }

    private static InvalidOperationException Refused(string reason) =>
        new($"Refusing the POS database: {reason}");

    [GeneratedRegex("^[0-9a-f]{64}$")]
    private static partial Regex ContainerIdPattern();

    [GeneratedRegex("^[A-Za-z0-9]{32,}$")]
    private static partial Regex MarkerPattern();
}
