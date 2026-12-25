using System.Diagnostics;
using Npgsql;

namespace ExItS.Consumer.CrossService.IntegrationTests;

internal sealed class DisposablePostgres18 : IAsyncDisposable
{
    private readonly string _name;

    private DisposablePostgres18(string name, string connectionString)
    {
        _name = name;
        ConnectionString = connectionString;
    }

    public string ConnectionString { get; }

    public string GetConnectionString() => ConnectionString;

    public static async Task<DisposablePostgres18> StartAsync(string database)
    {
        var name = "exitsb75" + Guid.NewGuid().ToString("N");
        var password = Guid.NewGuid().ToString("N");
        await DockerAsync(
            $"run -d --name {name} -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD={password} -e POSTGRES_DB={database} -p 127.0.0.1::5432 postgres:18");
        try
        {
            var mapped = (await DockerAsync($"port {name} 5432/tcp")).Trim();
            var port = mapped.Split(':').Last();
            var connectionString =
                $"Host=127.0.0.1;Port={port};Database={database};Username=postgres;Password={password}";
            var deadline = DateTime.UtcNow.AddSeconds(45);
            while (true)
            {
                try
                {
                    await using var connection = new NpgsqlConnection(connectionString);
                    await connection.OpenAsync();
                    return new DisposablePostgres18(name, connectionString);
                }
                catch when (DateTime.UtcNow < deadline)
                {
                    await Task.Delay(250);
                }
            }
        }
        catch
        {
            try
            {
                await DockerAsync($"rm -f {name}");
            }
            catch
            {
            }

            throw;
        }
    }

    public async ValueTask DisposeAsync()
    {
        try
        {
            await DockerAsync($"rm -f {_name}");
        }
        catch
        {
        }
    }

    private static async Task<string> DockerAsync(string arguments)
    {
        var startInfo = new ProcessStartInfo
        {
            FileName = "docker",
            Arguments = arguments,
            RedirectStandardOutput = true,
            RedirectStandardError = true,
            UseShellExecute = false,
            CreateNoWindow = true
        };
        using var process = Process.Start(startInfo)
            ?? throw new InvalidOperationException("Failed to start docker.");
        var stdout = await process.StandardOutput.ReadToEndAsync();
        var stderr = await process.StandardError.ReadToEndAsync();
        await process.WaitForExitAsync();
        if (process.ExitCode != 0)
        {
            throw new InvalidOperationException($"docker {arguments} failed: {stderr}");
        }

        return stdout;
    }
}
