using System.Text;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Metadata;
using Npgsql;

namespace ExItS.DatabaseGovernance.Testing;

internal sealed record ForeignKeyFact(string Name, string FromSchema, string FromTable, string ToSchema, string ToTable);

internal sealed record NumericColumnFact(string Schema, string Table, string Column, int? Precision, int? Scale);

internal sealed record IndexFact(string Schema, string Table, string Name, bool IsUnique, bool IsPrimary, string Definition, string? Predicate);

internal sealed record ColumnFact(string Schema, string Table, string Column);

internal sealed record IndexSignature(string Schema, string Table, string Columns, bool IsUnique);

/// <summary>
/// PostgreSQL catalog reads and pure validators for database governance guards.
/// Validators take plain facts so negative fixtures can exercise them without a database.
/// </summary>
internal static class DatabaseGovernanceCatalog
{
    private static readonly string[] SharedLocalValidationPorts = ["15533", "15534"];

    public static void EnsureDisposableTarget(string connectionString)
    {
        var builder = new NpgsqlConnectionStringBuilder(connectionString);
        if (SharedLocalValidationPorts.Contains(builder.Port.ToString(System.Globalization.CultureInfo.InvariantCulture), StringComparer.Ordinal))
        {
            throw new InvalidOperationException("Governance guards must not target shared Local Validation databases.");
        }

        if (builder.Host is not ("127.0.0.1" or "localhost" or "::1"))
        {
            throw new InvalidOperationException("Governance guards run only against a local disposable container.");
        }
    }

    /// <summary>Schemas holding tables, views, or sequences. The EF migrations history table is ignored wherever it lives.</summary>
    public static async Task<IReadOnlyList<string>> ListSchemasWithRelationsAsync(NpgsqlConnection connection)
    {
        const string sql = """
            SELECT DISTINCT n.nspname
            FROM pg_class c
            JOIN pg_namespace n ON n.oid = c.relnamespace
            WHERE c.relkind IN ('r', 'p', 'v', 'm', 'S')
              AND c.relname <> '__EFMigrationsHistory'
              AND n.nspname NOT IN ('pg_catalog', 'information_schema', 'pg_toast')
              AND n.nspname NOT LIKE 'pg_temp%'
            ORDER BY n.nspname
            """;
        return await ReadAsync(connection, sql, r => r.GetString(0)).ConfigureAwait(false);
    }

    public static async Task<IReadOnlyList<ForeignKeyFact>> ListForeignKeysAsync(NpgsqlConnection connection)
    {
        const string sql = """
            SELECT con.conname, fn.nspname, fc.relname, tn.nspname, tc.relname
            FROM pg_constraint con
            JOIN pg_class fc ON fc.oid = con.conrelid
            JOIN pg_namespace fn ON fn.oid = fc.relnamespace
            JOIN pg_class tc ON tc.oid = con.confrelid
            JOIN pg_namespace tn ON tn.oid = tc.relnamespace
            WHERE con.contype = 'f'
            ORDER BY fn.nspname, fc.relname, con.conname
            """;
        return await ReadAsync(
            connection,
            sql,
            r => new ForeignKeyFact(r.GetString(0), r.GetString(1), r.GetString(2), r.GetString(3), r.GetString(4)))
            .ConfigureAwait(false);
    }

    public static async Task<IReadOnlyList<NumericColumnFact>> ListNumericColumnsAsync(
        NpgsqlConnection connection,
        IReadOnlyCollection<string> schemas)
    {
        const string sql = """
            SELECT c.table_schema, c.table_name, c.column_name, c.numeric_precision, c.numeric_scale
            FROM information_schema.columns c
            JOIN information_schema.tables t
              ON t.table_schema = c.table_schema AND t.table_name = c.table_name AND t.table_type = 'BASE TABLE'
            WHERE c.data_type = 'numeric' AND c.table_schema = ANY(@schemas)
            ORDER BY 1, 2, 3
            """;
        return await ReadAsync(
            connection,
            sql,
            r => new NumericColumnFact(
                r.GetString(0),
                r.GetString(1),
                r.GetString(2),
                r.IsDBNull(3) ? null : r.GetInt32(3),
                r.IsDBNull(4) ? null : r.GetInt32(4)),
            ("schemas", schemas.ToArray()))
            .ConfigureAwait(false);
    }

