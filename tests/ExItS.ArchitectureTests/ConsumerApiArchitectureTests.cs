namespace ExItS.ArchitectureTests;

public sealed class ConsumerApiArchitectureTests
{
    private static string RepoRoot()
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

        throw new InvalidOperationException("Could not locate ExItS.slnx from test base directory.");
    }

    [Fact]
    public void Dedicated_consumer_api_is_registered_and_isolated_from_platform_runtime()
    {
        var root = RepoRoot();
        var slnx = File.ReadAllText(Path.Combine(root, "ExItS.slnx"));
        Assert.Contains("ExItS.Consumer.Api", slnx, StringComparison.Ordinal);
        Assert.Contains("ExItS.Consumer.Application", slnx, StringComparison.Ordinal);

        var application = File.ReadAllText(Path.Combine(root, "src/Consumer/ExItS.Consumer.Application/ExItS.Consumer.Application.csproj"));
        Assert.DoesNotContain("ExItS.Consumer.Infrastructure", application, StringComparison.Ordinal);
        Assert.DoesNotContain("EntityFrameworkCore", application, StringComparison.OrdinalIgnoreCase);
        Assert.DoesNotContain("Npgsql", application, StringComparison.OrdinalIgnoreCase);

        var api = File.ReadAllText(Path.Combine(root, "src/Consumer/ExItS.Consumer.Api/ExItS.Consumer.Api.csproj"));
        Assert.Contains("ExItS.Consumer.Application", api, StringComparison.Ordinal);
        Assert.Contains("ExItS.Consumer.Infrastructure", api, StringComparison.Ordinal);
        Assert.DoesNotContain("ExItS.Platform.Infrastructure", api, StringComparison.Ordinal);
        Assert.DoesNotContain("ExItS.PinoyBusinessPOS.Infrastructure", api, StringComparison.Ordinal);

        var program = File.ReadAllText(Path.Combine(root, "src/Consumer/ExItS.Consumer.Api/Program.cs"));
        Assert.Contains("must not apply migrations on startup", program, StringComparison.Ordinal);
        Assert.Contains("must not open ExItS_Platform", program, StringComparison.Ordinal);
        Assert.DoesNotContain(".Migrate(", program, StringComparison.Ordinal);
        Assert.DoesNotContain(".MigrateAsync(", program, StringComparison.Ordinal);

        var platformApi = File.ReadAllText(Path.Combine(root, "src/Platform/ExItS.Platform.Api/ExItS.Platform.Api.csproj"));
        Assert.DoesNotContain("ExItS.Consumer.Api", platformApi, StringComparison.Ordinal);
        Assert.DoesNotContain("ExItS.Consumer.Infrastructure", platformApi, StringComparison.Ordinal);

        var endpoints = File.ReadAllText(Path.Combine(root, "src/Consumer/ExItS.Consumer.Api/ConsumerEndpoints.cs"));
        Assert.Contains("/api/v1/personal", endpoints, StringComparison.Ordinal);
        Assert.DoesNotContain("utang-migrations", endpoints, StringComparison.Ordinal);
        Assert.DoesNotContain("linked-merchants", endpoints, StringComparison.Ordinal);
        Assert.DoesNotContain("start-business", endpoints, StringComparison.Ordinal);

        var pinoyOne = File.ReadAllText(Path.Combine(root, "src/Consumer/PinoyOne/ExItS.PinoyOne.Web/package.json"));
        Assert.DoesNotContain("6491", pinoyOne, StringComparison.Ordinal);
    }
}
