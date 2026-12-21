using ExItS.Platform.Application.Catalog;
using ExItS.Platform.Application.Common;
using ExItS.Platform.Application.Organizations;
using ExItS.Platform.Domain.Abstractions;
using ExItS.Platform.Domain.Common;
using ExItS.Platform.Domain.Identity;
using ExItS.Platform.Domain.Organizations;
using ExItS.Platform.Infrastructure.Persistence;
using ExItS.Platform.Infrastructure.Persistence.Repositories;
using Microsoft.EntityFrameworkCore;
using Npgsql;
using Testcontainers.PostgreSql;

namespace ExItS.Platform.IntegrationTests;

/// <summary>
/// R-173: <see cref="SetPrimaryBranch"/> through the real repositories, unit of work and organization
/// lock on disposable PostgreSQL. Every assertion reads through a fresh DbContext.
/// </summary>
public sealed class OrganizationPrimaryBranchPersistenceTests : IAsyncLifetime
{
    private static readonly DateTimeOffset T0 = new(2026, 12, 21, 8, 0, 0, TimeSpan.Zero);

    private readonly PostgreSqlContainer _container = new PostgreSqlBuilder()
        .WithImage("postgres:18")
        .Build();

    private string ConnectionString => _container.GetConnectionString();

    public async Task InitializeAsync()
    {
        await _container.StartAsync().ConfigureAwait(false);
        if (ConnectionString.Contains("15533", StringComparison.Ordinal)
            || ConnectionString.Contains("15534", StringComparison.Ordinal))
        {
            throw new InvalidOperationException("Primary branch tests must not target shared Local Validation databases.");
        }

        await using var context = CreateContext();
        await context.Database.MigrateAsync();
    }

    public async Task DisposeAsync() => await _container.DisposeAsync().ConfigureAwait(false);

    [Fact]
    public async Task Set_primary_persists_new_primary_and_demotes_previous()
    {
        var (org, main, east) = await SeedOrganizationAsync(withPrimaryMain: true);

        var result = await SetPrimaryAsync(org, east);

        Assert.True(result.IsSuccess, result.ErrorMessage);
        Assert.True(result.Value!.IsPrimary);
        Assert.Equal(new[] { east }, await PrimaryBranchIdsAsync(org));
        await using var fresh = CreateContext();
        var rows = await fresh.OrganizationBranches.AsNoTracking()
            .Where(x => x.OrganizationId == org.Value)
            .ToDictionaryAsync(x => x.Id, x => x.IsPrimary);
        Assert.True(rows[east.Value]);
        Assert.False(rows[main.Value]);
    }

    [Fact]
    public async Task Primary_lookup_used_by_POS_inventory_returns_the_persisted_primary()
    {
        var (org, main, east) = await SeedOrganizationAsync(withPrimaryMain: true);

        Assert.True((await SetPrimaryAsync(org, east)).IsSuccess);
        Assert.Equal(east.Value, await PrimaryLookupAsync(org));

        Assert.True((await SetPrimaryAsync(org, main)).IsSuccess);
        Assert.Equal(main.Value, await PrimaryLookupAsync(org));
        Assert.Equal(new[] { main }, await PrimaryBranchIdsAsync(org));
    }

    [Fact]
    public async Task Organization_without_primary_gets_one_and_inventory_lookup_succeeds()
    {
        var (org, main, _) = await SeedOrganizationAsync(withPrimaryMain: false);
        await using (var scope = CreateContext())
        {
            var before = await new GetOrganizationPrimaryBranch(new OrganizationBranchRepository(scope)).ExecuteAsync(org);
            Assert.False(before.IsSuccess);
            Assert.Equal(ApplicationErrorCodes.BranchNotFound, before.ErrorCode);
        }

        var result = await SetPrimaryAsync(org, main);

        Assert.True(result.IsSuccess, result.ErrorMessage);
        Assert.Equal(main.Value, await PrimaryLookupAsync(org));
    }

    [Fact]
    public async Task Setting_the_current_primary_again_changes_nothing()
    {
        var (org, main, _) = await SeedOrganizationAsync(withPrimaryMain: true);
        var before = await UpdatedAtAsync(main);

        var result = await SetPrimaryAsync(org, main);

        Assert.True(result.IsSuccess, result.ErrorMessage);
        Assert.Equal(new[] { main }, await PrimaryBranchIdsAsync(org));
        Assert.Equal(before, await UpdatedAtAsync(main));
    }

