// src/types/index.ts

export interface SaleItem {
  name:  string;
  qty:   number;
  price: number;
  total: number;
}

export interface Sale {
  orderNo:   string;
  shopName:  string;
  seller:    string;
  items:     SaleItem[];
  total:     number;
  paidTotal: number;
  debtTotal: number;
  phone?:    string;
  vaqt:      string;
  createdAt: string;
}

export interface LogEntry {
  id:   string;
  msg:  string;
  type: "info" | "success" | "warn" | "error";
  time: string;
}

export interface Settings {
  shopId:      string;
  shopName:    string;
  serverUrl:   string;
  printerMac:  string;
  printerName: string;
  autoPrint:   boolean;
  pinSaved:    boolean;
}

export interface BtDevice {
  id:   string;
  name: string;
}
