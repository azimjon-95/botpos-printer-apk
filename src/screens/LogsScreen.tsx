// src/screens/LogsScreen.tsx
import React from "react";
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from "react-native";
import { C, R } from "../components/theme";
import { useApp } from "../store";
import type { LogEntry } from "../types";

const COLOR: Record<LogEntry["type"], string> = {
  success: C.green,
  info:    C.blue,
  warn:    C.gold,
  error:   C.red,
};

export default function LogsScreen() {
  const { logs, clearLogs } = useApp();

  return (
    <View style={s.page}>
      <View style={s.header}>
        <Text style={s.title}>📋 Tarix</Text>
        {logs.length > 0 && (
          <TouchableOpacity onPress={clearLogs}>
            <Text style={s.clear}>Tozalash</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={logs}
        keyExtractor={(l) => l.id}
        contentContainerStyle={{ padding:12 }}
        ListEmptyComponent={
          <View style={s.empty}>
            <Text style={{ fontSize:36 }}>📭</Text>
            <Text style={s.emptyTxt}>Hozircha tarix yo'q</Text>
          </View>
        }
        renderItem={({ item: l }) => (
          <View style={[s.row, { borderLeftColor: COLOR[l.type] }]}>
            <Text style={s.time}>{l.time}</Text>
            <Text style={[s.msg, { color: COLOR[l.type] }]}>{l.msg}</Text>
          </View>
        )}
      />
    </View>
  );
}

const s = StyleSheet.create({
  page:     { flex:1, backgroundColor:C.bg },
  header:   { flexDirection:"row", justifyContent:"space-between", alignItems:"center", padding:16, paddingBottom:8 },
  title:    { fontSize:20, fontWeight:"900", color:C.text },
  clear:    { fontSize:12, color:C.red },
  row:      { backgroundColor:C.s1, borderRadius:R.sm, padding:10, marginBottom:6, borderLeftWidth:3 },
  time:     { fontSize:10, color:C.t3, marginBottom:3 },
  msg:      { fontSize:12, lineHeight:18 },
  empty:    { alignItems:"center", paddingTop:60, gap:12 },
  emptyTxt: { color:C.t2, fontSize:13 },
});
