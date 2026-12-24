using ExItS.Deployment;

namespace ExItS.Deployment.Tests;

public sealed class PortfolioConnectionPoolBudgetTests
{
    [Fact]
    public void Shared_single_replica_defaults_leave_headroom_above_maintenance_reserve()
    {
        var result = PortfolioConnectionPoolBudget.Validate(PortfolioConnectionPoolBudget.SharedSingleReplicaDefaults());
        Assert.True(result.Passed, string.Join("; ", result.Findings));
        Assert.Equal(68, PortfolioConnectionPoolBudget.CombinedSingleHostBudget);
        Assert.Equal(29, PortfolioConnectionPoolBudget.Headroom());
        Assert.True(PortfolioConnectionPoolBudget.Headroom() >= PortfolioConnectionPoolBudget.MinimumMaintenanceReserve);
    }

    [Fact]
    public void Shared_host_rejects_replica_multiplication_and_undersized_maintenance()
    {
        var replicas = PortfolioConnectionPoolBudget.SharedSingleReplicaDefaults() with
        {
            PlatformReplicas = 2,
            PosReplicas = 2,
            ConsumerReplicas = 2
        };
        var replicaResult = PortfolioConnectionPoolBudget.Validate(replicas);
        Assert.False(replicaResult.Passed);

        var maintenance = PortfolioConnectionPoolBudget.SharedSingleReplicaDefaults() with { MaintenanceReserve = 4 };
        var maintenanceResult = PortfolioConnectionPoolBudget.Validate(maintenance);
        Assert.False(maintenanceResult.Passed);
    }

    [Fact]
    public void Separate_database_hosts_account_each_owner_independently()
    {
        var request = PortfolioConnectionPoolBudget.SharedSingleReplicaDefaults() with { SharedDatabaseHost = false };
        var result = PortfolioConnectionPoolBudget.Validate(request);
        Assert.True(result.Passed, string.Join("; ", result.Findings));
    }
}
