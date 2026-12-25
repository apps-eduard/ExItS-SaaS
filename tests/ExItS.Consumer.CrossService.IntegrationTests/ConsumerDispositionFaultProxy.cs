using System.Net;

namespace ExItS.Consumer.CrossService.IntegrationTests;

internal sealed class ConsumerDispositionFaultProxy : IAsyncDisposable
{
    private readonly HttpListener _listener;
    private readonly HttpClient _upstream;
    private readonly CancellationTokenSource _cts = new();
    private readonly Task _loop;

    private ConsumerDispositionFaultProxy(string prefix, HttpListener listener, string consumerUrl)
    {
        Prefix = prefix;
        _listener = listener;
        _upstream = new HttpClient(new HttpClientHandler { UseCookies = false, AllowAutoRedirect = false })
        {
            BaseAddress = new Uri(consumerUrl),
            Timeout = TimeSpan.FromSeconds(20)
        };
        _loop = Task.Run(ListenAsync);
    }

    public string Prefix { get; }

    public bool FailDisposition { get; set; }

    public static Task<ConsumerDispositionFaultProxy> StartAsync(string consumerUrl)
    {
        var prefix = $"http://127.0.0.1:{LoopbackPort.Allocate()}/";
        var listener = new HttpListener();
        listener.Prefixes.Add(prefix);
        listener.Start();
        return Task.FromResult(new ConsumerDispositionFaultProxy(prefix, listener, consumerUrl));
    }

    public async ValueTask DisposeAsync()
    {
        _cts.Cancel();
        try
        {
            _listener.Stop();
            _listener.Close();
        }
        catch
        {
        }

        try
        {
            await _loop.ConfigureAwait(false);
        }
        catch
        {
        }

        _upstream.Dispose();
        _cts.Dispose();
    }

    private async Task ListenAsync()
    {
        while (!_cts.IsCancellationRequested)
        {
            HttpListenerContext context;
            try
            {
                context = await _listener.GetContextAsync().ConfigureAwait(false);
            }
            catch (Exception) when (_cts.IsCancellationRequested || !_listener.IsListening)
            {
                break;
            }

            _ = Task.Run(() => ForwardAsync(context));
        }
    }

    private async Task ForwardAsync(HttpListenerContext context)
    {
        try
        {
            var path = context.Request.Url?.PathAndQuery ?? "/";
            if (FailDisposition && path.Contains("/utang-source/apply-disposition", StringComparison.OrdinalIgnoreCase))
            {
                context.Response.StatusCode = (int)HttpStatusCode.Conflict;
                context.Response.Close();
                return;
            }

            using var request = new HttpRequestMessage(new HttpMethod(context.Request.HttpMethod), path);
            foreach (var key in context.Request.Headers.AllKeys)
            {
                if (key is null || key.Equals("Host", StringComparison.OrdinalIgnoreCase))
                {
                    continue;
                }

                request.Headers.TryAddWithoutValidation(key, context.Request.Headers[key]);
            }

            if (context.Request.HasEntityBody)
            {
                using var buffer = new MemoryStream();
                await context.Request.InputStream.CopyToAsync(buffer).ConfigureAwait(false);
                request.Content = new ByteArrayContent(buffer.ToArray());
                if (!string.IsNullOrWhiteSpace(context.Request.ContentType))
                {
                    request.Content.Headers.TryAddWithoutValidation("Content-Type", context.Request.ContentType);
                }
            }

            using var response = await _upstream.SendAsync(request).ConfigureAwait(false);
            context.Response.StatusCode = (int)response.StatusCode;
            var payload = await response.Content.ReadAsByteArrayAsync().ConfigureAwait(false);
            context.Response.ContentLength64 = payload.Length;
            await context.Response.OutputStream.WriteAsync(payload).ConfigureAwait(false);
            context.Response.Close();
        }
        catch
        {
            try
            {
                context.Response.StatusCode = 502;
                context.Response.Close();
            }
            catch
            {
            }
        }
    }

}
