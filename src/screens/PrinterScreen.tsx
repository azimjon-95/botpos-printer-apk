// src/screens/PrinterScreen.tsx
import React, { useState, useEffect, useRef } from "react";
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, ActivityIndicator, Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { C, R } from "../components/theme";
import { Card, SectionLabel, Btn, Pill } from "../components/ui";
import { scanDevices, connectDevice, isConnected, printSale } from "../services/printer";
import { useSettings, useApp } from "../store";
import type { BtDevice } from "../types";

export default function PrinterScreen() {
  const router                     = useRouter();
  const { settings, savePrinter }  = useSettings();
  const { btConnected, setBtConnected, addLog } = useApp();

  const [scanning,   setScanning]   = useState(false);
  const [devices,    setDevices]    = useState<BtDevice[]>([]);
  const [connecting, setConnecting] = useState<string | null>(null);
  const stopScan                    = useRef<(() => void) | null>(null);

  useEffect(() => {
    // Mavjud printer bor va ulangan bo'lsa tekshir
    if (settings?.printerMac) {
      isConnected().then(setBtConnected);
    }
    return () => stopScan.current?.();
  }, []);

  function startScan() {
    setScanning(true);
    setDevices([]);
    const seen = new Set<string>();
    stopScan.current = scanDevices(
      (d) => {
        if (!seen.has(d.id)) {
          seen.add(d.id);
          setDevices((prev) => [...prev, d]);
        }
      },
      () => setScanning(false),
    );
  }

  async function connect(d: BtDevice) {
    setConnecting(d.id);
    try {
      await connectDevice(d.id);
      await savePrinter(d.id, d.name);
      setBtConnected(true);
      addLog(`✅ ${d.name} ulandi`, "success");
    } catch (e: any) {
      Alert.alert("Xato", e.message);
      addLog(`❌ ${d.name} ulanmadi: ${e.message}`, "error");
    } finally {
      setConnecting(null);
      setScanning(false);
    }
  }

  async function testPrint() {
    try {
      await printSale({
        shopName:"TEST", orderNo:"#TEST",
        seller:"Tester", vaqt: new Date().toLocaleString("uz-UZ"),
        items:[{ name:"Test mahsulot", qty:1, price:10000, total:10000 }],
        total:10000, paidTotal:10000, debtTotal:0, createdAt:"",
      });
      addLog("✅ Test cheki bosildi", "success");
    } catch(e: any) {
      Alert.alert("Printer xatosi", e.message);
    }
  }

  return (
    <View style={s.page}>
      <Text style={s.title}>🖨 Printer ulash</Text>
      <Text style={s.sub}>Bluetooth printeringizni yoqing</Text>

      {/* Ulangan printer */}
      {settings?.printerName ? (
        <Card accent={btConnected ? C.green : undefined}>
          <SectionLabel>Saqlangan printer</SectionLabel>
          <Text style={[s.pname, { color: btConnected ? C.green : C.t2 }]}>
            🖨 {settings.printerName}
          </Text>
          <Text style={s.pmac}>{settings.printerMac}</Text>
          <Pill label={btConnected ? "✓ Ulangan" : "Ulanmagan"} color={btConnected ? C.green : C.t3} />

          {btConnected && (
            <Btn label="🧾 Test cheki bosildi" onPress={testPrint} color={C.green} full />
          )}
          {btConnected && (
            <Btn label="Davom etish →" onPress={() => router.replace("/(tabs)")} color={C.gold} full />
          )}
        </Card>
      ) : null}

      {/* Skanerlash */}
      <Btn
        label={scanning ? "Skanlanmoqda..." : "📡 Bluetooth skanerlash"}
        onPress={startScan}
        loading={scanning}
        color={C.blue}
        full
      />

      {/* Qurilmalar ro'yxati */}
      <FlatList
        data={devices}
        keyExtractor={(d) => d.id}
        style={s.list}
        ListEmptyComponent={
          !scanning ? (
            <Text style={s.empty}>Qurilmalar topilmadi{"\n"}Skanerlash tugmasini bosing</Text>
          ) : null
        }
        renderItem={({ item: d }) => (
          <TouchableOpacity
            style={s.device}
            onPress={() => connect(d)}
            activeOpacity={0.8}
          >
            <View>
              <Text style={s.dname}>🖨 {d.name}</Text>
              <Text style={s.dmac}>{d.id}</Text>
            </View>
            {connecting === d.id
              ? <ActivityIndicator color={C.blue} />
              : <Text style={s.dlink}>Ulash →</Text>}
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const s = StyleSheet.create({
  page:  { flex:1, backgroundColor:C.bg, padding:16 },
  title: { fontSize:22, fontWeight:"900", color:C.text, marginBottom:4, letterSpacing:-0.5 },
  sub:   { fontSize:13, color:C.t2, marginBottom:16 },
  pname: { fontSize:16, fontWeight:"700", marginBottom:3 },
  pmac:  { fontSize:11, color:C.t3, marginBottom:8, fontFamily:"monospace" as any },
  list:  { marginTop:8 },
  empty: { textAlign:"center", color:C.t3, fontSize:13, marginTop:32, lineHeight:22 },
  device:{ backgroundColor:C.s1, borderRadius:R.card, padding:14, marginBottom:8,
           flexDirection:"row", justifyContent:"space-between", alignItems:"center",
           borderWidth:1, borderColor:C.b },
  dname: { fontSize:14, fontWeight:"600", color:C.text, marginBottom:2 },
  dmac:  { fontSize:10, color:C.t3 },
  dlink: { color:C.blue, fontWeight:"700", fontSize:13 },
});
