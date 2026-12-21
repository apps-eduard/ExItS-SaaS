using System.Diagnostics;

namespace ExItS.ArchitectureTests;

/// <summary>
/// Active top-level source structure: Platform, Consumer, Products and Shared only.
/// The obsolete ExItS Premium playground (src/ExItS.Premium, port 5180) is retired.
/// </summary>
public sealed class SourceTreeStructureArchitectureTests
{
    private static readonly string[] ApprovedSourceRoots = ["Platform", "Consumer", "Products", "Shared"];

    [Fact]
    public void Tracked_source_uses_only_the_approved_top_level_folders()
    {
        var root = FindRepositoryRoot();
        var topLevel = TrackedFiles(root, "src/")
            .Select(path => path.Split('/'))
            .Where(parts => parts.Length > 2)
            .Select(parts => parts[1])
            .Distinct(StringComparer.Ordinal)
            .ToArray();

        var unexpected = topLevel.Except(ApprovedSourceRoots, StringComparer.Ordinal).ToArray();
        Assert.True(unexpected.Length == 0,
            "src/ may only contain Platform, Consumer, Products and Shared. Unexpected: " + string.Join(", ", unexpected));
        Assert.Contains("Platform", topLevel);
        Assert.Contains("Consumer", topLevel);
        Assert.Contains("Products", topLevel);
    }

    [Fact]
    public void Retired_premium_playground_is_not_recreated()
    {
        var root = FindRepositoryRoot();
        Assert.False(Directory.Exists(Path.Combine(root, "src", "ExItS.Premium")),
            "The retired ExItS Premium playground must not be recreated under src/ExItS.Premium.");

        var tracked = TrackedFiles(root);
        var premiumPaths = tracked
            .Where(path => path.Contains("ExItS.Premium", StringComparison.OrdinalIgnoreCase))
            .ToArray();
        Assert.True(premiumPaths.Length == 0,
            "No tracked path may belong to the retired ExItS Premium playground: " + string.Join(", ", premiumPaths.Take(10)));

        var premiumPackages = tracked
            .Where(path => path.EndsWith("package.json", StringComparison.Ordinal)
                && !path.Contains("/node_modules/", StringComparison.Ordinal))
            .Where(path => File.Exists(Path.Combine(root, path))
                && File.ReadAllText(Path.Combine(root, path)).Contains("\"exits-premium-web\"", StringComparison.Ordinal))
            .ToArray();
        Assert.True(premiumPackages.Length == 0,
            "No package may reintroduce exits-premium-web: " + string.Join(", ", premiumPackages));

        var slnx = File.ReadAllText(Path.Combine(root, "ExItS.slnx"));
        Assert.DoesNotContain("ExItS.Premium", slnx, StringComparison.OrdinalIgnoreCase);
    }

    private static string[] TrackedFiles(string root, string? pathspec = null)
    {
        var args = pathspec is null ? new[] { "ls-files" } : new[] { "ls-files", "--", pathspec };
        return RunGit(root, args)
            .Split('\n', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
    }

    private static string FindRepositoryRoot()
    {
        var dir = new DirectoryInfo(AppContext.BaseDirectory);
        while (dir is not null)
        {
            var gitPath = Path.Combine(dir.FullName, ".git");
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
        if (process.ExitCode != 0)
        {
            throw new InvalidOperationException($"git {string.Join(' ', args)} failed ({process.ExitCode}): {stderr}");
        }

        return stdout.Trim();
    }
}
