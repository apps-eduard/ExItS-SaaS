using ExItS.Platform.Domain.Identity;

namespace ExItS.Platform.Application.Identity;

/// <summary>
/// Browser applications that hold independent Platform sessions (A2-D10 / Stage B3).
/// Isolated sessions carry their application inside the opaque token (<c>{application}.{random}</c>);
/// the persisted token hash covers that prefix, so a session can never be re-labelled to another
/// application. Unprefixed tokens belong to the <see cref="Legacy"/> combined-client compatibility boundary.
/// </summary>
public static class PlatformApplicationCodes
{
    public const string Consumer = "consumer";
    public const string Business = "business";
    public const string Admin = "admin";
    public const string Legacy = "legacy";

    private const char TokenSeparator = '.';

    public static IReadOnlyList<string> Isolated { get; } = [Consumer, Business, Admin];

    public static bool IsIsolated(string? application) =>
        application is Consumer or Business or Admin;

    public static string FormatSessionToken(string? application, string opaqueToken)
    {
        ArgumentException.ThrowIfNullOrEmpty(opaqueToken);
        return IsIsolated(application)
            ? string.Concat(application, TokenSeparator.ToString(), opaqueToken)
            : opaqueToken;
    }

    /// <summary>Application bound into a session token; unprefixed or unknown prefixes are <see cref="Legacy"/>.</summary>
    public static string FromSessionToken(string? token)
    {
        if (string.IsNullOrWhiteSpace(token))
        {
            return Legacy;
        }

        var separator = token.IndexOf(TokenSeparator);
        if (separator <= 0)
        {
            return Legacy;
        }

        var prefix = token[..separator];
        return IsIsolated(prefix) ? prefix : Legacy;
    }

    /// <summary>
    /// Whether a session bound to <paramref name="tokenApplication"/> may be used on a request served for
    /// <paramref name="requestApplication"/>. Isolated application hosts accept only their own sessions.
    /// Compatibility hosts accept any session; its authority stays limited to its bound application.
    /// </summary>
    public static bool IsSessionAcceptedOn(string requestApplication, string tokenApplication) =>
        !IsIsolated(requestApplication)
        || string.Equals(requestApplication, tokenApplication, StringComparison.Ordinal);

    /// <summary>Only the Platform Admin application (or the legacy combined boundary) exercises Platform staff roles.</summary>
    public static bool AllowsPlatformStaffAuthority(string? application) =>
        application is null or Legacy or Admin;

    /// <summary>Organization context and POS product grants belong to the Business application.</summary>
    public static bool AllowsOrganizationContext(string? application) =>
        application is null or Legacy or Business;

    /// <summary>Account profile classes an application may switch its own session into.</summary>
    public static bool AllowsAccountClass(string? application, AccountClass accountClass) => application switch
    {
        Consumer => accountClass is AccountClass.Personal,
        Business => accountClass is AccountClass.Organization or AccountClass.Personal,
        Admin => accountClass is AccountClass.Platform,
        _ => true
    };

    /// <summary>Isolated application that receives a web handoff into <paramref name="webHandoffApp"/>.</summary>
    public static string ForWebHandoffTarget(string webHandoffApp) => webHandoffApp switch
    {
        WebHandoffApps.Organization => Business,
        WebHandoffApps.Personal => Consumer,
        _ => Admin
    };
}

/// <summary>Chooses the existing account profile a new session may hold in an isolated application.</summary>
public static class PlatformApplicationProfileSelector
{
    /// <summary>
    /// Returns <paramref name="defaultProfile"/> when the application allows it; otherwise an existing active profile
    /// the application allows (never creates one). Null means the identity cannot sign in to that application.
    /// </summary>
    public static async Task<AccountProfile?> SelectAsync(
        string? application,
        AccountProfile defaultProfile,
        IAccountProfileRepository? profiles,
        CancellationToken cancellationToken)
    {
        if (PlatformApplicationCodes.AllowsAccountClass(application, defaultProfile.AccountClass)
            && !(application == PlatformApplicationCodes.Business && defaultProfile.AccountClass is AccountClass.Personal))
        {
            return defaultProfile;
        }

        if (profiles is null)
        {
            return PlatformApplicationCodes.AllowsAccountClass(application, defaultProfile.AccountClass) ? defaultProfile : null;
        }

        var active = (await profiles.ListByUserAsync(defaultProfile.UserIdentityId, cancellationToken).ConfigureAwait(false))
            .Where(p => p.IsActive && PlatformApplicationCodes.AllowsAccountClass(application, p.AccountClass))
            .ToList();
        return active.FirstOrDefault(p => p.AccountClass is AccountClass.Organization)
            ?? active.FirstOrDefault()
            ?? (PlatformApplicationCodes.AllowsAccountClass(application, defaultProfile.AccountClass) ? defaultProfile : null);
    }
}

/// <summary>Applications for the current request, resolved server-side.</summary>
public interface IPlatformRequestApplication
{
    /// <summary>Application serving the request host (configured host registry).</summary>
    string Current { get; }

    /// <summary>Application bound to the authenticated session token; <see cref="Current"/> when unauthenticated.</summary>
    string Session { get; }
}
