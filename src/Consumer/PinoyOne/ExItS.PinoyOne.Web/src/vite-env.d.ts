/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/client" />

interface ImportMetaEnv {
  /** Build identity shown in diagnostics. Not a secret. */
  readonly VITE_PINOY_ONE_BUILD_SHA?: string;
  /** Pinoy Business origin (scheme + host + optional port). Defaults to http://pos.exits.localhost:2031. */
  readonly VITE_PINOY_BUSINESS_ORIGIN?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
