using System.Diagnostics;

namespace ExItS.ArchitectureTests;

/// <summary>
/// Portfolio independence: ExItS must not nest or track a forbidden foreign product source tree.
/// </summary>
public sealed class RepositorySafetyTests
{
    private static string ForbiddenToken => PortfolioIndependenceTokens.ForbiddenToken;

    [Fact]
    public void Root_git_does_not_track_forbidden_nested_product_paths()
    {
        var root = FindRepositoryRoot();
        var tracked = RunGit(root, "ls-files", "--", ForbiddenToken + "/");
        Assert.True(string.IsNullOrWhiteSpace(tracked),
            "Root Git must not track a forbidden nested product tree. Output: " + tracked);
    }

    [Fact]
    public void Root_forbidden_nested_product_directory_does_not_exist()
    {
        var root = FindRepositoryRoot();
        Assert.False(
            Directory.Exists(Path.Combine(root, ForbiddenToken)),
            "A forbidden nested product directory must not exist in the ExItS workspace.");
    }

    [Fact]
    public void Root_solution_does_not_list_forbidden_foreign_product_projects()
    {
        var root = FindRepositoryRoot();
        var slnx = Path.Combine(root, "ExItS.slnx");
        Assert.True(File.Exists(slnx), "ExItS.slnx must exist.");
        var text = File.ReadAllText(slnx);
        Assert.DoesNotContain(ForbiddenToken, text, StringComparison.OrdinalIgnoreCase);
    }

    [Fact]
    public void PinoyBusinessPOS_and_DesignSystem_projects_exist_without_forbidden_foreign_csproj()
    {
        var root = FindRepositoryRoot();
        Assert.True(Directory.Exists(Path.Combine(root, "src", "Products", "PinoyBusinessPOS")));
        Assert.False(Directory.Exists(Path.Combine(root, "src", "Shared", "ExItS.DesignSystem")));
        Assert.False(Directory.Exists(Path.Combine(root, "Shared")));
        Assert.False(Directory.Exists(Path.Combine(root, "Products")));

        var csprojs = Directory.GetFiles(root, "*.csproj", SearchOption.AllDirectories)
            .Where(p => !p.Contains($"{Path.DirectorySeparatorChar}bin{Path.DirectorySeparatorChar}", StringComparison.OrdinalIgnoreCase)
                        && !p.Contains($"{Path.DirectorySeparatorChar}obj{Path.DirectorySeparatorChar}", StringComparison.OrdinalIgnoreCase))
            .Select(Path.GetFileNameWithoutExtension)
            .ToArray();

        Assert.DoesNotContain(csprojs, name => name is not null && name.Equals("ExItS.PinoyBusinessPOS.Maui", StringComparison.Ordinal));
        Assert.DoesNotContain(csprojs, name => name is not null && name.Equals("ExItS.PinoyBusinessPOS.Web", StringComparison.Ordinal));
        Assert.DoesNotContain(csprojs, name => name is not null && name.Equals("ExItS.DesignSystem", StringComparison.Ordinal));
        Assert.DoesNotContain(csprojs, name => name is not null && name.Contains(ForbiddenToken, StringComparison.OrdinalIgnoreCase));
    }

    [Fact]
    public void Root_git_does_not_track_runtime_uploads_database_dumps_or_local_databases()
    {
        var root = FindRepositoryRoot();
        var tracked = RunGit(root, "ls-files")
            .Split('\n', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);

        string[] forbiddenSegments = ["/App_Data/", "/personal-profile-photos/", "/product-images/", "/platform-product-images/", "/ops/backup/local/"];
        string[] forbiddenSuffixes = [".dump", ".dump.enc", ".pgdump", ".backup", ".sql.gz", ".db", ".sqlite", ".sqlite3", ".mdf", ".ldf", ".pfx", ".p12", ".trx"];

        var offenders = tracked
            .Where(path =>
            {
                var normalized = "/" + path.Replace('\\', '/');
                return forbiddenSegments.Any(s => normalized.Contains(s, StringComparison.OrdinalIgnoreCase))
                    || forbiddenSuffixes.Any(s => normalized.EndsWith(s, StringComparison.OrdinalIgnoreCase));
            })
            .ToArray();

        Assert.True(offenders.Length == 0,
            "Runtime uploads, database dumps, local databases and certificates must not be tracked: " + string.Join(", ", offenders));
    }

    [Theory]
    [InlineData("src/Platform/ExItS.Platform.Api/App_Data/personal-profile-photos/sample.png")]
    [InlineData("src/Products/PinoyBusinessPOS/ExItS.PinoyBusinessPOS.Api/App_Data/product-images/sample.webp")]
    [InlineData("src/Platform/ExItS.Platform.Api/App_Data/other-runtime/sample.bin")]
    [InlineData("ops/backup/local/platform.dump")]
    [InlineData("tests/sample-results.trx")]
    public void Runtime_upload_and_dump_paths_are_git_ignored(string relativePath)
    {
        var root = FindRepositoryRoot();
        var ignored = RunGit(root, "check-ignore", "--no-index", relativePath);
        Assert.False(string.IsNullOrWhiteSpace(ignored), $"{relativePath} must be ignored by .gitignore.");
    }

    private static string FindRepositoryRoot()
    {
        var dir = new DirectoryInfo(AppContext.BaseDirectory);
        while (dir is not null)
        {
            var gitPath = Path.Combine(dir.FullName, ".git");
            // Worktrees use a .git file (gitdir:) instead of a .git directory.
            if (File.Exists(Path.Combine(dir.FullName, "ExItS.slnx"))
                && (Directory.Exists(gitPath) || File.Exists(gitPath)))
            {
                return dir.FullName;
            }

            dir = dir.Parent;
        }

        throw new InvalidOperationException("Could not locate ExItS repository root from test base directory.");
    }

    private static string RunGit(string workingDirectory, params string[] args)
    {
        var psi = new ProcessStartInfo
        {
            FileName = "git",
            WorkingDirectory = workingDirectory,
            RedirectStandardOutput = true,
            RedirectStandardError = true,
            UseShellExecute = false,
            CreateNoWindow = true
        };
        foreach (var arg in args)
        {
            psi.ArgumentList.Add(arg);
        }

        using var process = Process.Start(psi)
            ?? throw new InvalidOperationException("Failed to start git.");
        var stdout = process.StandardOutput.ReadToEnd();
        var stderr = process.StandardError.ReadToEnd();
        process.WaitForExit();
        if (process.ExitCode != 0 && args[0] != "check-ignore")
        {
            throw new InvalidOperationException($"git {string.Join(' ', args)} failed ({process.ExitCode}): {stderr}");
        }

        return stdout.Trim();
    }
}
