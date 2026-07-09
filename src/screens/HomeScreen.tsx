// src/screens/HomeScreen.tsx
import React, { useEffect, useRef, useCallback } from "react";
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, AppState, Alert,
} from "react-native";
import * as Haptics from "expo-haptics";
import { C, R } from "../components/theme";
import { Card, SectionLabel, Btn, Toggle, StatusDot, Pill } from "../components/ui";
import { connectSocket, disconnectSocket } from "../services/socket";
import { printSale, isConnected } from "../services/printer";
import { useSettings, useApp } from "../store";
import type { Sale } from "../types";

export default function HomeScreen() {
  const { settings, setAutoPrint }   = useSettings();
  const {
    connected, btConnected,
    setConnected, setBtConnected,
    lastSale, setLastSale,
    queue, addToQueue, removeFromQueue,
    addLog,
  } = useApp();

  const disconnectRef = useRef<(() => void) | null>(null);

  // ── Chop etish ──────────────────────────────────────────────────────────────
  const doPrint = useCallback(async (sale: Sale) => {
    const btOk = await isConnected();
    if (!btOk) {
      setBtConnected(false);
      addLog("❌ Printer ulanmagan — navbatga qo'shildi", "warn");
      addToQueue(sale);
      return;
    }
    try {
      await printSale(sale);
      addLog(`✅ Chop etildi: ${sale.orderNo}`, "success");
      removeFromQueue(sale.orderNo);
    } catch (e: any) {
      addLog(`❌ Printer xato: ${e.message}`, "error");
      addToQueue(sale);
    }
  }, []);

  // ── Socket ulash ────────────────────────────────────────────────────────────
  const connectWS = useCallback(() => {
    if (!settings?.shopId || !settings?.serverUrl) return;
    disconnectRef.current = connectSocket(
      settings.serverUrl,
      settings.shopId,
      () => { setConnected(true);  addLog("✅ Server ulandi", "success"); },
      () => { setConnected(false); addLog("⚠️ Server uzildi", "warn"); },
      async (sale) => {
        addLog(`🧾 ${sale.orderNo} — ${sale.total.toLocaleString()} so'm`);
        setLastSale(sale);
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        if (settings.autoPrint) await doPrint(sale);
        else addToQueue(sale);
      },
    );
  }, [settings]);

  useEffect(() => {
    connectWS();
    return () => { disconnectRef.current?.(); disconnectSocket(); };
  }, [settings?.serverUrl, settings?.shopId]);

  // AppState — background da ham ishlaydi
  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active" && !connected) connectWS();
    });
    return () => sub.remove();
  }, [connected]);

  // BT holati tekshir
  useEffect(() => {
    isConnected().then(setBtConnected);
    const t = setInterval(() => isConnected().then(setBtConnected), 15_000);
    return () => clearInterval(t);
  }, []);

  return (
    <ScrollView style={s.page} contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>

      {/* Shop name */}
      <View style={s.shopRow}>
        <View style={s.logoBox}><Text style={s.logoTxt}>B</Text></View>
        <View>
          <Text style={s.shopName}>{settings?.shopName ?? "—"}</Text>
          <Text style={s.shopSub}>BOT·POS Printer</Text>
        </View>
      </View>

      {/* Status row */}
      <View style={s.statusRow}>
        <View style={s.statusItem}>
          <StatusDot on={connected}   /><Text style={s.statusTxt}>{connected   ? "Server" : "Offline"}</Text>
        </View>
        <View style={s.statusItem}>
          <StatusDot on={btConnected} /><Text style={s.statusTxt}>{btConnected ? settings?.printerName ?? "Printer" : "Printer yo'q"}</Text>
        </View>
      </View>

      {/* Auto print toggle */}
      <Card>
        <View style={s.toggleRow}>
          <View>
            <Text style={s.toggleLabel}>Avtomatik chop etish</Text>
            <Text style={{ color:C.t2, fontSize:11, marginTop:2 }}>
              {settings?.autoPrint ? "Sotuv kelganda darhol chiqadi" : "Qo'lda bosish kerak"}
            </Text>
          </View>
          <Toggle
            on={settings?.autoPrint ?? true}
            onChange={(v) => setAutoPrint(v)}
          />
        </View>
      </Card>

      {/* Last sale */}
      {lastSale ? (
        <Card>
          <SectionLabel>Oxirgi sotuv</SectionLabel>
          <Text style={s.saleNo}>{lastSale.orderNo}</Text>
          <Text style={s.saleTotal}>{lastSale.total.toLocaleString()} so'm</Text>
          <Text style={{ color:C.t2, fontSize:12, marginBottom:10 }}>
            👤 {lastSale.seller} · {lastSale.vaqt}
          </Text>

          {lastSale.items.map((it, i) => (
            <View key={i} style={s.itemRow}>
              <Text style={s.itemName}>{it.name} × {it.qty}</Text>
              <Text style={s.itemPrice}>{(it.qty * it.price).toLocaleString()}</Text>
            </View>
          ))}

          <View style={s.payRow}>
            {lastSale.debtTotal === 0
              ? <Pill label="✓ To'liq to'landi" color={C.green} />
              : lastSale.paidTotal === 0
                ? <Pill label="Nasiya" color={C.gold} />
                : <Pill label={`Qarz: ${lastSale.debtTotal.toLocaleString()} so'm`} color={C.red} />}
          </View>

          {!settings?.autoPrint && (
            <Btn label="🖨 Chop etish" onPress={() => doPrint(lastSale)} color={C.gold} full />
          )}
        </Card>
      ) : (
        <Card>
          <View style={s.empty}>
            <Text style={s.emptyEmoji}>🧾</Text>
            <Text style={s.emptyTxt}>Sotuv kiritilishi bilanoq{"\n"}chek avtomatik chiqadi</Text>
          </View>
        </Card>
      )}

      {/* Queue */}
      {queue.length > 0 && (
        <Card>
          <SectionLabel>Kutayotgan ({queue.length})</SectionLabel>
          {queue.slice(0, 5).map((s_) => (
            <View key={s_.orderNo} style={s.qRow}>
              <Text style={s.qNo}>{s_.orderNo}</Text>
              <Text style={[s.qAmt, { color:C.gold }]}>{s_.total.toLocaleString()} so'm</Text>
              <TouchableOpacity
                style={s.qBtn}
                onPress={() => doPrint(s_)}
              >
                <Text>🖨</Text>
              </TouchableOpacity>
            </View>
          ))}
        </Card>
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  page:       { flex:1, backgroundColor:C.bg },
  content:    { padding:16, paddingBottom:32 },
  shopRow:    { flexDirection:"row", alignItems:"center", gap:10, marginBottom:14 },
  logoBox:    { width:36, height:36, borderRadius:10, backgroundColor:C.gold, justifyContent:"center", alignItems:"center" },
  logoTxt:    { fontSize:16, fontWeight:"900", color:"#000" },
  shopName:   { fontSize:16, fontWeight:"800", color:C.text },
  shopSub:    { fontSize:11, color:C.gold, marginTop:1 },
  statusRow:  { flexDirection:"row", gap:16, marginBottom:10 },
  statusItem: { flexDirection:"row", alignItems:"center", gap:6 },
  statusTxt:  { fontSize:12, color:C.t2 },
  toggleRow:  { flexDirection:"row", justifyContent:"space-between", alignItems:"center" },
  toggleLabel:{ fontSize:14, fontWeight:"700", color:C.text },
  saleNo:     { fontSize:26, fontWeight:"900", color:C.gold, letterSpacing:1, marginBottom:2 },
  saleTotal:  { fontSize:20, fontWeight:"800", color:C.text, marginBottom:4 },
  itemRow:    { flexDirection:"row", justifyContent:"space-between", paddingVertical:3, borderBottomWidth:1, borderColor:C.b },
  itemName:   { fontSize:12, color:C.t2, flex:1 },
  itemPrice:  { fontSize:12, color:C.text, fontWeight:"600" },
  payRow:     { marginTop:10, marginBottom:8 },
  empty:      { alignItems:"center", paddingVertical:28 },
  emptyEmoji: { fontSize:40, marginBottom:10 },
  emptyTxt:   { color:C.t2, textAlign:"center", fontSize:13, lineHeight:22 },
  qRow:       { flexDirection:"row", alignItems:"center", paddingVertical:8, borderBottomWidth:1, borderColor:C.b },
  qNo:        { flex:1, fontWeight:"700", color:C.text },
  qAmt:       { marginRight:10, fontWeight:"700" },
  qBtn:       { backgroundColor:C.gold, padding:7, borderRadius:8 },
});
