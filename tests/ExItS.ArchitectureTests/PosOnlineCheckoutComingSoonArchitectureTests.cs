namespace ExItS.ArchitectureTests;

/// <summary>
/// Owner decision (Stage B2 closure): Card and online GCash stay Coming Soon. Only test assemblies may
/// supply <c>IOnlineCheckoutAvailability</c>; no product source may implement or register it.
/// </summary>
public sealed class PosOnlineCheckoutComingSoonArchitectureTests
{
    private const string AvailabilityContract = "IOnlineCheckoutAvailability";

    [Fact]
    public void No_product_source_implements_or_registers_online_checkout_availability()
    {
        var src = Path.Combine(FindRepoRoot(), "src");
        var offenders = Directory
            .EnumerateFiles(src, "*.cs", SearchOption.AllDirectories)
            .Where(path => !IsBuildOutput(path))
            .Where(path => !path.EndsWith($"{AvailabilityContract}.cs", StringComparison.OrdinalIgnoreCase))
            .Where(path =>
            {
                var text = File.ReadAllText(path);
                return text.Contains($": {AvailabilityContract}", StringComparison.Ordinal)
                    || text.Contains($", {AvailabilityContract}", StringComparison.Ordinal)
                    || text.Contains($"<{AvailabilityContract}", StringComparison.Ordinal)
                    || text.Contains($"typeof({AvailabilityContract})", StringComparison.Ordinal);
            })
            .Select(path => Path.GetRelativePath(src, path))
            .ToList();

        Assert.Empty(offenders);
    }

    [Fact]
    public void Checkout_rejects_online_methods_before_the_branch_scoped_gate()
    {
        var source = File.ReadAllText(Path.Combine(
            FindRepoRoot(),
            "src",
            "Products",
            "PinoyBusinessPOS",
            "ExItS.PinoyBusinessPOS.Application",
            "Sales",
            "SaleUseCases.cs"));

        var onlineGate = source.IndexOf("PaymentCapabilityPolicy.IsOnlineCheckoutMethod(method)", StringComparison.Ordinal);
        var branchGate = source.IndexOf("PaymentMethodAccessGuard.EnsureCheckoutMethodAllowed(", StringComparison.Ordinal);
        Assert.True(onlineGate > 0, "Checkout must evaluate online methods regardless of branch.");
        Assert.True(branchGate > onlineGate, "The online-method gate must run before the branch-scoped gate.");
    }

    private static bool IsBuildOutput(string path) =>
        path.Contains($"{Path.DirectorySeparatorChar}bin{Path.DirectorySeparatorChar}", StringComparison.OrdinalIgnoreCase)
        || path.Contains($"{Path.DirectorySeparatorChar}obj{Path.DirectorySeparatorChar}", StringComparison.OrdinalIgnoreCase)
        || path.Contains($"{Path.DirectorySeparatorChar}node_modules{Path.DirectorySeparatorChar}", StringComparison.OrdinalIgnoreCase);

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

        throw new InvalidOperationException("Repository root not found.");
    }
}
