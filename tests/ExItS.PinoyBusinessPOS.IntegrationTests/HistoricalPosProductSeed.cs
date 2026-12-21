using Npgsql;

namespace ExItS.PinoyBusinessPOS.IntegrationTests;

/// <summary>
/// Inserts a product using columns that existed at H1/H2/H3.
/// Current EF product inserts include later return-policy columns.
/// </summary>
internal static class HistoricalPosProductSeed
{
    public static async Task<Guid> InsertAsync(string connectionString, Guid organizationId, string name)
    {
        IsolatedPosMigrationDatabase.EnsureDisposableTarget(connectionString);
        var id = Guid.NewGuid();
        var normalized = name.Trim().ToUpperInvariant();
        await using var connection = new NpgsqlConnection(connectionString);
        await connection.OpenAsync().ConfigureAwait(false);
        await using var command = new NpgsqlCommand(
            """
            INSERT INTO pos.products (
                id, organization_id, name, normalized_name, unit_of_measure, selling_mode,
                selling_price, status, catalog_source, scope, created_at_utc, updated_at_utc)
            VALUES (
                @id, @org, @name, @normalized, 'Piece', 'PerItem',
                10.00, 'Active', 'Manual', 'OrganizationStandard',
                NOW() AT TIME ZONE 'UTC', NOW() AT TIME ZONE 'UTC')
            """,
            connection);
        command.Parameters.AddWithValue("id", id);
        command.Parameters.AddWithValue("org", organizationId);
        command.Parameters.AddWithValue("name", name);
        command.Parameters.AddWithValue("normalized", normalized);
        await command.ExecuteNonQueryAsync().ConfigureAwait(false);
        return id;
    }

    /// <summary>
    /// Inserts a reserved sale using columns present at H1/H2. Current EF sale inserts include
    /// later check_settlement_status.
    /// </summary>
    public static async Task InsertReservedSaleAsync(
        string connectionString,
        Guid organizationId,
        Guid productId,
        Guid? branchId,
        decimal quantity,
        Guid actor)
    {
        IsolatedPosMigrationDatabase.EnsureDisposableTarget(connectionString);
        var saleId = Guid.NewGuid();
        var lineTotal = quantity * 10m;
        await using var connection = new NpgsqlConnection(connectionString);
        await connection.OpenAsync().ConfigureAwait(false);
        await using (var sale = new NpgsqlCommand(
            """
            INSERT INTO pos.sales (
                id, organization_id, sale_number, status, payment_method,
                subtotal, tax_amount, total, gross_subtotal, line_discount_total,
                sale_discount_total, discount_total, buyer_party_kind, branch_id,
                stock_reservation_state, recorded_at_utc, recorded_by, updated_at_utc)
            VALUES (
                @id, @org, @number, 'AwaitingPayment', 'GCash',
                @total, 0, @total, @total, 0,
                0, 0, 'WalkIn', @branch,
                'Reserved', NOW() AT TIME ZONE 'UTC', @actor, NOW() AT TIME ZONE 'UTC')
            """,
            connection))
        {
            sale.Parameters.AddWithValue("id", saleId);
            sale.Parameters.AddWithValue("org", organizationId);
            sale.Parameters.AddWithValue("number", $"MIG-{saleId:N}"[..18]);
            sale.Parameters.AddWithValue("total", lineTotal);
            sale.Parameters.AddWithValue("branch", (object?)branchId ?? DBNull.Value);
            sale.Parameters.AddWithValue("actor", actor);
            await sale.ExecuteNonQueryAsync().ConfigureAwait(false);
        }

        await using var line = new NpgsqlCommand(
            """
            INSERT INTO pos.sale_lines (
                id, sale_id, organization_id, product_id, line_number, name_snapshot,
                unit_of_measure_snapshot, selling_mode_snapshot, unit_price, quantity,
                line_total, gross_line_total, line_discount_amount, sale_discount_allocated_amount)
            VALUES (
                @id, @sale, @org, @product, 1, 'Item',
                'Piece', 'PerItem', 10.00, @qty,
                @total, @total, 0, 0)
            """,
            connection);
        line.Parameters.AddWithValue("id", Guid.NewGuid());
        line.Parameters.AddWithValue("sale", saleId);
        line.Parameters.AddWithValue("org", organizationId);
        line.Parameters.AddWithValue("product", productId);
        line.Parameters.AddWithValue("qty", quantity);
        line.Parameters.AddWithValue("total", lineTotal);
        await line.ExecuteNonQueryAsync().ConfigureAwait(false);
    }

    /// <summary>
    /// Inserts a reserved customer order using columns present at H2. Current EF order inserts
    /// include later activity_events_json.
    /// </summary>
    public static async Task InsertReservedOrderAsync(
        string connectionString,
        Guid organizationId,
        Guid productId,
        Guid branchId,
        decimal quantity,
        DateTimeOffset now,
        Guid actor)
    {
        IsolatedPosMigrationDatabase.EnsureDisposableTarget(connectionString);
        var orderId = Guid.NewGuid();
        var lineTotal = quantity * 25m;
        await using var connection = new NpgsqlConnection(connectionString);
        await connection.OpenAsync().ConfigureAwait(false);
        await using (var order = new NpgsqlCommand(
            """
            INSERT INTO pos.customer_orders (
                id, seller_organization_id, order_number, status, fulfillment_status, payment_status,
                payment_method, fulfillment_type, fulfillment_branch_id, branch_name_snapshot,
                customer_party_type, customer_display_name_snapshot, customer_platform_user_id,
                merchandise_subtotal, delivery_fee, total, stock_reservation_state,
                created_at_utc, submitted_at_utc, submitted_by, accepted_at_utc, accepted_by, updated_at_utc)
            VALUES (
                @id, @org, @number, 'Accepted', 'Pending', 'Unpaid',
                'Cash', 'Pickup', @branch, 'Branch',
                'Personal', 'Buyer', @buyer,
                @total, 0, @total, 'Reserved',
                @now, @now, @actor, @now, @actor, @now)
            """,
            connection))
        {
            order.Parameters.AddWithValue("id", orderId);
            order.Parameters.AddWithValue("org", organizationId);
            order.Parameters.AddWithValue("number", $"H3-{orderId:N}"[..16]);
            order.Parameters.AddWithValue("branch", branchId);
            order.Parameters.AddWithValue("buyer", Guid.Parse("44444444-4444-4444-4444-444444444444"));
            order.Parameters.AddWithValue("total", lineTotal);
            order.Parameters.AddWithValue("now", now);
            order.Parameters.AddWithValue("actor", actor);
            await order.ExecuteNonQueryAsync().ConfigureAwait(false);
        }

        await using var line = new NpgsqlCommand(
            """
            INSERT INTO pos.customer_order_lines (
                id, order_id, seller_organization_id, product_id, line_number,
                name_snapshot, unit_snapshot, quantity, unit_price, discount, line_total)
            VALUES (
                @id, @order, @org, @product, 1,
                'Item', 'Piece', @qty, 25.00, 0, @total)
            """,
            connection);
        line.Parameters.AddWithValue("id", Guid.NewGuid());
        line.Parameters.AddWithValue("order", orderId);
        line.Parameters.AddWithValue("org", organizationId);
        line.Parameters.AddWithValue("product", productId);
        line.Parameters.AddWithValue("qty", quantity);
        line.Parameters.AddWithValue("total", lineTotal);
        await line.ExecuteNonQueryAsync().ConfigureAwait(false);
    }
}
