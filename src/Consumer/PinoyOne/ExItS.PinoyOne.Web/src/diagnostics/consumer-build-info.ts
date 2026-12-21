export const CONSUMER_APPLICATION_NAME = "Pinoy One";

export function readConsumerBuildLabel(): string {
  const configured = import.meta.env.VITE_PINOY_ONE_BUILD_SHA;
  if (typeof configured === "string" && configured.trim().length > 0) {
    return configured.trim();
  }
  return import.meta.env.MODE;
}
