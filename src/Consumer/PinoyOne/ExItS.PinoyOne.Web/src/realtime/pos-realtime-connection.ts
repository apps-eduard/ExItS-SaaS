import {
  HubConnection,
  HubConnectionBuilder,
  HubConnectionState,
  LogLevel,
} from "@microsoft/signalr";
import { getBuyerAccessToken } from "@/api/products/pos/buyer-access-token";
import { posApiUrl } from "@/api/products/pos/pos-http";
import {
  normalizePosRealtimeEnvelope,
  type PosRealtimeEventEnvelope,
} from "@/realtime/pos-realtime-event-types";

const HUB_PATH = "/hubs/pos-realtime";

type EnvelopeHandler = (envelope: PosRealtimeEventEnvelope) => void;

function orderKey(organizationId: string, orderId: string): string {
  return `${organizationId}:${orderId}`;
}

/**
 * Buyer order watch on the POS hub. Pinoy One connects only while a buyer order is open and
 * disconnects when the last watch ends, so Personal pages never depend on POS availability.
 */
class BuyerOrderRealtimeConnection {
  private connection: HubConnection | null = null;
  private startPromise: Promise<void> | null = null;
  private readonly handlers = new Set<EnvelopeHandler>();
  private readonly joinedOrders = new Set<string>();
  private readonly watchedOrders = new Map<string, number>();

  subscribe(handler: EnvelopeHandler): () => void {
    this.handlers.add(handler);
    return () => {
      this.handlers.delete(handler);
    };
  }

  async joinOrder(organizationId: string, orderId: string): Promise<void> {
    if (!organizationId || !orderId) return;
    const key = orderKey(organizationId, orderId);
    this.watchedOrders.set(key, (this.watchedOrders.get(key) ?? 0) + 1);
    await this.ensureStarted();
    if (!this.connection || this.connection.state !== HubConnectionState.Connected) return;
    if (this.joinedOrders.has(key)) return;
    try {
      await this.connection.invoke("JoinOrder", organizationId, orderId);
      this.joinedOrders.add(key);
    } catch {
      /* auth or network: authoritative REST still applies */
    }
  }

  async leaveOrder(organizationId: string, orderId: string): Promise<void> {
    if (!organizationId || !orderId) return;
    const key = orderKey(organizationId, orderId);
    const remaining = (this.watchedOrders.get(key) ?? 1) - 1;
    if (remaining > 0) {
      this.watchedOrders.set(key, remaining);
      return;
    }
    this.watchedOrders.delete(key);
    this.joinedOrders.delete(key);
    if (this.connection?.state === HubConnectionState.Connected) {
      try {
        await this.connection.invoke("LeaveOrder", organizationId, orderId);
      } catch {
        /* ignore */
      }
    }
    if (this.watchedOrders.size === 0) {
      await this.stop();
    }
  }

  private async ensureStarted(): Promise<void> {
    if (import.meta.env.MODE === "test") return;
    if (this.connection?.state === HubConnectionState.Connected) return;
    if (this.startPromise) return this.startPromise;

    this.connection ??= new HubConnectionBuilder()
      .withUrl(posApiUrl(HUB_PATH), {
        accessTokenFactory: () => getBuyerAccessToken() ?? "",
      })
      .withAutomaticReconnect([0, 2000, 5000, 10000, 30000])
      .configureLogging(LogLevel.Warning)
      .build();

    this.connection.off("PosRealtimeEvent");
    this.connection.on("PosRealtimeEvent", (raw: unknown) => {
      const envelope = normalizePosRealtimeEnvelope(raw);
      if (!envelope) return;
      for (const handler of this.handlers) {
        try {
          handler(envelope);
        } catch {
          /* isolate handler failures */
        }
      }
    });

    this.connection.onreconnected(() => {
      const orders = [...this.joinedOrders];
      this.joinedOrders.clear();
      for (const key of orders) {
        const [orgId, ordId] = key.split(":");
        if (orgId && ordId && this.connection) {
          void this.connection
            .invoke("JoinOrder", orgId, ordId)
            .then(() => this.joinedOrders.add(key))
            .catch(() => undefined);
        }
      }
    });

    this.startPromise = this.connection
      .start()
      .catch(() => undefined)
      .finally(() => {
        this.startPromise = null;
      });
    return this.startPromise;
  }

  private async stop(): Promise<void> {
    const conn = this.connection;
    this.connection = null;
    this.joinedOrders.clear();
    if (!conn) return;
    try {
      await conn.stop();
    } catch {
      /* ignore */
    }
  }
}

export const posRealtimeConnection = new BuyerOrderRealtimeConnection();
