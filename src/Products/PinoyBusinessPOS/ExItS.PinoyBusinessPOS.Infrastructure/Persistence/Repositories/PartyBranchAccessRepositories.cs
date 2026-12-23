using ExItS.PinoyBusinessPOS.Application.Parties;
using ExItS.PinoyBusinessPOS.Domain.Customers;
using ExItS.PinoyBusinessPOS.Domain.Inventory;
using ExItS.PinoyBusinessPOS.Domain.Parties;
using ExItS.PinoyBusinessPOS.Domain.Suppliers;
using ExItS.PinoyBusinessPOS.Infrastructure.Persistence.Parties;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage;
using Npgsql;

namespace ExItS.PinoyBusinessPOS.Infrastructure.Persistence.Repositories;

internal sealed class CustomerBranchAccessRepository : ICustomerBranchAccessRepository
{
    private readonly PosDbContext _db;

    public CustomerBranchAccessRepository(PosDbContext db) => _db = db;

    public Task<bool> HasAccessAsync(
        PosOrganizationId organizationId,
        PosBranchId branchId,
        POSCustomerId customerId,
        CancellationToken cancellationToken = default) =>
        _db.CustomerBranchAccess.AsNoTracking()
            .AnyAsync(
                a => a.OrganizationId == organizationId.Value
                    && a.BranchId == branchId.Value
                    && a.CustomerId == customerId.Value,
                cancellationToken);

