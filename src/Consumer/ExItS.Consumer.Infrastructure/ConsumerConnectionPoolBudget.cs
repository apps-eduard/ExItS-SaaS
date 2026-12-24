namespace ExItS.Consumer.Infrastructure;

/// <summary>
/// Single-host connection budget. Platform 32 + POS 48 + Consumer 16 = 96,
/// leaving one usable slot under max_connections=100 with 3 reserved.
/// Multi-replica hosts must divide these budgets (R-221).
/// </summary>
public static class ConsumerConnectionPoolBudget
{
    public const int PlatformMaxPoolSize = 32;
    public const int PosMaxPoolSize = 48;
    public const int ConsumerMaxPoolSize = DependencyInjection.DefaultMaxPoolSize;
    public const int PostgresMaxConnections = 100;
    public const int ReservedConnections = 3;

    public static int CombinedSingleHostBudget =>
        PlatformMaxPoolSize + PosMaxPoolSize + ConsumerMaxPoolSize;

    public static int UsableConnections => PostgresMaxConnections - ReservedConnections;
}