    public static async Task<IReadOnlyList<IndexFact>> ListIndexesAsync(
        NpgsqlConnection connection,
        IReadOnlyCollection<string> schemas)
    {
        const string sql = """
            SELECT n.nspname, t.relname, i.relname, x.indisunique, x.indisprimary,
                   pg_get_indexdef(x.indexrelid), pg_get_expr(x.indpred, x.indrelid)
            FROM pg_index x
            JOIN pg_class i ON i.oid = x.indexrelid
            JOIN pg_class t ON t.oid = x.indrelid
            JOIN pg_namespace n ON n.oid = t.relnamespace
            WHERE n.nspname = ANY(@schemas)
            ORDER BY 1, 2, 3
            """;
        return await ReadAsync(
            connection,
            sql,
            r => new IndexFact(
                r.GetString(0),
                r.GetString(1),
                r.GetString(2),
                r.GetBoolean(3),
                r.GetBoolean(4),
                r.GetString(5),
                r.IsDBNull(6) ? null : r.GetString(6)),
            ("schemas", schemas.ToArray()))
            .ConfigureAwait(false);
    }

    public static async Task<IReadOnlyList<ColumnFact>> ListColumnsNamedAsync(
        NpgsqlConnection connection,
        IReadOnlyCollection<string> schemas,
        string columnName)
    {
        const string sql = """
            SELECT c.table_schema, c.table_name, c.column_name
            FROM information_schema.columns c
            JOIN information_schema.tables t
              ON t.table_schema = c.table_schema AND t.table_name = c.table_name AND t.table_type = 'BASE TABLE'
            WHERE c.table_schema = ANY(@schemas) AND c.column_name = @column
            ORDER BY 1, 2
            """;
        return await ReadAsync(
            connection,
            sql,
            r => new ColumnFact(r.GetString(0), r.GetString(1), r.GetString(2)),
            ("schemas", schemas.ToArray()),
            ("column", columnName))
            .ConfigureAwait(false);
    }

    /// <summary>Stable text fingerprint of columns, constraints, and indexes for the given schemas.</summary>
    public static async Task<string> SchemaFingerprintAsync(
        NpgsqlConnection connection,
        IReadOnlyCollection<string> schemas)
    {
        const string columns = """
            SELECT table_schema || '.' || table_name || '.' || column_name || ':' || data_type
                   || coalesce('(' || character_maximum_length || ')', '')
                   || coalesce('(' || numeric_precision || ',' || numeric_scale || ')', '')
                   || ':' || is_nullable || ':' || coalesce(column_default, '')
            FROM information_schema.columns
            WHERE table_schema = ANY(@schemas)
            """;
        const string constraints = """
            SELECT n.nspname || '.' || c.relname || '.' || con.conname || ':' || pg_get_constraintdef(con.oid)
            FROM pg_constraint con
            JOIN pg_class c ON c.oid = con.conrelid
            JOIN pg_namespace n ON n.oid = c.relnamespace
            WHERE n.nspname = ANY(@schemas)
            """;
        const string indexes = """
            SELECT schemaname || '.' || indexname || ':' || indexdef
            FROM pg_indexes
            WHERE schemaname = ANY(@schemas)
            """;

        var lines = new List<string>();
        foreach (var sql in new[] { columns, constraints, indexes })
        {
            lines.AddRange(await ReadAsync(connection, sql, r => r.GetString(0), ("schemas", schemas.ToArray())).ConfigureAwait(false));
        }

        lines.Sort(StringComparer.Ordinal);
        return string.Join('\n', lines);
    }

    public static IReadOnlyList<string> FindUnownedSchemas(
        IEnumerable<string> schemasWithRelations,
        IReadOnlySet<string> ownedSchemas) =>
        schemasWithRelations.Where(s => !ownedSchemas.Contains(s)).ToList();

    public static IReadOnlyList<ForeignKeyFact> FindCrossOwnershipForeignKeys(
        IEnumerable<ForeignKeyFact> foreignKeys,
        IReadOnlySet<string> ownedSchemas) =>
        foreignKeys.Where(fk => !ownedSchemas.Contains(fk.FromSchema) || !ownedSchemas.Contains(fk.ToSchema)).ToList();

    public static IReadOnlyList<NumericColumnFact> FindUnboundedNumericColumns(IEnumerable<NumericColumnFact> columns) =>
        columns.Where(c => c.Precision is null || c.Scale is null).ToList();

    /// <summary>Tables with an idempotency column must have a unique index that includes it.</summary>
    public static IReadOnlyList<ColumnFact> FindUnprotectedIdempotencyColumns(
        IEnumerable<ColumnFact> idempotencyColumns,
        IEnumerable<IndexFact> indexes)
    {
        var unique = indexes.Where(i => i.IsUnique).ToList();
        return idempotencyColumns
            .Where(col => !unique.Any(i =>
                i.Schema == col.Schema
                && i.Table == col.Table
                && IndexKeyColumns(i.Definition).Contains(col.Column, StringComparer.Ordinal)))
            .ToList();
    }