    [Fact]
    public async Task Branch_of_another_organization_is_not_found_and_nothing_changes()
    {
        var (org, main, _) = await SeedOrganizationAsync(withPrimaryMain: true);
        var (otherOrg, otherMain, otherEast) = await SeedOrganizationAsync(withPrimaryMain: true);

        var result = await SetPrimaryAsync(org, otherEast);

        Assert.False(result.IsSuccess);
        Assert.Equal(ApplicationErrorCodes.BranchNotFound, result.ErrorCode);
        Assert.Equal(new[] { main }, await PrimaryBranchIdsAsync(org));
        Assert.Equal(new[] { otherMain }, await PrimaryBranchIdsAsync(otherOrg));
    }

    [Fact]
    public async Task Inactive_branch_cannot_become_primary_and_nothing_changes()
    {
        var (org, main, east) = await SeedOrganizationAsync(withPrimaryMain: true);
        await using (var db = CreateContext())
        {
            var repository = new OrganizationBranchRepository(db);
            var branch = (await repository.GetByIdAsync(east))!;
            branch.Suspend(PlatformUserId.New(), "Temporary renovation work", T0.AddMinutes(1));
            await repository.UpdateAsync(branch);
            await new PlatformUnitOfWork(db).SaveChangesAsync();
        }

        var result = await SetPrimaryAsync(org, east);

        Assert.False(result.IsSuccess);
        Assert.Equal(DomainErrorCodes.OrganizationBranchPrimaryChangeInvalid, result.ErrorCode);
        Assert.Equal(new[] { main }, await PrimaryBranchIdsAsync(org));
    }

    [Fact]
    public async Task Failure_after_demotion_rolls_back_the_whole_change()
    {
        var (org, main, east) = await SeedOrganizationAsync(withPrimaryMain: true);

        await using (var db = CreateContext())
        {
            var unitOfWork = new FailingSecondSaveUnitOfWork(new PlatformUnitOfWork(db));
            var useCase = new SetPrimaryBranch(
                new OrganizationBranchRepository(db),
                new BranchDeliveryPolicyRepository(db),
                unitOfWork,
                new FixedClock(T0.AddMinutes(5)));

            await Assert.ThrowsAsync<InvalidOperationException>(() => useCase.ExecuteAsync(org, east));
            Assert.Equal(2, unitOfWork.SaveCalls);
        }

        Assert.Equal(new[] { main }, await PrimaryBranchIdsAsync(org));
    }

    [Fact]
    public async Task Concurrent_changes_serialize_and_never_leave_two_primaries()
    {
        var (org, _, east) = await SeedOrganizationAsync(withPrimaryMain: true);
        var west = await AddBranchAsync(org, "WEST", "West Branch");

        for (var round = 0; round < 5; round++)
        {
            var results = await Task.WhenAll(
                Enumerable.Range(0, 6).Select(i => SetPrimaryAsync(org, i % 2 == 0 ? east : west)));

            Assert.All(results, r => Assert.True(r.IsSuccess, r.ErrorMessage));
            var primaries = await PrimaryBranchIdsAsync(org);
            Assert.Single(primaries);
            Assert.Contains(primaries[0], new[] { east, west });
        }
    }

    [Fact]
    public async Task Database_rejects_a_second_primary_and_maps_it_to_a_conflict()
    {
        var (org, _, east) = await SeedOrganizationAsync(withPrimaryMain: true);

        await using var db = CreateContext();
        var record = await db.OrganizationBranches.FirstAsync(x => x.Id == east.Value);
        record.IsPrimary = true;

        var conflict = await Assert.ThrowsAsync<PersistenceConflictException>(
            () => new PlatformUnitOfWork(db).SaveChangesAsync());
        Assert.Equal(ApplicationErrorCodes.ConcurrencyConflict, conflict.ErrorCode);
        Assert.Single(await PrimaryBranchIdsAsync(org));
    }

