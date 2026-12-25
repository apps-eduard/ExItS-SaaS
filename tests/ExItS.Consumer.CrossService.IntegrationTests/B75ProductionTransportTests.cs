using System.Diagnostics;
using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using ExItS.Consumer.Infrastructure;
using ExItS.Consumer.Infrastructure.Persistence;

namespace ExItS.Consumer.CrossService.IntegrationTests;

public sealed class B75ProductionTransportTests
{
    private const string StrongS2SToken = "b75-combined-consumer-s2s-secret-0123456789abcd";

    [Fact]
    public async Task Production_consumer_internal_workflow_rejects_plain_http()
    {
        await using var container = await DisposablePostgres18.StartAsync("exits_consumer_admin");
        var provisioned = await ConsumerDatabaseProvisioning.ProvisionAsync(
            container.GetConnectionString(),
            "exits_consumer",
            Guid.NewGuid().ToString("N"),
            Guid.NewGuid().ToString("N"),
            Guid.NewGuid().ToString("N"));
        await ConsumerDatabaseProvisioning.ApplyMigrationsAsOwnerAsync(provisioned.OwnerConnectionString);
        await using (var db = new ConsumerDbContext(ConsumerPersistence.CreateOptions(provisioned.OwnerConnectionString)))
        {
            await ConsumerCleanInitialization.SeedKnownFeatureDefinitionsAsync(db, DateTimeOffset.UtcNow);
        }

        await ConsumerDatabaseProvisioning.GrantAppDmlAsync(provisioned.OwnerConnectionString, provisioned.AppRole);

        var consumerUrl = $"http://127.0.0.1:{LoopbackPort.Allocate()}";
        var repoRoot = FindRepoRoot();
        var configuration = typeof(B75ProductionTransportTests).Assembly
            .GetCustomAttributes(typeof(System.Reflection.AssemblyConfigurationAttribute), false)
            .OfType<System.Reflection.AssemblyConfigurationAttribute>()
            .FirstOrDefault()?.Configuration ?? "Debug";
        var dll = Path.Combine(repoRoot, "src", "Consumer", "ExItS.Consumer.Api", "bin", configuration, "net10.0", "ExItS.Consumer.Api.dll");
        var psi = new ProcessStartInfo
        {
            FileName = "dotnet",
            WorkingDirectory = Path.Combine(repoRoot, "src", "Consumer", "ExItS.Consumer.Api"),
            RedirectStandardOutput = true,
            RedirectStandardError = true,
            UseShellExecute = false,
            CreateNoWindow = true
        };
        psi.ArgumentList.Add(dll);
        psi.ArgumentList.Add("--urls");
        psi.ArgumentList.Add(consumerUrl);
        psi.Environment["ASPNETCORE_ENVIRONMENT"] = "Production";
        psi.Environment["AllowedHosts"] = "127.0.0.1";
        psi.Environment["ConnectionStrings__ConsumerDatabase"] = provisioned.AppConnectionString;
        psi.Environment["PlatformAuth__BaseUrl"] = "https://127.0.0.1:9";
        psi.Environment["PlatformAuth__InternalServiceToken"] = StrongS2SToken;
        psi.Environment["LocalValidation__Enabled"] = "false";
        psi.Environment["ConsumerWorkers__Enabled"] = "false";
        psi.Environment["Consumer__MigrateOnStartup"] = "false";
        psi.Environment["Security__EnforceHttps"] = "true";

        using var proc = Process.Start(psi) ?? throw new InvalidOperationException("Failed to start Production Consumer.Api.");
        try
        {
            await WaitUntilHealthyAsync(proc, $"{consumerUrl}/health");
            using var client = new HttpClient(new HttpClientHandler { UseCookies = false, AllowAutoRedirect = false })
            {
                BaseAddress = new Uri(consumerUrl),
                Timeout = TimeSpan.FromSeconds(15)
            };
            using var request = new HttpRequestMessage(HttpMethod.Post, "/api/v1/internal/workflows/utang-source/read")
            {
                Content = JsonContent.Create(new
                {
                    batchId = Guid.NewGuid(),
                    ownerUserIdentityId = Guid.NewGuid(),
                    organizationId = Guid.NewGuid(),
                    relationshipId = Guid.NewGuid()
                })
            };
            request.Headers.TryAddWithoutValidation("X-ExItS-Internal-Token", StrongS2SToken);
            request.Headers.TryAddWithoutValidation("X-ExItS-Internal-Service", "platform-api");
            request.Headers.TryAddWithoutValidation("X-ExItS-Internal-Scope", "consumer.workflow.source.read");
            request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", StrongS2SToken);
            using var response = await client.SendAsync(request);
            Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
        }
        finally
        {
            if (!proc.HasExited)
            {
                proc.Kill(entireProcessTree: true);
                await proc.WaitForExitAsync();
            }
        }
    }

    private static async Task WaitUntilHealthyAsync(Process proc, string healthUrl)
    {
        _ = proc.StandardOutput.ReadToEndAsync();
        var stderrTask = proc.StandardError.ReadToEndAsync();
        using var probe = new HttpClient { Timeout = TimeSpan.FromSeconds(2) };
        var deadline = DateTimeOffset.UtcNow.AddSeconds(40);
        while (DateTimeOffset.UtcNow < deadline)
        {
            if (proc.HasExited)
            {
                throw new InvalidOperationException($"Production Consumer.Api exited ({proc.ExitCode}): {await stderrTask}");
            }

            try
            {
                if ((await probe.GetAsync(healthUrl)).IsSuccessStatusCode)
                {
                    return;
                }
            }
            catch
            {
            }

            await Task.Delay(150);
        }

        throw new TimeoutException($"Timed out waiting for Production Consumer.Api at {healthUrl}.");
    }

    private static string FindRepoRoot()
    {
        var dir = new DirectoryInfo(AppContext.BaseDirectory);
        while (dir is not null)
        {
            if (File.Exists(Path.Combine(dir.FullName, "ExItS.slnx")))
            {
                return dir.FullName;
            }

            dir = dir.Parent;
        }

        throw new InvalidOperationException("Could not locate ExItS.slnx.");
    }
}