    /// <summary>
    /// On soft-deletable tables, a non-primary unique index must be scoped by a predicate that
    /// excludes deleted rows (directly through is_deleted or through the coupled status column).
    /// </summary>
    public static IReadOnlyList<IndexFact> FindSoftDeleteUnsafeUniqueIndexes(
        IEnumerable<ColumnFact> softDeleteColumns,
        IEnumerable<IndexFact> indexes,
        IReadOnlySet<string> reviewedUnscopedUniqueIndexes)
    {
        var tables = softDeleteColumns.Select(c => (c.Schema, c.Table)).ToHashSet();
        return indexes
            .Where(i => i.IsUnique && !i.IsPrimary && tables.Contains((i.Schema, i.Table)))
            .Where(i => !reviewedUnscopedUniqueIndexes.Contains(i.Name))
            .Where(i => i.Predicate is null
                        || (!i.Predicate.Contains("is_deleted", StringComparison.Ordinal)
                            && !i.Predicate.Contains("status", StringComparison.Ordinal)))
            .ToList();
    }

    public static IndexSignature SignatureOf(IndexFact index) =>
        new(index.Schema, index.Table, string.Join(',', IndexKeyColumns(index.Definition)), index.IsUnique);

    /// <summary>Index and key signatures declared by the EF design-time relational model (the migration snapshot view).</summary>
    public static IReadOnlySet<IndexSignature> ModelIndexSignatures(DbContext context)
    {
        var relational = context.GetService<IDesignTimeModel>().Model.GetRelationalModel();
        var signatures = new HashSet<IndexSignature>();
        foreach (var table in relational.Tables)
        {
            var schema = table.Schema ?? relational.Model.GetDefaultSchema() ?? "public";
            foreach (var index in table.Indexes)
            {
                signatures.Add(new IndexSignature(schema, table.Name, string.Join(',', index.Columns.Select(c => c.Name)), index.IsUnique));
            }

            foreach (var constraint in table.UniqueConstraints)
            {
                signatures.Add(new IndexSignature(schema, table.Name, string.Join(',', constraint.Columns.Select(c => c.Name)), true));
            }
        }

        return signatures;
    }

    /// <summary>
    /// Live indexes whose table, key columns, and uniqueness are not declared by the EF model.
    /// Each must be explicitly registered as SQL-managed (expression keys EF cannot model).
    /// </summary>
    public static IReadOnlyList<IndexFact> FindIndexesAbsentFromModel(
        IEnumerable<IndexFact> liveIndexes,
        IReadOnlySet<IndexSignature> modelSignatures,
        IReadOnlySet<string> registeredSqlManagedIndexes) =>
        liveIndexes
            .Where(i => i.Table != "__EFMigrationsHistory")
            .Where(i => !registeredSqlManagedIndexes.Contains(i.Name) && !modelSignatures.Contains(SignatureOf(i)))
            .ToList();

    /// <summary>Model-declared indexes or keys that the migrated database does not actually have.</summary>
    public static IReadOnlyList<IndexSignature> FindModelIndexesAbsentFromDatabase(
        IReadOnlySet<IndexSignature> modelSignatures,
        IEnumerable<IndexFact> liveIndexes)
    {
        var live = liveIndexes.Select(SignatureOf).ToHashSet();
        return modelSignatures.Where(s => !live.Contains(s)).OrderBy(s => s.ToString(), StringComparer.Ordinal).ToList();
    }

    internal static IReadOnlyList<string> IndexKeyColumns(string indexDefinition)
    {
        var open = indexDefinition.IndexOf('(', StringComparison.Ordinal);
        if (open < 0)
        {
            return [];
        }

        var depth = 0;
        var current = new StringBuilder();
        var parts = new List<string>();
        for (var i = open + 1; i < indexDefinition.Length; i++)
        {
            var ch = indexDefinition[i];
            if (ch == '(')
            {
                depth++;
            }
            else if (ch == ')')
            {
                if (depth == 0)
                {
                    parts.Add(current.ToString());
                    break;
                }

                depth--;
            }
            else if (ch == ',' && depth == 0)
            {
                parts.Add(current.ToString());
                current.Clear();
                continue;
            }

            current.Append(ch);
        }

        return parts
            .Select(p => p.Trim().Split(' ')[0].Trim('"'))
            .ToList();
    }

    private static async Task<IReadOnlyList<T>> ReadAsync<T>(
        NpgsqlConnection connection,
        string sql,
        Func<NpgsqlDataReader, T> map,
        params (string Name, object Value)[] parameters)
    {
        await using var command = new NpgsqlCommand(sql, connection);
        foreach (var (name, value) in parameters)
        {
            command.Parameters.AddWithValue(name, value);
        }

        var rows = new List<T>();
        await using var reader = await command.ExecuteReaderAsync().ConfigureAwait(false);
        while (await reader.ReadAsync().ConfigureAwait(false))
        {
            rows.Add(map(reader));
        }

        return rows;
    }
}
