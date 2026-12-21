export const PWA_APP_NAME = "Pinoy One";
export const PWA_SHORT_NAME = "Pinoy One";
export const PWA_START_URL = "/personal/home";
export const PWA_DISPLAY = "standalone" as const;
/** Matches official ExItS mark teal (favicon / app icons). */
export const PWA_THEME_COLOR = "#0F766E";
export const PWA_BACKGROUND_COLOR = "#f4f5f7";
export const PWA_DESCRIPTION =
  "Pinoy One. Personal home, People, Utang, To-do, shopping, My QR, Invitations, and My Businesses.";
export const PWA_SCOPE = "/";
export const PWA_ID = "/?app=pinoy-one";
/** Workbox cache id; keeps Pinoy One caches apart from Business caches on shared machines. */
export const PWA_CACHE_PREFIX = "pinoy-one";

export const PWA_ICON_FILES = [
  "icon-192.png",
  "icon-512.png",
  "icon-192-maskable.png",
  "icon-512-maskable.png",
] as const;

/** Same-origin API prefixes kept NetworkOnly in the service worker. */
export const PWA_API_PATH_PATTERN = /\/api\//;
export const PWA_PLATFORM_API_PATH_PATTERN = /\/platform-api\//;

/**
 * On-demand chunks: non-English catalogs, export/print libraries (xlsx, jsPDF and its canvg /
 * html2canvas / DOMPurify helpers) and the QR decoder. They load only when used, so they stay
 * out of the install precache and are cached on first use instead.
 */
export const PWA_ON_DEMAND_ASSET_GLOBS = [
  "assets/fil-PH-*.js",
  "assets/ceb-PH-*.js",
  "assets/hil-PH-*.js",
  "assets/ilo-PH-*.js",
  "assets/xlsx-*.js",
  "assets/jspdf*.js",
  "assets/html2canvas*.js",
  "assets/index.es-*.js",
  "assets/purify.es-*.js",
  "assets/jsQR-*.js",
];

export const PWA_ON_DEMAND_ASSET_PATTERN =
  /\/assets\/(?:(?:fil|ceb|hil|ilo)-PH|xlsx|jspdf[^/]*|html2canvas[^/]*|index\.es|purify\.es|jsQR)-[^/]+\.js$/;

/** Generic auth/session path protection. */
export const PWA_AUTH_PATH_PATTERN = /\/(auth|session)\//i;

export function createPwaManifest() {
  return {
    id: PWA_ID,
    name: PWA_APP_NAME,
    short_name: PWA_SHORT_NAME,
    description: PWA_DESCRIPTION,
    start_url: PWA_START_URL,
    scope: PWA_SCOPE,
    display: PWA_DISPLAY,
    background_color: PWA_BACKGROUND_COLOR,
    theme_color: PWA_THEME_COLOR,
    lang: "en",
    icons: pwaIcons(),
  };
}

function pwaIcons() {
  return [
    { src: "icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" as const },
    { src: "icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" as const },
    {
      src: "icon-192-maskable.png",
      sizes: "192x192",
      type: "image/png",
      purpose: "maskable" as const,
    },
    {
      src: "icon-512-maskable.png",
      sizes: "512x512",
      type: "image/png",
      purpose: "maskable" as const,
    },
  ];
}
