// src/screens/SettingsScreen.tsx
import React, { useState } from "react";
import { View, Text, TextInput, StyleSheet, Alert, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { C, R } from "../components/theme";
import { Card, SectionLabel, Btn } from "../components/ui";
import { useSettings } from "../store";

export default function SettingsScreen() {
  const router = useRouter();
  const { settings, saveShop, clearAll } = useSettings();

  const [url,  setUrl]  = useState(settings?.serverUrl ?? "");
  const [sid,  setSid]  = useState(settings?.shopId    ?? "");

  async function save() {
    await saveShop(sid.trim(), settings?.shopName ?? "", url.trim());
    Alert.alert("✅ Saqlandi");
  }

  function logout() {
    Alert.alert(
      "Hisobdan chiqish",
      "Barcha sozlamalar o'chiriladi?",
      [
        { text: "Bekor", style: "cancel" },
        {
          text: "Ha, chiqish",
          style: "destructive",
          onPress: async () => {
            await clearAll();
            router.replace("/");
          },
        },
      ],
    );
  }

  return (
    <ScrollView style={s.page} contentContainerStyle={s.content}>
      <Text style={s.title}>⚙️ Sozlamalar</Text>

      <Card>
        <SectionLabel>Do'kon</SectionLabel>
        <Text style={s.shopName}>{settings?.shopName ?? "—"}</Text>
        <Text style={s.shopId}>{settings?.shopId ?? "—"}</Text>
      </Card>

      <Card>
        <SectionLabel>Server URL</SectionLabel>
        <TextInput
          style={s.input}
          value={url}
          onChangeText={setUrl}
          placeholder="http://192.168.1.100:6060"
          placeholderTextColor={C.t3}
          autoCapitalize="none"
          keyboardType="url"
        />
        <TextInput
          style={s.input}
          value={sid}
          onChangeText={setSid}
          placeholder="Shop ID"
          placeholderTextColor={C.t3}
          autoCapitalize="none"
        />
        <Btn label="💾 Saqlash" onPress={save} color={C.gold} full />
      </Card>

      <Btn label="🖨 Printer o'zgartirish" onPress={() => router.push("/printer")} color={C.blue} outline full />
      <Btn label="Hisobdan chiqish" onPress={logout} color={C.red} outline full />
    </ScrollView>
  );
}

const s = StyleSheet.create({
  page:     { flex:1, backgroundColor:C.bg },
  content:  { padding:16, paddingBottom:32 },
  title:    { fontSize:22, fontWeight:"900", color:C.text, marginBottom:14, letterSpacing:-0.5 },
  shopName: { fontSize:16, fontWeight:"700", color:C.text, marginBottom:3 },
  shopId:   { fontSize:11, color:C.t3, fontFamily:"monospace" as any },
  input:    { backgroundColor:C.s2, borderRadius:R.md, padding:12, color:C.text, fontSize:14, marginBottom:8, borderWidth:1, borderColor:C.b },
});