    public async Task<IReadOnlyList<POSCustomerId>> ListAccessibleCustomerIdsAsync(
        PosOrganizationId organizationId,
        PosBranchId branchId,
        CancellationToken cancellationToken = default)
    {
        var ids = await _db.CustomerBranchAccess.AsNoTracking()
            .Where(a => a.OrganizationId == organizationId.Value && a.BranchId == branchId.Value)
            .Select(a => a.CustomerId)
            .Distinct()
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);
        return ids.Select(POSCustomerId.From).ToList();
    }

    public async Task<IReadOnlyList<POSCustomerId>> FilterAccessibleCustomerIdsAsync(
        PosOrganizationId organizationId,
        PosBranchId branchId,
        IReadOnlyCollection<POSCustomerId> customerIds,
        CancellationToken cancellationToken = default)
    {
        if (customerIds.Count == 0)
        {
            return [];
        }

        var wanted = customerIds.Select(id => id.Value).ToList();
        var ids = await _db.CustomerBranchAccess.AsNoTracking()
            .Where(a => a.OrganizationId == organizationId.Value
                && a.BranchId == branchId.Value
                && wanted.Contains(a.CustomerId))
            .Select(a => a.CustomerId)
            .Distinct()
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);
        return ids.Select(POSCustomerId.From).ToList();
    }

    public async Task GrantAsync(CustomerBranchAccess access, CancellationToken cancellationToken = default)
    {
        var record = PartyBranchAccessEntityMapper.ToRecord(access);
        var alreadyTracked = _db.ChangeTracker.Entries<CustomerBranchAccessRecord>()
            .Any(e => e.State is EntityState.Added or EntityState.Unchanged or EntityState.Modified
                      && e.Entity.OrganizationId == record.OrganizationId
                      && e.Entity.BranchId == record.BranchId
                      && e.Entity.CustomerId == record.CustomerId
                      && e.Entity.GrantSource == record.GrantSource);
        if (alreadyTracked)
        {
            return;
        }

        var exists = await _db.CustomerBranchAccess.AsNoTracking()
            .AnyAsync(
                a => a.OrganizationId == record.OrganizationId
                    && a.BranchId == record.BranchId
                    && a.CustomerId == record.CustomerId
                    && a.GrantSource == record.GrantSource,
                cancellationToken)
            .ConfigureAwait(false);
        if (exists)
        {
            return;
        }

        var hasOtherPendingEntries = _db.ChangeTracker.Entries()
            .Any(e => e.State is EntityState.Added or EntityState.Modified or EntityState.Deleted);
        if (!_db.Database.IsRelational() || hasOtherPendingEntries)
        {
            _db.CustomerBranchAccess.Add(record);
            return;
        }

        await PersistGrantIdempotentlyAsync(_db, record, "pk_customer_branch_access", cancellationToken)
            .ConfigureAwait(false);
    }

    internal static async Task PersistGrantIdempotentlyAsync<TRecord>(
        PosDbContext db,
        TRecord record,
        string constraintName,
        CancellationToken cancellationToken)
        where TRecord : class
    {
        if (db.Database.CurrentTransaction is IDbContextTransaction ambientTx)
        {
            var savepoint = $"sp_party_grant_{Guid.NewGuid():N}";
            await ambientTx.CreateSavepointAsync(savepoint, cancellationToken).ConfigureAwait(false);
            db.Add(record);
            try
            {
                await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
                await ambientTx.ReleaseSavepointAsync(savepoint, cancellationToken).ConfigureAwait(false);
                return;
            }
            catch (DbUpdateException ex) when (IsPartyBranchAccessDuplicateKey(ex, constraintName))
            {
                db.Entry(record).State = EntityState.Detached;
                await ambientTx.RollbackToSavepointAsync(savepoint, CancellationToken.None).ConfigureAwait(false);
                await ambientTx.ReleaseSavepointAsync(savepoint, CancellationToken.None).ConfigureAwait(false);
                return;
            }
            catch
            {
                db.Entry(record).State = EntityState.Detached;
                try
                {
                    await ambientTx.RollbackToSavepointAsync(savepoint, CancellationToken.None).ConfigureAwait(false);
                }
                catch
                {
                    // Ambient transaction already aborted by PostgreSQL (e.g. 40001 serialization failure).
                }

                throw;
            }
        }

        db.Add(record);
        try
        {
            await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        }
        catch (DbUpdateException ex) when (IsPartyBranchAccessDuplicateKey(ex, constraintName))
        {
            db.Entry(record).State = EntityState.Detached;
        }
        catch
        {
            db.Entry(record).State = EntityState.Detached;
            throw;
        }
    }

    private static bool IsPartyBranchAccessDuplicateKey(DbUpdateException exception, string expectedConstraintName) =>
        exception.InnerException is PostgresException pg
        && pg.SqlState == PostgresErrorCodes.UniqueViolation
        && (string.Equals(pg.ConstraintName, expectedConstraintName, StringComparison.OrdinalIgnoreCase)
            || string.IsNullOrEmpty(pg.ConstraintName));

    public async Task RevokeGrantAsync(
        PosOrganizationId organizationId,
        PosBranchId branchId,
        POSCustomerId customerId,
        PartyBranchGrantSource grantSource,
        CancellationToken cancellationToken = default)
    {
        var sourceCode = PartyBranchGrantSources.ToCode(grantSource);
        await _db.CustomerBranchAccess
            .Where(a => a.OrganizationId == organizationId.Value
                && a.BranchId == branchId.Value
                && a.CustomerId == customerId.Value
                && a.GrantSource == sourceCode)
            .ExecuteDeleteAsync(cancellationToken)
            .ConfigureAwait(false);
    }

    public async Task<IReadOnlyList<CustomerBranchAccess>> ListByCustomerAsync(
        PosOrganizationId organizationId,
        POSCustomerId customerId,
        CancellationToken cancellationToken = default)
    {
        var rows = await _db.CustomerBranchAccess.AsNoTracking()
            .Where(a => a.OrganizationId == organizationId.Value && a.CustomerId == customerId.Value)
            .OrderBy(a => a.GrantedAtUtc)
            .ThenBy(a => a.BranchId)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);
        return rows.Select(PartyBranchAccessEntityMapper.ToDomain).ToList();
    }
}

internal sealed class SupplierBranchAccessRepository : ISupplierBranchAccessRepository
{
    private readonly PosDbContext _db;

    public SupplierBranchAccessRepository(PosDbContext db) => _db = db;

