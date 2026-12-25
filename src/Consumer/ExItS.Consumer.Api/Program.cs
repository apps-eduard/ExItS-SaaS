using ExItS.Consumer.Api;
using ExItS.Consumer.Api.Identity;
using ExItS.Consumer.Api.Security;
using ExItS.Consumer.Api.Workers;
using ExItS.Consumer.Api.Workflows;
using ExItS.Consumer.Application;
using ExItS.Consumer.Application.Identity;
using ExItS.Consumer.Infrastructure;
using ExItS.Consumer.Infrastructure.Workflows;

var builder = WebApplication.CreateBuilder(args);

if (builder.Configuration.GetValue<bool>("Consumer:MigrateOnStartup"))
{
    throw new InvalidOperationException("Consumer API must not apply migrations on startup.");
}

ConsumerReminderDeliveryWorker.ValidateConfigurationOrThrow(builder.Configuration);
ValidateConsumerProductionConfigurationOrThrow(builder);

var platformBaseUrl = builder.Configuration["PlatformAuth:BaseUrl"];
if (string.IsNullOrWhiteSpace(platformBaseUrl))
{
    throw new InvalidOperationException("PlatformAuth:BaseUrl is required. Consumer must not open ExItS_Platform.");
}

builder.AddConsumerForwardedHeaders();
builder.Services.AddHttpContextAccessor();
builder.Services.AddProblemDetails();

var hostRegistry = new ConsumerApplicationHostRegistry(builder.Configuration);
builder.Services.AddSingleton(hostRegistry);

builder.Services.AddCors(options =>
{
    options.AddPolicy("consumer-cors", policy =>
    {
        var origins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? [];
        if (origins.Length == 0)
        {
            policy.SetIsOriginAllowed(_ => false);
            return;
        }

        policy.WithOrigins(origins)
            .AllowAnyHeader()
            .WithMethods("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
            .AllowCredentials();
    });
});

builder.Services.AddConsumerPersistence(builder.Configuration);
builder.Services.AddConsumerWorkflowDelivery();
builder.Services.AddConsumerInternalWorkflowRateLimiting(builder.Configuration);
builder.Services.AddHttpClient<IConsumerEventPublisher, HttpPlatformConsumerEventPublisher>(client =>
{
    client.BaseAddress = new Uri(platformBaseUrl.TrimEnd('/') + "/");
    client.Timeout = TimeSpan.FromSeconds(Math.Max(2, builder.Configuration.GetValue("PlatformAuth:TimeoutSeconds", 10)));
}).ConfigurePrimaryHttpMessageHandler(() => new SocketsHttpHandler
{
    UseCookies = false,
    AllowAutoRedirect = false
});
builder.Services.AddScoped<ConsumerRuntimeService>();
builder.Services.AddSingleton(_ => new ConsumerBearerIntrospectionGuard(
    maxInvalidMissesPerIpPerMinute: builder.Configuration.GetValue("PlatformAuth:InvalidBearerPerIpLimitPerMinute", 150),
    maxConcurrentIntrospections: builder.Configuration.GetValue("PlatformAuth:MaxConcurrentBearerIntrospections", 64)));
builder.Services.AddHttpClient(ConsumerAntiforgeryEndpoints.HttpClientName, client =>
{
    client.BaseAddress = new Uri(platformBaseUrl.TrimEnd('/') + "/");
    client.Timeout = TimeSpan.FromSeconds(Math.Max(2, builder.Configuration.GetValue("PlatformAuth:TimeoutSeconds", 10)));
}).ConfigurePrimaryHttpMessageHandler(() => new SocketsHttpHandler
{
    UseCookies = false,
    AllowAutoRedirect = false
});
builder.Services.AddHttpClient<IPlatformIdentityClient, HttpPlatformIdentityClient>(client =>
{
    client.BaseAddress = new Uri(platformBaseUrl.TrimEnd('/') + "/");
    client.Timeout = TimeSpan.FromSeconds(Math.Max(2, builder.Configuration.GetValue("PlatformAuth:TimeoutSeconds", 10)));
}).ConfigurePrimaryHttpMessageHandler(() => new SocketsHttpHandler
{
    UseCookies = false,
    AllowAutoRedirect = false
});
builder.Services.AddHostedService<ConsumerReminderDeliveryWorker>();
builder.Services.AddHostedService<ConsumerOutboxDispatchWorker>();

var app = builder.Build();

app.UseConsumerForwardedHeaders();

app.Use(async (context, next) =>
{
    try
    {
        await next().ConfigureAwait(false);
    }
    catch (PlatformIdentityUnavailableException)
    {
        if (!context.Response.HasStarted)
        {
            await ConsumerAuthentication
                .Problem(ConsumerErrorCodes.IdentityUnavailable, "Platform identity is unavailable.", StatusCodes.Status503ServiceUnavailable)
                .ExecuteAsync(context)
                .ConfigureAwait(false);
        }
    }
});

app.UseCors("consumer-cors");
app.UseRateLimiter();
app.UseMiddleware<ConsumerApplicationCookieBoundaryMiddleware>();
app.UseMiddleware<ConsumerBrowserAntiforgeryMiddleware>();

app.MapConsumerAntiforgeryEndpoints();
app.MapConsumerEndpoints();
app.MapConsumerInternalWorkflowEndpoints();
app.Run();

static void ValidateConsumerProductionConfigurationOrThrow(WebApplicationBuilder builder)
{
    if (builder.Environment.IsDevelopment() || builder.Environment.IsEnvironment("Testing"))
    {
        return;
    }

    var allowedHosts = builder.Configuration["AllowedHosts"];
    if (string.IsNullOrWhiteSpace(allowedHosts) || allowedHosts.Trim() == "*")
    {
        throw new InvalidOperationException(
            "Production requires an explicit AllowedHosts value (wildcard '*' is not allowed).");
    }

    var internalToken = builder.Configuration["PlatformAuth:InternalServiceToken"]?.Trim()
        ?? builder.Configuration["PlatformAuth:WorkerServiceToken"]?.Trim();
    if (string.IsNullOrWhiteSpace(internalToken) || internalToken.Length < 32)
    {
        throw new InvalidOperationException(
            "Production requires PlatformAuth:InternalServiceToken (minimum 32 characters) for authenticated Platform S2S identity verification.");
    }
}

public partial class Program;
