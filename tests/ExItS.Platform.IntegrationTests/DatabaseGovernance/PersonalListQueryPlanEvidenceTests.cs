using System.Text;
using ExItS.DatabaseGovernance.Testing;
using ExItS.Platform.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Npgsql;
using Testcontainers.PostgreSql;

namespace ExItS.Platform.IntegrationTests.DatabaseGovernance;

/// <summary>
/// Execution-plan evidence for Personal list pagination proposals on synthetic data.
/// Gated: runs only when EXITS_PAGINATION_EVIDENCE=1 and writes a Markdown report to EXITS_PAGINATION_EVIDENCE_OUT.
/// Candidate indexes are created and dropped inside the disposable database only.
/// </summary>
public sealed class PersonalListQueryPlanEvidenceTests : IAsyncLifetime
{
    private const int OtherOwners = 20;

    private readonly PostgreSqlContainer _container = new PostgreSqlBuilder()
        .WithImage("postgres:18")
        .Build();

    private static bool Enabled => Environment.GetEnvironmentVariable("EXITS_PAGINATION_EVIDENCE") == "1";

    private string ConnectionString => _container.GetConnectionString();

    public async Task InitializeAsync()
    {
        if (!Enabled)
        {
            return;
        }

        await _container.StartAsync().ConfigureAwait(false);
        DatabaseGovernanceCatalog.EnsureDisposableTarget(ConnectionString);
        await using var context = new PlatformDbContext(
            new DbContextOptionsBuilder<PlatformDbContext>().UseNpgsql(ConnectionString).Options);
        await context.Database.MigrateAsync().ConfigureAwait(false);
    }

    public async Task DisposeAsync() => await _container.DisposeAsync().ConfigureAwait(false);

    [Fact]
    [Trait("Category", "Benchmark")]
    public async Task Capture_list_query_plans_for_pagination_proposals()
    {
        if (!Enabled)
        {
            return;
        }

        await using var connection = new NpgsqlConnection(ConnectionString);
        await connection.OpenAsync();
        var owner = await SeedAsync(connection);
        var report = new StringBuilder();
        report.AppendLine("# Personal list query plan evidence (synthetic, disposable PostgreSQL 18)");
        report.AppendLine();
        report.AppendLine($"Owner under test plus {OtherOwners} other owners with the same volumes. Not a production performance claim.");
        report.AppendLine();

        var relationship = await ScalarAsync<Guid>(connection,
            "SELECT relationship_id FROM platform.personal_utang_entries GROUP BY relationship_id ORDER BY count(*) DESC LIMIT 1");

        await CaptureAsync(connection, report, "Contacts: current unpaged list", owner,
            "SELECT * FROM platform.personal_contacts WHERE owner_user_identity_id = @owner AND NOT is_deleted ORDER BY display_name");
        await CaptureAsync(connection, report, "Contacts: keyset page (display_name, id)", owner,
            """
            SELECT * FROM platform.personal_contacts
            WHERE owner_user_identity_id = @owner AND NOT is_deleted AND (display_name, id) > ('Contact 02500', '00000000-0000-0000-0000-000000000000')
            ORDER BY display_name, id LIMIT 51
            """,
            "CREATE INDEX evidence_contacts_owner_name ON platform.personal_contacts (owner_user_identity_id, display_name, id) WHERE NOT is_deleted");
        await CaptureAsync(connection, report, "Contacts: case-insensitive email lookup", owner,
            "SELECT * FROM platform.personal_contacts WHERE owner_user_identity_id = @owner AND email IS NOT NULL AND upper(email) = 'CONTACT02500@EXAMPLE.TEST' AND status = 'Active' LIMIT 1");

        await CaptureAsync(connection, report, "Relationships: current unpaged ListForUserAsync shape", owner,
            """
            SELECT * FROM platform.personal_debt_relationships r
            WHERE r.creditor_user_identity_id = @owner OR r.debtor_user_identity_id = @owner
               OR r.creditor_contact_id IN (SELECT id FROM platform.personal_contacts WHERE owner_user_identity_id = @owner)
               OR r.debtor_contact_id IN (SELECT id FROM platform.personal_contacts WHERE owner_user_identity_id = @owner)
            ORDER BY r.updated_at_utc DESC
            """);
        await CaptureAsync(connection, report, "Relationships: keyset page (updated_at_utc DESC, id DESC)", owner,
            """
            SELECT * FROM platform.personal_debt_relationships r
            WHERE (r.creditor_user_identity_id = @owner OR r.debtor_user_identity_id = @owner
               OR r.creditor_contact_id IN (SELECT id FROM platform.personal_contacts WHERE owner_user_identity_id = @owner)
               OR r.debtor_contact_id IN (SELECT id FROM platform.personal_contacts WHERE owner_user_identity_id = @owner))
              AND (r.updated_at_utc, r.id) < (now() - interval '1000 minutes', 'ffffffff-ffff-ffff-ffff-ffffffffffff')
            ORDER BY r.updated_at_utc DESC, r.id DESC LIMIT 51
            """);

        await CaptureAsync(connection, report, "History: current unpaged ListByRelationshipAsync", relationship,
            "SELECT * FROM platform.personal_utang_entries WHERE relationship_id = @owner ORDER BY created_at_utc");
        await CaptureAsync(connection, report, "History: keyset page (created_at_utc, id)", relationship,
            """
            SELECT * FROM platform.personal_utang_entries
            WHERE relationship_id = @owner AND (created_at_utc, id) > (now() - interval '2500 minutes', '00000000-0000-0000-0000-000000000000')
            ORDER BY created_at_utc, id LIMIT 51
            """,
            "CREATE INDEX evidence_entries_relationship_created ON platform.personal_utang_entries (relationship_id, created_at_utc, id)");

        await CaptureAsync(connection, report, "Todos: current unpaged ListByOwnerAsync", owner,
            "SELECT * FROM platform.personal_todos WHERE owner_user_identity_id = @owner ORDER BY (due_at_utc IS NOT NULL) DESC, due_at_utc, updated_at_utc DESC");

        await CaptureAsync(connection, report, "Notifications: current count", owner,
            "SELECT count(*) FROM platform.personal_in_app_notifications WHERE recipient_user_identity_id = @owner");
        await CaptureAsync(connection, report, "Notifications: current deep OFFSET page (skip 4000)", owner,
            "SELECT * FROM platform.personal_in_app_notifications WHERE recipient_user_identity_id = @owner ORDER BY created_at_utc DESC, id DESC OFFSET 4000 LIMIT 50",
            "CREATE INDEX evidence_notifications_recipient_created ON platform.personal_in_app_notifications (recipient_user_identity_id, created_at_utc DESC, id DESC)");
        await CaptureAsync(connection, report, "Notifications: keyset page after cursor", owner,
            """
            SELECT * FROM platform.personal_in_app_notifications
            WHERE recipient_user_identity_id = @owner AND (created_at_utc, id) < (now() - interval '4000 minutes', 'ffffffff-ffff-ffff-ffff-ffffffffffff')
            ORDER BY created_at_utc DESC, id DESC LIMIT 51
            """,
            "CREATE INDEX evidence_notifications_recipient_created ON platform.personal_in_app_notifications (recipient_user_identity_id, created_at_utc DESC, id DESC)");

        report.AppendLine("## Observation: contact email uniqueness is case-sensitive in the database");
        report.AppendLine();
        var accepted = await CaseVariantEmailAcceptedAsync(connection, owner);
        report.AppendLine(accepted
            ? "Inserting `Case@Example.test` and `case@example.test` as two Active contacts for one owner SUCCEEDED. The unique index compares raw `email`; case-insensitive uniqueness depends on the application pre-check."
            : "Case-variant duplicate was rejected by the database.");

        var output = Environment.GetEnvironmentVariable("EXITS_PAGINATION_EVIDENCE_OUT");
        if (!string.IsNullOrWhiteSpace(output))
        {
            await File.WriteAllTextAsync(output, report.ToString());
        }
    }

