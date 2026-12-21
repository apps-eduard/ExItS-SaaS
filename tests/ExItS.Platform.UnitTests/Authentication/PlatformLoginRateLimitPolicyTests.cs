using System.Threading.RateLimiting;
using ExItS.Platform.Api.Common;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.FileProviders;
using Microsoft.Extensions.Hosting;

namespace ExItS.Platform.UnitTests.Authentication;

/// <summary>
/// R-177: an exhausted sign-in budget is rejected at once with Retry-After in both Local Validation
/// and Production. The limits themselves are unchanged.
/// </summary>
public sealed class PlatformLoginRateLimitPolicyTests
{
    [Theory]
    [InlineData(true, 200)]
    [InlineData(false, 20)]
    public void Login_budget_keeps_its_limit_and_window_and_never_queues(bool localValidation, int permitLimit)
    {
        var options = PlatformSecurityPipeline.LoginRateLimiterOptions(localValidation);

        Assert.Equal(permitLimit, options.PermitLimit);
        Assert.Equal(TimeSpan.FromMinutes(15), options.Window);
        Assert.Equal(0, options.QueueLimit);
        Assert.True(options.AutoReplenishment);
    }

    [Theory]
    [InlineData(true, 200)]
    [InlineData(false, 20)]
    public async Task Exhausted_budget_rejects_immediately_with_retry_after(bool localValidation, int permitLimit)
    {
        using var limiter = new FixedWindowRateLimiter(PlatformSecurityPipeline.LoginRateLimiterOptions(localValidation));
        for (var i = 0; i < permitLimit; i++)
        {
            using var granted = limiter.AttemptAcquire();
            Assert.True(granted.IsAcquired);
        }

        var pending = limiter.AcquireAsync().AsTask();
        Assert.True(pending.IsCompleted, "An exhausted sign-in budget must not wait in a queue.");
        using var rejected = await pending;
        Assert.False(rejected.IsAcquired);

        var response = new DefaultHttpContext().Response;
        PlatformSecurityPipeline.ApplyRetryAfter(response, rejected);

        var seconds = int.Parse(response.Headers.RetryAfter.ToString(), System.Globalization.CultureInfo.InvariantCulture);
        Assert.InRange(seconds, 1, 15 * 60);
    }

    [Fact]
    public void Granted_lease_adds_no_retry_after()
    {
        using var limiter = new FixedWindowRateLimiter(PlatformSecurityPipeline.LoginRateLimiterOptions(false));
        using var granted = limiter.AttemptAcquire();
        var response = new DefaultHttpContext().Response;

        PlatformSecurityPipeline.ApplyRetryAfter(response, granted);

        Assert.False(response.Headers.ContainsKey("Retry-After"));
    }

    [Theory]
    [InlineData("Development", "true", true)]
    [InlineData("Staging", "true", true)]
    [InlineData("Development", "false", false)]
    [InlineData("Production", "true", false)]
    [InlineData("Production", "false", false)]
    public void Production_never_uses_local_validation_limits(string environment, string localValidation, bool expected)
    {
        var configuration = new ConfigurationBuilder()
            .AddInMemoryCollection(new Dictionary<string, string?> { ["LocalValidation:Enabled"] = localValidation })
            .Build();

        Assert.Equal(
            expected,
            PlatformSecurityPipeline.UsesLocalValidationRateLimits(configuration, new HostEnvironmentStub(environment)));
    }

    private sealed class HostEnvironmentStub(string environmentName) : IHostEnvironment
    {
        public string EnvironmentName { get; set; } = environmentName;

        public string ApplicationName { get; set; } = "ExItS.Platform.UnitTests";

        public string ContentRootPath { get; set; } = AppContext.BaseDirectory;

        public IFileProvider ContentRootFileProvider { get; set; } = null!;
    }
}
