namespace ExItS.Consumer.Infrastructure;

/// <summary>
/// Single-host connection budget. Platform 24 + POS 32 + Consumer 12 = 68 of 97 usable
/// connections, leaving 29 slots of headroom. Maintenance reserve is at least 10.
/// Multi-replica hosts must divide these budgets (R-221).
/// </summary>
public static class ConsumerConnectionPoolBudget
{
    public const int PlatformMaxPoolSize = 24;
    public const int PosMaxPoolSize = 32;
    public const int ConsumerMaxPoolSize = DependencyInjection.DefaultMaxPoolSize;
    public const int PostgresMaxConnections = 100;
    public const int ReservedConnections = 3;
    public const int MinimumMaintenanceReserve = 10;

    public static int CombinedSingleHostBudget =>
        PlatformMaxPoolSize + PosMaxPoolSize + ConsumerMaxPoolSize;

    public static int UsableConnections => PostgresMaxConnections - ReservedConnections;

    public static int Headroom => UsableConnections - CombinedSingleHostBudget;
}