    private static async Task CaptureAsync(
        NpgsqlConnection connection,
        StringBuilder report,
        string title,
        Guid parameter,
        string sql,
        string? candidateIndex = null)
    {
        report.AppendLine($"## {title}");
        report.AppendLine();
        report.AppendLine("Existing indexes:");
        report.AppendLine();
        report.AppendLine("```text");
        report.AppendLine(await ExplainAsync(connection, sql, parameter));
        report.AppendLine("```");
        report.AppendLine();

        if (candidateIndex is null)
        {
            return;
        }

        var indexName = candidateIndex.Split(' ')[2];
        await ExecAsync(connection, candidateIndex + "; ANALYZE;");
        try
        {
            report.AppendLine($"With candidate `{candidateIndex}`:");
            report.AppendLine();
            report.AppendLine("```text");
            report.AppendLine(await ExplainAsync(connection, sql, parameter));
            report.AppendLine("```");
            report.AppendLine();
        }
        finally
        {
            await ExecAsync(connection, $"DROP INDEX IF EXISTS platform.{indexName};");
        }
    }

    private static async Task<string> ExplainAsync(NpgsqlConnection connection, string sql, Guid parameter)
    {
        await using var command = new NpgsqlCommand("EXPLAIN (ANALYZE, BUFFERS, COSTS OFF, TIMING OFF, SUMMARY ON) " + sql, connection);
        command.Parameters.AddWithValue("owner", parameter);
        var lines = new List<string>();
        await using var reader = await command.ExecuteReaderAsync();
        while (await reader.ReadAsync())
        {
            lines.Add(reader.GetString(0));
        }

        return string.Join('\n', lines);
    }

