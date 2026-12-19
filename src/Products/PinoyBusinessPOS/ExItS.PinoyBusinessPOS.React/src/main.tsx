import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "@/app/App";
import { readPosBuildLabel } from "@/diagnostics/pos-build-info";
import { recoverDevelopmentOriginFromStaleServiceWorker } from "@/pwa/dev-service-worker-guard";
import { startPersonalInstallCapture } from "@/pwa/personal-install-prompt";
import "@/styles/globals.css";
/* personal-commerce.css loads via styles/personal/index.css (Stage 1 ownership) */

async function bootstrap() {
  startPersonalInstallCapture();
  const recovery = await recoverDevelopmentOriginFromStaleServiceWorker();
  if (recovery.willReload) {
    return;
  }

  const rootElement = document.getElementById("root");
  if (!rootElement) {
    throw new Error("Root element #root was not found.");
  }

  // Non-secret build label for runtime/bundle verification (e2e + support).
  // Window global is DEV-only; dataset remains available in all modes.
  const buildSha = readPosBuildLabel();
  rootElement.dataset.exitsPosBuildSha = buildSha;
  document.documentElement.dataset.exitsPosBuildSha = buildSha;
  if (import.meta.env.DEV) {
    (window as Window & { __EXITS_POS_BUILD_SHA__?: string }).__EXITS_POS_BUILD_SHA__ = buildSha;
    console.info(`[ExItS POS] build ${buildSha}`);
  }

  createRoot(rootElement).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

void bootstrap();