    public Task<bool> HasAccessAsync(
        PosOrganizationId organizationId,
        PosBranchId branchId,
        SupplierId supplierId,
        CancellationToken cancellationToken = default) =>
        _db.SupplierBranchAccess.AsNoTracking()
            .AnyAsync(
                a => a.OrganizationId == organizationId.Value
                    && a.BranchId == branchId.Value
                    && a.SupplierId == supplierId.Value,
                cancellationToken);

    public async Task<IReadOnlyList<SupplierId>> ListAccessibleSupplierIdsAsync(
        PosOrganizationId organizationId,
        PosBranchId branchId,
        CancellationToken cancellationToken = default)
    {
        var ids = await _db.SupplierBranchAccess.AsNoTracking()
            .Where(a => a.OrganizationId == organizationId.Value && a.BranchId == branchId.Value)
            .Select(a => a.SupplierId)
            .Distinct()
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);
        return ids.Select(SupplierId.From).ToList();
    }

    public async Task<IReadOnlyList<SupplierId>> FilterAccessibleSupplierIdsAsync(
        PosOrganizationId organizationId,
        PosBranchId branchId,
        IReadOnlyCollection<SupplierId> supplierIds,
        CancellationToken cancellationToken = default)
    {
        if (supplierIds.Count == 0)
        {
            return [];
        }

        var wanted = supplierIds.Select(id => id.Value).ToList();
        var ids = await _db.SupplierBranchAccess.AsNoTracking()
            .Where(a => a.OrganizationId == organizationId.Value
                && a.BranchId == branchId.Value
                && wanted.Contains(a.SupplierId))
            .Select(a => a.SupplierId)
            .Distinct()
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);
        return ids.Select(SupplierId.From).ToList();
    }

    public async Task GrantAsync(SupplierBranchAccess access, CancellationToken cancellationToken = default)
    {
        var record = PartyBranchAccessEntityMapper.ToRecord(access);
        var alreadyTracked = _db.ChangeTracker.Entries<SupplierBranchAccessRecord>()
            .Any(e => e.State is EntityState.Added or EntityState.Unchanged or EntityState.Modified
                      && e.Entity.OrganizationId == record.OrganizationId
                      && e.Entity.BranchId == record.BranchId
                      && e.Entity.SupplierId == record.SupplierId
                      && e.Entity.GrantSource == record.GrantSource);
        if (alreadyTracked)
        {
            return;
        }

        var exists = await _db.SupplierBranchAccess.AsNoTracking()
            .AnyAsync(
                a => a.OrganizationId == record.OrganizationId
                    && a.BranchId == record.BranchId
                    && a.SupplierId == record.SupplierId
                    && a.GrantSource == record.GrantSource,
                cancellationToken)
            .ConfigureAwait(false);
        if (exists)
        {
            return;
        }

        var hasOtherPendingEntries = _db.ChangeTracker.Entries()
            .Any(e => e.State is EntityState.Added or EntityState.Modified or EntityState.Deleted);
        if (!_db.Database.IsRelational() || hasOtherPendingEntries)
        {
            _db.SupplierBranchAccess.Add(record);
            return;
        }

        await CustomerBranchAccessRepository
            .PersistGrantIdempotentlyAsync(_db, record, "pk_supplier_branch_access", cancellationToken)
            .ConfigureAwait(false);
    }

    public async Task RevokeGrantAsync(
        PosOrganizationId organizationId,
        PosBranchId branchId,
        SupplierId supplierId,
        PartyBranchGrantSource grantSource,
        CancellationToken cancellationToken = default)
    {
        var sourceCode = PartyBranchGrantSources.ToCode(grantSource);
        await _db.SupplierBranchAccess
            .Where(a => a.OrganizationId == organizationId.Value
                && a.BranchId == branchId.Value
                && a.SupplierId == supplierId.Value
                && a.GrantSource == sourceCode)
            .ExecuteDeleteAsync(cancellationToken)
            .ConfigureAwait(false);
    }
}
