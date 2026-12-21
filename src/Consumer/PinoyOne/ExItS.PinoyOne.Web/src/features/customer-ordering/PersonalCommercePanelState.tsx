import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { BuyerOrderFilter } from "@/features/customer-ordering/buyer-order-filters";
import type { StoreListFilter } from "@/features/customer-ordering/LinkedMerchantsListSection";

export type RequestsListFilter = "pending" | "history";

type StoresPanelState = {
  search: string;
  searchOpen: boolean;
  filter: StoreListFilter;
};

type OrdersPanelState = {
  search: string;
  searchOpen: boolean;
  filter: BuyerOrderFilter;
};

type RequestsPanelState = {
  search: string;
  searchOpen: boolean;
  filter: RequestsListFilter;
};

type PersonalCommercePanelStateValue = {
  stores: StoresPanelState;
  setStores: (patch: Partial<StoresPanelState>) => void;
  orders: OrdersPanelState;
  setOrders: (patch: Partial<OrdersPanelState>) => void;
  requests: RequestsPanelState;
  setRequests: (patch: Partial<RequestsPanelState>) => void;
};

const PersonalCommercePanelStateContext =
  createContext<PersonalCommercePanelStateValue | null>(null);

const DEFAULT_STORES: StoresPanelState = {
  search: "",
  searchOpen: false,
  filter: "all",
};

const DEFAULT_ORDERS: OrdersPanelState = {
  search: "",
  searchOpen: false,
  filter: "all",
};

const DEFAULT_REQUESTS: RequestsPanelState = {
  search: "",
  searchOpen: false,
  filter: "pending",
};

/** Keeps per-tab search/filter alive while Navigation Tabs swap Outlet content. */
export function PersonalCommercePanelStateProvider({ children }: { children: ReactNode }) {
  const [stores, setStoresState] = useState<StoresPanelState>(DEFAULT_STORES);
  const [orders, setOrdersState] = useState<OrdersPanelState>(DEFAULT_ORDERS);
  const [requests, setRequestsState] = useState<RequestsPanelState>(DEFAULT_REQUESTS);

  const setStores = useCallback((patch: Partial<StoresPanelState>) => {
    setStoresState((prev) => {
      if (
        (patch.search === undefined || patch.search === prev.search) &&
        (patch.searchOpen === undefined || patch.searchOpen === prev.searchOpen) &&
        (patch.filter === undefined || patch.filter === prev.filter)
      ) {
        return prev;
      }
      return { ...prev, ...patch };
    });
  }, []);
  const setOrders = useCallback((patch: Partial<OrdersPanelState>) => {
    setOrdersState((prev) => {
      if (
        (patch.search === undefined || patch.search === prev.search) &&
        (patch.searchOpen === undefined || patch.searchOpen === prev.searchOpen) &&
        (patch.filter === undefined || patch.filter === prev.filter)
      ) {
        return prev;
      }
      return { ...prev, ...patch };
    });
  }, []);
  const setRequests = useCallback((patch: Partial<RequestsPanelState>) => {
    setRequestsState((prev) => {
      if (
        (patch.search === undefined || patch.search === prev.search) &&
        (patch.searchOpen === undefined || patch.searchOpen === prev.searchOpen) &&
        (patch.filter === undefined || patch.filter === prev.filter)
      ) {
        return prev;
      }
      return { ...prev, ...patch };
    });
  }, []);

  const value = useMemo(
    () => ({
      stores,
      setStores,
      orders,
      setOrders,
      requests,
      setRequests,
    }),
    [orders, requests, setOrders, setRequests, setStores, stores],
  );

  return (
    <PersonalCommercePanelStateContext.Provider value={value}>
      {children}
    </PersonalCommercePanelStateContext.Provider>
  );
}

export function usePersonalCommercePanelState(): PersonalCommercePanelStateValue {
  const ctx = useContext(PersonalCommercePanelStateContext);
  if (!ctx) {
    throw new Error("usePersonalCommercePanelState requires PersonalCommerceLayout");
  }
  return ctx;
}
