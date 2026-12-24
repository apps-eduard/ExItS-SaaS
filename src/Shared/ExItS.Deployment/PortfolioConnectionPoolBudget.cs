namespace ExItS.Deployment;

/// <summary>
/// Shared-instance and separate-host connection accounting for Platform, POS, and Consumer.
/// Defaults are single-replica: Platform 24 + POS 32 + Consumer 12 = 68 of 97 usable slots.
/// </summary>
public static class PortfolioConnectionPoolBudget
{
    public const int PlatformMaxPoolSize = 24;
    public const int PosMaxPoolSize = 32;
    public const int ConsumerMaxPoolSize = 12;
    public const int PostgresMaxConnections = 100;
    public const int SuperuserReservedConnections = 3;
    public const int MinimumMaintenanceReserve = 10;

    public static int CombinedSingleHostBudget =>
        PlatformMaxPoolSize + PosMaxPoolSize + ConsumerMaxPoolSize;

    public static int UsableConnections(int maxConnections = PostgresMaxConnections, int reserved = SuperuserReservedConnections) =>
        maxConnections - reserved;

    public static int Headroom(
        int platformPool = PlatformMaxPoolSize,
        int posPool = PosMaxPoolSize,
        int consumerPool = ConsumerMaxPoolSize,
        int maxConnections = PostgresMaxConnections,
        int reserved = SuperuserReservedConnections) =>
        UsableConnections(maxConnections, reserved) - (platformPool + posPool + consumerPool);

    public static PortfolioConnectionPoolBudgetResult Validate(PortfolioConnectionPoolBudgetRequest request)
    {
        ArgumentNullException.ThrowIfNull(request);
        var findings = new List<string>();

        if (request.MaintenanceReserve < MinimumMaintenanceReserve)
        {
            findings.Add($"Maintenance reserve must be at least {MinimumMaintenanceReserve} connections.");
        }

        ValidatePositive(request.PlatformPoolSize, "Platform pool", findings);
        ValidatePositive(request.PosPoolSize, "POS pool", findings);
        ValidatePositive(request.ConsumerPoolSize, "Consumer pool", findings);
        ValidatePositive(request.PlatformReplicas, "Platform replicas", findings);
        ValidatePositive(request.PosReplicas, "POS replicas", findings);
        ValidatePositive(request.ConsumerReplicas, "Consumer replicas", findings);
        if (request.WorkerConnections < 0)
        {
            findings.Add("Worker connections cannot be negative. Workers must share a process pool or use a named worker budget.");
        }

        if (request.SharedDatabaseHost)
        {
            var usable = UsableConnections(request.MaxConnections, request.ReservedConnections);
            var application = (request.PlatformPoolSize * request.PlatformReplicas)
                + (request.PosPoolSize * request.PosReplicas)
                + (request.ConsumerPoolSize * request.ConsumerReplicas)
                + request.WorkerConnections;
            var required = application + request.MaintenanceReserve;
            if (required > usable)
            {
                findings.Add(
                    $"Shared-host budget {required} exceeds {usable} usable connections " +
                    $"(application {application} + maintenance {request.MaintenanceReserve}). " +
                    "Divide pools by replica count, reduce worker connections, or use separate database hosts / PgBouncer.");
            }
        }
        else
        {
            ValidateHost("Platform", request.PlatformPoolSize, request.PlatformReplicas, request, findings);
            ValidateHost("POS", request.PosPoolSize, request.PosReplicas, request, findings);
            ValidateHost("Consumer", request.ConsumerPoolSize, request.ConsumerReplicas, request, findings);
        }

        return new PortfolioConnectionPoolBudgetResult(findings.Count == 0, findings);
    }

    public static PortfolioConnectionPoolBudgetRequest SharedSingleReplicaDefaults() =>
        new(
            PlatformMaxPoolSize,
            PosMaxPoolSize,
            ConsumerMaxPoolSize,
            PlatformReplicas: 1,
            PosReplicas: 1,
            ConsumerReplicas: 1,
            WorkerConnections: 0,
            MaintenanceReserve: MinimumMaintenanceReserve,
            SharedDatabaseHost: true,
            MaxConnections: PostgresMaxConnections,
            ReservedConnections: SuperuserReservedConnections);

    private static void ValidateHost(
        string name,
        int poolSize,
        int replicas,
        PortfolioConnectionPoolBudgetRequest request,
        List<string> findings)
    {
        var usable = UsableConnections(request.MaxConnections, request.ReservedConnections);
        var required = (poolSize * replicas) + request.WorkerConnections + request.MaintenanceReserve;
        if (required > usable)
        {
            findings.Add($"{name} host budget {required} exceeds {usable} usable connections.");
        }
    }

    private static void ValidatePositive(int value, string name, List<string> findings)
    {
        if (value < 1)
        {
            findings.Add($"{name} must be at least 1.");
        }
    }
}

public sealed record PortfolioConnectionPoolBudgetRequest(
    int PlatformPoolSize,
    int PosPoolSize,
    int ConsumerPoolSize,
    int PlatformReplicas,
    int PosReplicas,
    int ConsumerReplicas,
    int WorkerConnections,
    int MaintenanceReserve,
    bool SharedDatabaseHost,
    int MaxConnections,
    int ReservedConnections);

public sealed record PortfolioConnectionPoolBudgetResult(
    bool Passed,
    IReadOnlyList<string> Findings);
