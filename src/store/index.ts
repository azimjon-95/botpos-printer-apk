// src/store/index.ts — Zustand global state
import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { Settings, LogEntry, Sale } from "../types";

const KEYS = {
  SHOP_ID:      "bp2_shop_id",
  SHOP_NAME:    "bp2_shop_name",
  SERVER_URL:   "bp2_server_url",
  PRINTER_MAC:  "bp2_printer_mac",
  PRINTER_NAME: "bp2_printer_name",
  AUTO_PRINT:   "bp2_auto_print",
  PIN_SAVED:    "bp2_pin_saved",
} as const;

// ── Settings store ─────────────────────────────────────────────────────────────
interface SettingsStore {
  settings:  Settings | null;
  isLoading: boolean;

  loadSettings: () => Promise<void>;
  saveShop:     (shopId: string, shopName: string, serverUrl: string) => Promise<void>;
  savePrinter:  (mac: string, name: string) => Promise<void>;
  setAutoPrint: (v: boolean) => Promise<void>;
  clearAll:     () => Promise<void>;
}

export const useSettings = create<SettingsStore>((set, get) => ({
  settings:  null,
  isLoading: true,

  loadSettings: async () => {
    try {
      const pairs = await AsyncStorage.multiGet(Object.values(KEYS));
      const m: Record<string, string> = {};
      pairs.forEach(([k, v]) => { if (v) m[k] = v; });
      set({
        settings: {
          shopId:      m[KEYS.SHOP_ID]      ?? "",
          shopName:    m[KEYS.SHOP_NAME]    ?? "",
          serverUrl:   m[KEYS.SERVER_URL]   ?? "http://localhost:6060",
          printerMac:  m[KEYS.PRINTER_MAC]  ?? "",
          printerName: m[KEYS.PRINTER_NAME] ?? "",
          autoPrint:   m[KEYS.AUTO_PRINT]   !== "false",
          pinSaved:    !!m[KEYS.PIN_SAVED],
        },
        isLoading: false,
      });
    } catch {
      set({ isLoading: false });
    }
  },

  saveShop: async (shopId, shopName, serverUrl) => {
    await AsyncStorage.multiSet([
      [KEYS.SHOP_ID,    shopId],
      [KEYS.SHOP_NAME,  shopName],
      [KEYS.SERVER_URL, serverUrl],
      [KEYS.PIN_SAVED,  "1"],
    ]);
    const prev = get().settings;
    set({ settings: { ...prev!, shopId, shopName, serverUrl, pinSaved: true } });
  },

  savePrinter: async (mac, name) => {
    await AsyncStorage.multiSet([
      [KEYS.PRINTER_MAC,  mac],
      [KEYS.PRINTER_NAME, name],
    ]);
    const prev = get().settings;
    set({ settings: { ...prev!, printerMac: mac, printerName: name } });
  },

  setAutoPrint: async (v) => {
    await AsyncStorage.setItem(KEYS.AUTO_PRINT, String(v));
    const prev = get().settings;
    set({ settings: { ...prev!, autoPrint: v } });
  },

  clearAll: async () => {
    await AsyncStorage.multiRemove(Object.values(KEYS));
    set({
      settings: {
        shopId:"", shopName:"", serverUrl:"http://localhost:6060",
        printerMac:"", printerName:"", autoPrint:true, pinSaved:false,
      }
    });
  },
}));

// ── App store ─────────────────────────────────────────────────────────────────
interface AppStore {
  connected:  boolean;  // socket
  btConnected:boolean;  // bluetooth
  lastSale:   Sale | null;
  queue:      Sale[];
  logs:       LogEntry[];

  setConnected:   (v: boolean) => void;
  setBtConnected: (v: boolean) => void;
  setLastSale:    (s: Sale)    => void;
  addToQueue:     (s: Sale)    => void;
  removeFromQueue:(orderNo: string) => void;
  addLog:         (msg: string, type?: LogEntry["type"]) => void;
  clearLogs:      () => void;
}

export const useApp = create<AppStore>((set) => ({
  connected:   false,
  btConnected: false,
  lastSale:    null,
  queue:       [],
  logs:        [],

  setConnected:    (v) => set({ connected: v }),
  setBtConnected:  (v) => set({ btConnected: v }),
  setLastSale:     (s) => set({ lastSale: s }),

  addToQueue: (s) =>
    set((st) => ({ queue: [s, ...st.queue].slice(0, 20) })),

  removeFromQueue: (orderNo) =>
    set((st) => ({ queue: st.queue.filter((x) => x.orderNo !== orderNo) })),

  addLog: (msg, type = "info") =>
    set((st) => ({
      logs: [
        {
          id:   `${Date.now()}-${Math.random()}`,
          msg,
          type,
          time: new Date().toLocaleTimeString("uz-UZ"),
        },
        ...st.logs,
      ].slice(0, 80),
    })),

  clearLogs: () => set({ logs: [] }),
}));
