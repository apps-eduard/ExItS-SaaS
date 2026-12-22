import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "@/app/App";
import { readConsumerBuildLabel } from "@/diagnostics/consumer-build-info";
import { recoverDevelopmentOriginFromStaleServiceWorker } from "@/pwa/dev-service-worker-guard";
import { startPersonalInstallCapture } from "@/pwa/personal-install-prompt";
import { migrateLegacyConsumerStorage } from "@/storage/consumer-storage";
import "@/styles/consumer.css";

async function bootstrap() {
  migrateLegacyConsumerStorage();
  startPersonalInstallCapture();
  const recovery = await recoverDevelopmentOriginFromStaleServiceWorker();
  if (recovery.willReload) {
    return;
  }

  const rootElement = document.getElementById("root");
  if (!rootElement) {
    throw new Error("Root element #root was not found.");
  }

  const buildSha = readConsumerBuildLabel();
  rootElement.dataset.pinoyOneBuildSha = buildSha;
  document.documentElement.dataset.pinoyOneBuildSha = buildSha;
  document.documentElement.dataset.exitsApplication = "consumer";
  if (import.meta.env.DEV) {
    console.info(`[Pinoy One] build ${buildSha}`);
  }

  createRoot(rootElement).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

void bootstrap();
