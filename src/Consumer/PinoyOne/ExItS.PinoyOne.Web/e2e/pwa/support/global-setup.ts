import path from "node:path";
import { fileURLToPath } from "node:url";
import { startPwaStack } from "./pwa-stack";

export const PWA_E2E_PORT = Number(process.env.PINOY_ONE_PWA_E2E_PORT ?? 4135);

/** Starts the loopback stack once for the run, so a failed test never restarts the server. */
export default async function globalSetup() {
  const distDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../dist");
  const stack = await startPwaStack({ distDir, port: PWA_E2E_PORT });
  return async () => {
    await stack.close();
  };
}
