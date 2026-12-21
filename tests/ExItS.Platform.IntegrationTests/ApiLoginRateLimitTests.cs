using System.Diagnostics;
using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using ExItS.Platform.Infrastructure.Persistence;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Testcontainers.PostgreSql;

namespace ExItS.Platform.IntegrationTests;

/// <summary>
/// R-177: once the per-IP sign-in budget is spent, the next sign-in gets 429 with Retry-After at once
/// instead of waiting in a queue. Production keeps 20 per window; Local Validation keeps 200.
/// </summary>
public sealed class ApiLoginRateLimitTests : IAsyncLifetime
{
    private const string LoginPath = "/api/v1/platform/auth/login";

    private readonly PostgreSqlContainer _postgres = new PostgreSqlBuilder()
        .WithImage("postgres:18")
        .Build();

    public async Task InitializeAsync()
    {
        await _postgres.StartAsync();
        var connectionString = _postgres.GetConnectionString();
        if (connectionString.Contains("15533", StringComparison.Ordinal)
            || connectionString.Contains("15534", StringComparison.Ordinal))
        {
            throw new InvalidOperationException("Login rate limit tests must not target shared Local Validation databases.");
        }

        await using var context = new PlatformDbContext(
            new DbContextOptionsBuilder<PlatformDbContext>().UseNpgsql(connectionString).Options);
        await context.Database.MigrateAsync();
    }

    public async Task DisposeAsync() => await _postgres.DisposeAsync();

    [Theory]
    [InlineData(false, 20)]
    [InlineData(true, 200)]
    public async Task Exhausted_login_budget_returns_429_with_retry_after_without_queuing(
        bool localValidation,
        int permitLimit)
    {
        await using var factory = new LoginRateLimitApiFactory(_postgres.GetConnectionString(), localValidation);
        using var client = factory.CreateClient();

        for (var i = 0; i < permitLimit; i++)
        {
            using var allowed = await PostLoginAsync(client, i);
            Assert.NotEqual(HttpStatusCode.TooManyRequests, allowed.StatusCode);
        }

        var stopwatch = Stopwatch.StartNew();
        using var rejected = await PostLoginAsync(client, permitLimit);
        stopwatch.Stop();

        Assert.Equal(HttpStatusCode.TooManyRequests, rejected.StatusCode);
        Assert.True(stopwatch.Elapsed < TimeSpan.FromSeconds(5), $"Rejection took {stopwatch.Elapsed}.");
        var retryAfter = rejected.Headers.RetryAfter?.Delta;
        Assert.NotNull(retryAfter);
        Assert.InRange(retryAfter.Value, TimeSpan.FromSeconds(1), TimeSpan.FromMinutes(15));

        using var body = JsonDocument.Parse(await rejected.Content.ReadAsStringAsync());
        Assert.Equal("platform.rate_limit.exceeded", body.RootElement.GetProperty("errorCode").GetString());
        Assert.Equal(429, body.RootElement.GetProperty("status").GetInt32());
    }

    private static Task<HttpResponseMessage> PostLoginAsync(HttpClient client, int attempt) =>
        client.PostAsJsonAsync(LoginPath, new
        {
            usernameOrEmail = $"nobody-{attempt}@example.test",
            password = "Not-the-password-1!"
        });

    private sealed class LoginRateLimitApiFactory(string connectionString, bool localValidation)
        : WebApplicationFactory<Program>
    {
        protected override void ConfigureWebHost(IWebHostBuilder builder)
        {
            var enabled = localValidation ? "true" : "false";
            builder.UseSetting("ConnectionStrings:PlatformDatabase", connectionString);
            builder.UseSetting("LocalValidation:Enabled", enabled);
            builder.UseSetting("LocalValidation:RunHostedSeed", "false");
            builder.UseEnvironment("Testing");
            builder.ConfigureAppConfiguration((_, config) =>
            {
                config.AddInMemoryCollection(new Dictionary<string, string?>
                {
                    ["ConnectionStrings:PlatformDatabase"] = connectionString,
                    ["Security:EnforceHttps"] = "false",
                    ["LocalValidation:Enabled"] = enabled,
                    ["LocalValidation:RunHostedSeed"] = "false"
                });
            });
        }
    }
}