    private async Task<ApplicationResult<OrganizationBranchDto>> SetPrimaryAsync(
        PlatformOrganizationId organizationId,
        OrganizationBranchId branchId)
    {
        await using var db = CreateContext();
        var useCase = new SetPrimaryBranch(
            new OrganizationBranchRepository(db),
            new BranchDeliveryPolicyRepository(db),
            new PlatformUnitOfWork(db),
            new FixedClock(T0.AddMinutes(10)));
        return await useCase.ExecuteAsync(organizationId, branchId);
    }

    private async Task<Guid?> PrimaryLookupAsync(PlatformOrganizationId organizationId)
    {
        await using var db = CreateContext();
        var result = await new GetOrganizationPrimaryBranch(new OrganizationBranchRepository(db)).ExecuteAsync(organizationId);
        return result.IsSuccess ? result.Value!.BranchId : null;
    }

    private async Task<OrganizationBranchId[]> PrimaryBranchIdsAsync(PlatformOrganizationId organizationId)
    {
        await using var db = CreateContext();
        return (await db.OrganizationBranches.AsNoTracking()
                .Where(x => x.OrganizationId == organizationId.Value && x.IsPrimary)
                .Select(x => x.Id)
                .ToListAsync())
            .Select(OrganizationBranchId.From)
            .ToArray();
    }

    private async Task<DateTimeOffset> UpdatedAtAsync(OrganizationBranchId branchId)
    {
        await using var db = CreateContext();
        return await db.OrganizationBranches.AsNoTracking()
            .Where(x => x.Id == branchId.Value)
            .Select(x => x.UpdatedAtUtc)
            .SingleAsync();
    }

    private async Task<(PlatformOrganizationId Org, OrganizationBranchId Main, OrganizationBranchId East)> SeedOrganizationAsync(
        bool withPrimaryMain)
    {
        var suffix = Guid.NewGuid().ToString("N")[..10];
        var organization = PlatformOrganization.Create($"Primary Test {suffix}", $"primary-{suffix}", T0);
        await using (var db = CreateContext())
        {
            await new PlatformOrganizationRepository(db).AddAsync(organization);
            await new PlatformUnitOfWork(db).SaveChangesAsync();
        }

        var main = await AddBranchAsync(organization.Id, "MAIN", "Main Branch");
        if (withPrimaryMain)
        {
            await using var connection = new NpgsqlConnection(ConnectionString);
            await connection.OpenAsync();
            await using var command = new NpgsqlCommand(
                "UPDATE platform.organization_branches SET is_primary = TRUE WHERE id = @id",
                connection);
            command.Parameters.AddWithValue("id", main.Value);
            Assert.Equal(1, await command.ExecuteNonQueryAsync());
        }

        var east = await AddBranchAsync(organization.Id, "EAST", "East Branch");
        return (organization.Id, main, east);
    }

    private async Task<OrganizationBranchId> AddBranchAsync(PlatformOrganizationId organizationId, string code, string name)
    {
        var branch = OrganizationBranch.Create(organizationId, code, name, T0);
        await using var db = CreateContext();
        await new OrganizationBranchRepository(db).AddAsync(branch);
        await new PlatformUnitOfWork(db).SaveChangesAsync();
        return branch.Id;
    }

    private PlatformDbContext CreateContext() =>
        new(new DbContextOptionsBuilder<PlatformDbContext>().UseNpgsql(ConnectionString).Options);

    private sealed class FixedClock(DateTimeOffset utc) : IClock
    {
        public DateTimeOffset UtcNow => utc;
    }

    /// <summary>Lets the demotion save inside the locked transaction, then fails the promotion save.</summary>
    private sealed class FailingSecondSaveUnitOfWork(IPlatformUnitOfWork inner) : IPlatformUnitOfWork
    {
        public int SaveCalls { get; private set; }

        public async Task SaveChangesAsync(CancellationToken cancellationToken = default)
        {
            SaveCalls++;
            if (SaveCalls == 2)
            {
                throw new InvalidOperationException("Simulated failure while saving the promotion.");
            }

            await inner.SaveChangesAsync(cancellationToken);
        }

        public Task ExecuteWithOrganizationLockAsync(
            Guid organizationId,
            Func<CancellationToken, Task> action,
            CancellationToken cancellationToken = default) =>
            inner.ExecuteWithOrganizationLockAsync(organizationId, action, cancellationToken);
    }
}
