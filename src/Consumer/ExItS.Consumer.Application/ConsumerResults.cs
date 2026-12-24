namespace ExItS.Consumer.Application;

public sealed class ConsumerResult
{
    public bool IsSuccess { get; }
    public string? ErrorCode { get; }
    public string? ErrorMessage { get; }
    public int StatusCode { get; }

    private ConsumerResult(bool isSuccess, string? errorCode, string? errorMessage, int statusCode)
    {
        IsSuccess = isSuccess;
        ErrorCode = errorCode;
        ErrorMessage = errorMessage;
        StatusCode = statusCode;
    }

    public static ConsumerResult Success() => new(true, null, null, 200);

    public static ConsumerResult Failure(string errorCode, string message, int statusCode) =>
        new(false, errorCode, message, statusCode);
}

public sealed class ConsumerResult<T>
{
    public bool IsSuccess { get; }
    public T? Value { get; }
    public string? ErrorCode { get; }
    public string? ErrorMessage { get; }
    public int StatusCode { get; }

    private ConsumerResult(bool isSuccess, T? value, string? errorCode, string? errorMessage, int statusCode)
    {
        IsSuccess = isSuccess;
        Value = value;
        ErrorCode = errorCode;
        ErrorMessage = errorMessage;
        StatusCode = statusCode;
    }

    public static ConsumerResult<T> Success(T value, int statusCode = 200) =>
        new(true, value, null, null, statusCode);

    public static ConsumerResult<T> Failure(string errorCode, string message, int statusCode) =>
        new(false, default, errorCode, message, statusCode);
}

public static class ConsumerErrorCodes
{
    public const string SessionInvalid = "consumer.session.invalid";
    public const string AccountScopeDenied = "consumer.account.scope_denied";
    public const string IdentityUnavailable = "consumer.identity.unavailable";
    public const string IdentityRejected = "consumer.identity.rejected";
    public const string NotFound = "consumer.not_found";
    public const string Forbidden = "consumer.forbidden";
    public const string Validation = "consumer.validation";
    public const string Conflict = "consumer.conflict";
    public const string NotesRequired = "platform.personal.utang.notes.required";
    public const string EntitlementRequired = "consumer.entitlement.required";
    public const string LifecycleRetained = "consumer.lifecycle.retained";
}