    private static async Task<Guid> SeedAsync(NpgsqlConnection connection)
    {
        Guid target = Guid.Empty;
        for (var i = 0; i <= OtherOwners; i++)
        {
            var owner = Guid.NewGuid();
            if (i == 0)
            {
                target = owner;
            }

            var suffix = owner.ToString("N")[..12];
            await ExecAsync(
                connection,
                """
                INSERT INTO platform.platform_users (id, username, normalized_username, display_name, normalized_email, status, created_at_utc, updated_at_utc)
                VALUES (@owner, @u, @u, 'Evidence Owner', @e, 'Active', NOW(), NOW());

                INSERT INTO platform.personal_contacts (id, owner_user_identity_id, display_name, email, status, is_deleted, created_at_utc, updated_at_utc)
                SELECT gen_random_uuid(), @owner, 'Contact ' || lpad(g::text, 5, '0'), 'contact' || lpad(g::text, 5, '0') || '@example.test',
                       CASE WHEN g % 10 = 0 THEN 'Archived' ELSE 'Active' END, g % 10 = 0, NOW(), NOW()
                FROM generate_series(1, 5000) g;

                INSERT INTO platform.personal_debt_relationships (
                    id, ledger_owner_user_identity_id, creditor_user_identity_id, debtor_contact_id,
                    currency_code, current_balance, status, created_at_utc, updated_at_utc, aggregate_version)
                SELECT gen_random_uuid(), @owner, @owner, c.id, 'PHP', 100.0000, 'Active', NOW(), NOW() - (row_number() OVER ()) * interval '1 minute', 1
                FROM (SELECT id FROM platform.personal_contacts WHERE owner_user_identity_id = @owner AND NOT is_deleted LIMIT 2000) c;

                INSERT INTO platform.personal_utang_entries (
                    id, relationship_id, entry_type, amount, signed_delta, balance_after,
                    created_by_user_identity_id, created_at_utc, status, intent, confirmation_source)
                SELECT gen_random_uuid(), r.id, 'Loan', 1.0000, 1.0000, 1.0000, @owner, NOW() - g * interval '1 minute', 'Confirmed', 'Regular', 'None'
                FROM (SELECT id FROM platform.personal_debt_relationships WHERE ledger_owner_user_identity_id = @owner LIMIT 1) r,
                     generate_series(1, 5000) g;

                INSERT INTO platform.personal_utang_entries (
                    id, relationship_id, entry_type, amount, signed_delta, balance_after,
                    created_by_user_identity_id, created_at_utc, status, intent, confirmation_source)
                SELECT gen_random_uuid(), r.id, 'Loan', 1.0000, 1.0000, 1.0000, @owner, NOW() - g * interval '1 minute', 'Confirmed', 'Regular', 'None'
                FROM (SELECT id FROM platform.personal_debt_relationships WHERE ledger_owner_user_identity_id = @owner) r,
                     generate_series(1, 5) g;

                INSERT INTO platform.personal_todos (id, owner_user_identity_id, title, status, priority, due_at_utc, created_at_utc, updated_at_utc, version)
                SELECT gen_random_uuid(), @owner, 'Todo ' || g, CASE WHEN g % 3 = 0 THEN 'Completed' ELSE 'Open' END, 'Normal',
                       CASE WHEN g % 2 = 0 THEN NOW() + g * interval '1 hour' END, NOW(), NOW() - g * interval '1 minute', 1
                FROM generate_series(1, 5000) g;

                INSERT INTO platform.personal_in_app_notifications (
                    id, recipient_user_identity_id, title, preview, related_type, related_id, is_read, created_at_utc)
                SELECT gen_random_uuid(), @owner, 'Notice ' || g, 'Preview', 'Utang', g::text, g % 4 = 0, NOW() - g * interval '1 minute'
                FROM generate_series(1, 20000) g;
                """,
                ("owner", owner),
                ("u", "ev" + suffix),
                ("e", $"ev-{suffix}@example.test"));
        }

        await ExecAsync(connection, "ANALYZE;");
        return target;
    }

    private static async Task<bool> CaseVariantEmailAcceptedAsync(NpgsqlConnection connection, Guid owner)
    {
        await using var transaction = await connection.BeginTransactionAsync();
        try
        {
            await using var command = new NpgsqlCommand(
                """
                INSERT INTO platform.personal_contacts (id, owner_user_identity_id, display_name, email, status, created_at_utc, updated_at_utc)
                VALUES (gen_random_uuid(), @owner, 'Case A', 'Case@Example.test', 'Active', NOW(), NOW()),
                       (gen_random_uuid(), @owner, 'Case B', 'case@example.test', 'Active', NOW(), NOW())
                """,
                connection,
                transaction);
            command.Parameters.AddWithValue("owner", owner);
            await command.ExecuteNonQueryAsync();
            return true;
        }
        catch (PostgresException ex) when (ex.SqlState == PostgresErrorCodes.UniqueViolation)
        {
            return false;
        }
        finally
        {
            await transaction.RollbackAsync();
        }
    }

    private static async Task<T> ScalarAsync<T>(NpgsqlConnection connection, string sql)
    {
        await using var command = new NpgsqlCommand(sql, connection);
        return (T)(await command.ExecuteScalarAsync())!;
    }

    private static async Task ExecAsync(NpgsqlConnection connection, string sql, params (string Name, object Value)[] parameters)
    {
        await using var command = new NpgsqlCommand(sql, connection) { CommandTimeout = 300 };
        foreach (var (name, value) in parameters)
        {
            command.Parameters.AddWithValue(name, value);
        }

        await command.ExecuteNonQueryAsync();
    }
}
