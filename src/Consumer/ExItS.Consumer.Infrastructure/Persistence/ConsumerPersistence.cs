using Microsoft.EntityFrameworkCore;

namespace ExItS.Consumer.Infrastructure.Persistence;

public static class ConsumerPersistence
{
    public static DbContextOptions<ConsumerDbContext> CreateOptions(string connectionString)
    {
        var builder = new DbContextOptionsBuilder<ConsumerDbContext>();
        Configure(builder, connectionString);
        return builder.Options;
    }

    public static void Configure(DbContextOptionsBuilder options, string connectionString)
    {
        options.UseNpgsql(connectionString, npgsql =>
            npgsql.MigrationsHistoryTable("__EFMigrationsHistory", ConsumerDbContext.SchemaName));
    }
}
