// src/screens/PinScreen.tsx
import React, { useState } from "react";
import {
  View, Text, TouchableOpacity, TextInput,
  StyleSheet, ScrollView, Alert, ActivityIndicator,
} from "react-native";
import { C, R } from "../components/theme";
import { useSettings } from "../store";

const DIGITS = ["1","2","3","4","5","6","7","8","9","⌫","0","✓"] as const;

export default function PinScreen() {
  const { settings, saveShop } = useSettings();
  const [pin,      setPin]     = useState("");
  const [url,      setUrl]     = useState(settings?.serverUrl ?? "http://");
  const [loading,  setLoading] = useState(false);
  const [showUrl,  setShowUrl] = useState(false);
  const [err,      setErr]     = useState("");

  async function submit() {
    if (pin.length < 4) { setErr("Kamida 4 ta belgi"); return; }
    setLoading(true); setErr("");
    try {
      const serverUrl = showUrl && url.length > 10 ? url.trim() : (settings?.serverUrl ?? "http://localhost:6060");
      const res = await fetch(`${serverUrl}/api/webapp/printer/auth`, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ pincode: pin }),
      });
      const json = await res.json();
      if (!json.ok) { setErr(json.error ?? "Pincode noto'g'ri"); return; }
      await saveShop(json.data.shopId, json.data.shopName, serverUrl);
    } catch {
      setErr("Server bilan ulanib bo'lmadi");
      setShowUrl(true);
    } finally {
      setLoading(false);
    }
  }

  function press(d: string) {
    if (loading) return;
    if (d === "⌫") { setPin((p) => p.slice(0, -1)); setErr(""); return; }
    if (d === "✓") { submit(); return; }
    if (pin.length < 8) { setPin((p) => p + d); setErr(""); }
  }

  return (
    <ScrollView
      contentContainerStyle={s.wrap}
      keyboardShouldPersistTaps="handled"
    >
      {/* Logo */}
      <View style={s.logo}><Text style={s.logoTxt}>B</Text></View>
      <Text style={s.title}>BOT·POS Printer</Text>
      <Text style={s.sub}>Botdagi pincodeni kiriting{"\n"}(bir marta kiritiladi)</Text>

      {/* Dots */}
      <View style={s.dots}>
        {[0,1,2,3].map((i) => (
          <View key={i} style={[s.dot, i < pin.length && s.dotFilled]} />
        ))}
      </View>

      {err ? <Text style={s.err}>{err}</Text> : <View style={s.errGap}/>}

      {/* Keypad */}
      <View style={s.grid}>
        {DIGITS.map((d) => {
          const isOk  = d === "✓" && pin.length >= 4 && !loading;
          const isEnter = d === "✓";
          return (
            <TouchableOpacity
              key={d}
              onPress={() => press(d)}
              activeOpacity={0.7}
              style={[
                s.key,
                isEnter && { backgroundColor: isOk ? C.gold : C.s2 },
              ]}
            >
              {loading && isEnter
                ? <ActivityIndicator color="#000" size="small"/>
                : <Text style={[s.keyTxt, isEnter && { color: isOk ? "#000" : C.t3 }]}>{d}</Text>}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Server URL */}
      <TouchableOpacity onPress={() => setShowUrl((v) => !v)} style={s.urlToggle}>
        <Text style={s.urlToggleTxt}>
          {showUrl ? "▲ Yashirish" : "⚙️ Server URL (ixtiyoriy)"}
        </Text>
      </TouchableOpacity>

      {showUrl && (
        <TextInput
          style={s.urlInput}
          value={url}
          onChangeText={setUrl}
          placeholder="http://192.168.1.100:6060"
          placeholderTextColor={C.t3}
          autoCapitalize="none"
          keyboardType="url"
          returnKeyType="done"
        />
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  wrap:        { flexGrow:1, alignItems:"center", paddingHorizontal:24, paddingTop:60, paddingBottom:40, backgroundColor:C.bg },
  logo:        { width:68, height:68, borderRadius:20, backgroundColor:C.gold, justifyContent:"center", alignItems:"center", marginBottom:16, shadowColor:C.gold, shadowRadius:20, shadowOpacity:0.3, elevation:6 },
  logoTxt:     { fontSize:28, fontWeight:"900", color:"#000" },
  title:       { fontSize:22, fontWeight:"900", color:C.text, marginBottom:6, letterSpacing:-0.5 },
  sub:         { fontSize:13, color:C.t2, textAlign:"center", lineHeight:20, marginBottom:32 },
  dots:        { flexDirection:"row", gap:14, marginBottom:8 },
  dot:         { width:16, height:16, borderRadius:8, borderWidth:2, borderColor:C.b2, backgroundColor:"transparent" },
  dotFilled:   { backgroundColor:C.gold, borderColor:C.gold },
  err:         { color:C.red, fontSize:12, marginBottom:16, textAlign:"center" },
  errGap:      { height:24 },
  grid:        { display:"flex", flexDirection:"row", flexWrap:"wrap", width:"100%", gap:10, marginBottom:20 },
  key:         { width:"30%", aspectRatio:1.6, borderRadius:R.md, backgroundColor:C.s1, justifyContent:"center", alignItems:"center" },
  keyTxt:      { fontSize:22, fontWeight:"700", color:C.text },
  urlToggle:   { marginBottom:8 },
  urlToggleTxt:{ fontSize:12, color:C.t3, textAlign:"center" },
  urlInput:    { width:"100%", backgroundColor:C.s1, borderRadius:R.md, padding:12, color:C.text, fontSize:14, borderWidth:1, borderColor:C.b },
});
