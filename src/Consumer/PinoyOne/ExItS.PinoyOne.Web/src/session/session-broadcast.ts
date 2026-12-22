/**
 * Tells other Pinoy One tabs that the account in this browser changed (sign-in or sign-out), so
 * they re-check the session instead of showing the previous account until their next request
 * fails. The message carries no account data. The channel name is Pinoy One-owned; Business tabs
 * never receive it.
 */
export const CONSUMER_SESSION_CHANNEL = "pinoy-one.session.v1";

export type ConsumerSessionSignal = "signed-in" | "signed-out";

type Listener = (signal: ConsumerSessionSignal) => void;

/** Every channel object in a document hears the others, including this tab's own messages. */
const TAB_ID = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;

function openChannel(): BroadcastChannel | null {
  if (typeof BroadcastChannel === "undefined") {
    return null;
  }
  try {
    return new BroadcastChannel(CONSUMER_SESSION_CHANNEL);
  } catch {
    return null;
  }
}

export function announceConsumerSessionChange(signal: ConsumerSessionSignal): void {
  const channel = openChannel();
  if (!channel) {
    return;
  }
  try {
    channel.postMessage({ type: signal, from: TAB_ID });
  } catch {
    // Another tab simply re-checks on its next request.
  } finally {
    channel.close();
  }
}

export function listenForConsumerSessionChanges(listener: Listener): () => void {
  const channel = openChannel();
  if (!channel) {
    return () => undefined;
  }
  channel.onmessage = (event: MessageEvent<unknown>) => {
    const data = event.data as { type?: unknown; from?: unknown } | null;
    if (data?.from === TAB_ID) {
      return;
    }
    const type = data?.type;
    if (type === "signed-in" || type === "signed-out") {
      listener(type);
    }
  };
  return () => channel.close();
}
