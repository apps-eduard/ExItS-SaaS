using ExItS.Platform.Application.Identity;

namespace ExItS.ArchitectureTests;

/// <summary>
/// Enforces the Owner Architecture Decision (M-3.1.2) decommissioning all .NET MAUI projects,
/// SQLite client outbox libraries, C# offline dispatchers, MAUI workloads/packages, and custom
/// URI callback schemes while preserving shared Web/PWA backend APIs and typed HTTP API clients.
/// </summary>
public sealed class MauiDecommissionArchitectureTests
{
    [Fact]
    public void Solution_and_repository_contain_no_maui_or_sqlite_local_store_projects()
    {
        var root = FindRepositoryRoot();
        var slnx = File.ReadAllText(Path.Combine(root, "ExItS.slnx"));

        Assert.DoesNotContain(".Maui", slnx, StringComparison.OrdinalIgnoreCase);
        Assert.DoesNotContain(".LocalStore", slnx, StringComparison.OrdinalIgnoreCase);

        var projectEntries = slnx
            .Split('\n', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
            .Where(line => line.StartsWith("<Project Path=", StringComparison.Ordinal))
            .ToArray();
        Assert.Equal(projectEntries.Length, projectEntries.Distinct(StringComparer.OrdinalIgnoreCase).Count());

        Assert.False(Directory.Exists(Path.Combine(root, "src", "Products", "PinoyBusinessPOS", "ExItS.PinoyBusinessPOS.Maui")));
        Assert.False(Directory.Exists(Path.Combine(root, "src", "Products", "PinoyBusinessPOS", "ExItS.PinoyBusinessPOS.LocalStore")));

        var csprojs = Directory.GetFiles(root, "*.csproj", SearchOption.AllDirectories)
            .Where(p => !p.Contains($"{Path.DirectorySeparatorChar}bin{Path.DirectorySeparatorChar}", StringComparison.OrdinalIgnoreCase)
                        && !p.Contains($"{Path.DirectorySeparatorChar}obj{Path.DirectorySeparatorChar}", StringComparison.OrdinalIgnoreCase))
            .ToArray();

        foreach (var csproj in csprojs)
        {
            var name = Path.GetFileNameWithoutExtension(csproj);
            Assert.DoesNotContain("Maui", name, StringComparison.OrdinalIgnoreCase);
            Assert.DoesNotContain("LocalStore", name, StringComparison.OrdinalIgnoreCase);

            var content = File.ReadAllText(csproj);
            Assert.DoesNotContain("UseMaui", content, StringComparison.OrdinalIgnoreCase);
            Assert.DoesNotContain("Microsoft.Maui", content, StringComparison.OrdinalIgnoreCase);
            Assert.DoesNotContain("Microsoft.Data.Sqlite", content, StringComparison.OrdinalIgnoreCase);
            Assert.DoesNotContain("SQLitePCLRaw", content, StringComparison.OrdinalIgnoreCase);
            Assert.DoesNotContain("-android", content, StringComparison.OrdinalIgnoreCase);
            Assert.DoesNotContain("-ios", content, StringComparison.OrdinalIgnoreCase);
            Assert.DoesNotContain("-maccatalyst", content, StringComparison.OrdinalIgnoreCase);
        }

        var packagesProps = File.ReadAllText(Path.Combine(root, "Directory.Packages.props"));
        Assert.DoesNotContain("Microsoft.Maui", packagesProps, StringComparison.OrdinalIgnoreCase);
        Assert.DoesNotContain("Microsoft.Data.Sqlite", packagesProps, StringComparison.OrdinalIgnoreCase);
        Assert.DoesNotContain("SQLitePCLRaw", packagesProps, StringComparison.OrdinalIgnoreCase);
    }

    [Fact]
    public void Active_dotnet_sources_contain_no_maui_offline_dispatchers_or_custom_callback_scheme()
    {
        var root = FindRepositoryRoot();
        var csFiles = Directory.GetFiles(Path.Combine(root, "src"), "*.cs", SearchOption.AllDirectories)
            .Where(p => !p.Contains($"{Path.DirectorySeparatorChar}bin{Path.DirectorySeparatorChar}", StringComparison.OrdinalIgnoreCase)
                        && !p.Contains($"{Path.DirectorySeparatorChar}obj{Path.DirectorySeparatorChar}", StringComparison.OrdinalIgnoreCase))
            .ToArray();

        foreach (var file in csFiles)
        {
            Assert.DoesNotContain("OfflineDispatcher", Path.GetFileName(file), StringComparison.OrdinalIgnoreCase);
            var text = File.ReadAllText(file);
            Assert.DoesNotContain("IOfflineOperationDispatcher", text, StringComparison.Ordinal);
            Assert.DoesNotContain("IOfflineOperationQueue", text, StringComparison.Ordinal);
            Assert.DoesNotContain("Microsoft.Data.Sqlite", text, StringComparison.Ordinal);
        }

        Assert.Equal(
            ExternalAuthReturnUrl.DefaultAdminCallback,
            ExternalAuthReturnUrl.Sanitize("exitspos://auth/callback", allowDevLocalhostAbsolute: true));

        foreach (var file in csFiles)
        {
            var text = File.ReadAllText(file);
            Assert.DoesNotContain("PosExternalAuth", text, StringComparison.Ordinal);
            Assert.DoesNotContain("exitspos://", text, StringComparison.OrdinalIgnoreCase);
        }

        var deployScript = File.ReadAllText(Path.Combine(root, "ops", "deploy", "Invoke-ExItsDeploy.ps1"));
        Assert.DoesNotContain("--maui-api", deployScript, StringComparison.OrdinalIgnoreCase);
        Assert.DoesNotContain("EXITS_MAUI_POS_API_BASE_URL", deployScript, StringComparison.Ordinal);

        var pilotEnv = File.ReadAllText(Path.Combine(root, "ops", "deploy", "templates", "pilot.env.example"));
        Assert.DoesNotContain("EXITS_MAUI_POS_API_BASE_URL", pilotEnv, StringComparison.Ordinal);
        Assert.DoesNotContain("--maui-api", pilotEnv, StringComparison.OrdinalIgnoreCase);
    }

    [Fact]
    public void Shared_backend_apis_typed_api_clients_and_web_pwa_offline_contracts_are_preserved()
    {
        var root = FindRepositoryRoot();
        var slnx = File.ReadAllText(Path.Combine(root, "ExItS.slnx"));

        Assert.Contains("ExItS.PinoyBusinessPOS.ApiClient.csproj", slnx, StringComparison.Ordinal);
        Assert.Contains("ExItS.PinoyLoanManager.ApiClient.csproj", slnx, StringComparison.Ordinal);

        Assert.True(File.Exists(Path.Combine(
            root, "src", "Products", "PinoyBusinessPOS", "ExItS.PinoyBusinessPOS.Application",
            "Abstractions", "IPosIdempotencyService.cs")));
        Assert.True(File.Exists(Path.Combine(
            root, "src", "Products", "PinoyBusinessPOS", "ExItS.PinoyBusinessPOS.Application",
            "Offline", "OfflineOperationTypes.cs")));
        Assert.True(File.Exists(Path.Combine(
            root, "src", "Products", "PinoyBusinessPOS", "ExItS.PinoyBusinessPOS.Api",
            "Offline", "OfflinePriceAuthorityEndpoints.cs")));
        Assert.True(File.Exists(Path.Combine(
            root, "src", "Products", "PinoyBusinessPOS", "ExItS.PinoyBusinessPOS.Api",
            "Offline", "OfflineOperatingGrantEndpoints.cs")));
        Assert.True(File.Exists(Path.Combine(
            root, "src", "Products", "PinoyBusinessPOS", "ExItS.PinoyBusinessPOS.ApiClient",
            "PosSaleClient.cs")));
        Assert.True(File.Exists(Path.Combine(
            root, "src", "Products", "PinoyBusinessPOS", "ExItS.PinoyBusinessPOS.Web",
            "package.json")));
        Assert.True(File.Exists(Path.Combine(
            root, "src", "Consumer", "PinoyOne", "ExItS.PinoyOne.Web",
            "package.json")));
    }

    private static string FindRepositoryRoot()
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

        throw new InvalidOperationException("Repository root not found.");
    }
}
