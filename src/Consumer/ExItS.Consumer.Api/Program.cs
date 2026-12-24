using ExItS.Consumer.Api;
using ExItS.Consumer.Api.Identity;
using ExItS.Consumer.Api.Workers;
using ExItS.Consumer.Application;
using ExItS.Consumer.Application.Identity;
using ExItS.Consumer.Infrastructure;
using ExItS.Consumer.Infrastructure.Persistence;

var builder = WebApplication.CreateBuilder(args);

if (builder.Configuration.GetValue<bool>("Consumer:MigrateOnStartup"))
{
    throw new InvalidOperationException("Consumer API must not apply migrations on startup.");
}

var platformBaseUrl = builder.Configuration["PlatformAuth:BaseUrl"];
if (string.IsNullOrWhiteSpace(platformBaseUrl))
{
    throw new InvalidOperationException("PlatformAuth:BaseUrl is required. Consumer must not open ExItS_Platform.");
}

builder.Services.AddProblemDetails();
builder.Services.AddConsumerPersistence(builder.Configuration);
builder.Services.AddScoped<ConsumerRuntimeService>();
builder.Services.AddHttpClient<IPlatformIdentityClient, HttpPlatformIdentityClient>(client =>
{
    client.BaseAddress = new Uri(platformBaseUrl);
    client.Timeout = TimeSpan.FromSeconds(5);
});
builder.Services.AddHostedService<ConsumerReminderDeliveryWorker>();

var app = builder.Build();
app.MapConsumerEndpoints();
app.Run();

public partial class Program;
