// src/services/printer.ts — ESC/POS Bluetooth (react-native-ble-plx)
import { BleManager, Device, State } from "react-native-ble-plx";
import { Buffer } from "buffer";
import type { Sale } from "../types";

const manager = new BleManager();
let device: Device | null = null;

// ESC/POS serial UUID (standard)
const SERVICE_UUID  = "000018f0-0000-1000-8000-00805f9b34fb";
const CHAR_UUID     = "00002af1-0000-1000-8000-00805f9b34fb";

// ── BT state ──────────────────────────────────────────────────────────────────
export function onBTStateChange(cb: (on: boolean) => void) {
  return manager.onStateChange((state) => {
    cb(state === State.PoweredOn);
  }, true);
}

// ── Scan paired devices ───────────────────────────────────────────────────────
export function scanDevices(
  onFound: (d: { id: string; name: string }) => void,
  onStop:  () => void,
): () => void {
  manager.startDeviceScan(null, null, (err, d) => {
    if (err || !d) return;
    if (!d.name) return;
    onFound({ id: d.id, name: d.name });
  });
  const timer = setTimeout(() => {
    manager.stopDeviceScan();
    onStop();
  }, 8000);
  return () => { clearTimeout(timer); manager.stopDeviceScan(); };
}

// ── Connect ───────────────────────────────────────────────────────────────────
export async function connectDevice(id: string): Promise<string> {
  const d = await manager.connectToDevice(id);
  await d.discoverAllServicesAndCharacteristics();
  device = d;
  return d.name ?? id;
}

// ── Is connected ──────────────────────────────────────────────────────────────
export async function isConnected(): Promise<boolean> {
  if (!device) return false;
  try { return await device.isConnected(); }
  catch { return false; }
}

// ── Write ESC/POS bytes ───────────────────────────────────────────────────────
async function write(bytes: Uint8Array) {
  if (!device) throw new Error("Printer ulanmagan");
  const b64 = Buffer.from(bytes).toString("base64");
  await device.writeCharacteristicWithoutResponseForService(
    SERVICE_UUID, CHAR_UUID, b64,
  );
}

// ── ESC/POS helpers ───────────────────────────────────────────────────────────
function enc(text: string): Uint8Array {
  // CP866 uchun oddiy ASCII, O'zbek lotin uchun yetarli
  const bytes = [];
  for (const ch of text) {
    const c = ch.charCodeAt(0);
    bytes.push(c < 256 ? c : 63); // ? for non-ASCII
  }
  return new Uint8Array(bytes);
}

const ESC = 0x1b;
const GS  = 0x1d;

const CMD = {
  init:       new Uint8Array([ESC, 0x40]),
  bold_on:    new Uint8Array([ESC, 0x45, 1]),
  bold_off:   new Uint8Array([ESC, 0x45, 0]),
  center:     new Uint8Array([ESC, 0x61, 1]),
  left:       new Uint8Array([ESC, 0x61, 0]),
  dbl_height: new Uint8Array([ESC, 0x21, 0x10]),
  dbl_both:   new Uint8Array([ESC, 0x21, 0x30]),
  normal:     new Uint8Array([ESC, 0x21, 0x00]),
  cut:        new Uint8Array([GS,  0x56, 0x42, 0x00]),
  lf:         new Uint8Array([0x0a]),
};

function line(text = "", nl = true): Uint8Array {
  const t = enc(text + (nl ? "\n" : ""));
  return t;
}

function padRow(left: string, right: string, w = 32): string {
  const space = Math.max(1, w - left.length - right.length);
  return left + " ".repeat(space) + right;
}

function money(n: number): string {
  return n.toLocaleString("uz-UZ") + " so'm";
}

// ── Main print ─────────────────────────────────────────────────────────────────
export async function printSale(sale: Sale): Promise<void> {
  const chunks: Uint8Array[] = [];
  const push = (...args: Uint8Array[]) => chunks.push(...args);

  push(CMD.init);
  push(CMD.center, CMD.bold_on, CMD.dbl_height);
  push(line(sale.shopName.toUpperCase()));
  push(CMD.normal, CMD.bold_off);
  push(line("Elektron chek"));
  push(line("--------------------------------"));

  // Meta
  push(CMD.left);
  push(line(`CHEK : ${sale.orderNo}`));
  push(line(`SANA : ${sale.vaqt}`));
  push(line(`KIM  : ${sale.seller}`));
  if (sale.phone) push(line(`TEL  : ${sale.phone}`));
  push(line("--------------------------------"));

  // Items header
  push(line(padRow("MAHSULOT", "SUMMA")));
  push(line("- - - - - - - - - - - - - - - -"));

  // Items
  for (const it of sale.items) {
    const nm  = it.name.length > 20 ? it.name.slice(0, 20) + ".." : it.name;
    const sum = it.qty * it.price;
    push(line(nm));
    push(line(padRow(`  ${it.qty}x${money(it.price)}`, money(sum))));
  }

  push(line("================================"));

  // Total
  push(CMD.center, CMD.bold_on, CMD.dbl_both);
  push(line(money(sale.total)));
  push(CMD.normal, CMD.bold_off);
  push(CMD.lf);

  // Payment
  push(CMD.center);
  if (sale.debtTotal === 0) {
    push(CMD.bold_on, line("** TO'LIQ TO'LANDI **"), CMD.bold_off);
  } else if (sale.paidTotal === 0) {
    push(CMD.bold_on, line("** NASIYA **"), CMD.bold_off);
  } else {
    push(line(`To'landi: ${money(sale.paidTotal)}`));
    push(line(`Qarz    : ${money(sale.debtTotal)}`));
  }

  push(line("--------------------------------"));
  push(line("Xaridingiz uchun rahmat!"));
  push(line("BOT.POS · botpos.uz"));
  push(CMD.lf, CMD.lf, CMD.lf);
  push(CMD.cut);

  // Send all at once (merge chunks)
  const total = chunks.reduce((s, c) => s + c.length, 0);
  const buf   = new Uint8Array(total);
  let   off   = 0;
  for (const c of chunks) { buf.set(c, off); off += c.length; }

  // Send in 512-byte packets (BLE MTU limit)
  const MTU = 512;
  for (let i = 0; i < buf.length; i += MTU) {
    await write(buf.slice(i, i + MTU));
  }
}
