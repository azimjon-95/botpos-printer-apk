// src/components/ui.tsx — Reusable UI
import React from "react";
import {
  View, Text, TouchableOpacity, ActivityIndicator,
  StyleSheet, ViewStyle, TextStyle,
} from "react-native";
import { C, R } from "./theme";

// ── Card ──────────────────────────────────────────────────────────────────────
interface CardProps {
  children: React.ReactNode;
  style?:   ViewStyle;
  accent?:  string;
}
export function Card({ children, style, accent }: CardProps) {
  return (
    <View style={[styles.card, accent ? { borderColor: accent + "40" } : {}, style]}>
      {children}
    </View>
  );
}

// ── SectionLabel ──────────────────────────────────────────────────────────────
export function SectionLabel({ children }: { children: string }) {
  return <Text style={styles.label}>{children}</Text>;
}

// ── Button ────────────────────────────────────────────────────────────────────
interface BtnProps {
  label:     string;
  onPress:   () => void;
  color?:    string;
  outline?:  boolean;
  loading?:  boolean;
  disabled?: boolean;
  full?:     boolean;
  sm?:       boolean;
}
export function Btn({
  label, onPress, color = C.gold,
  outline, loading, disabled, full, sm,
}: BtnProps) {
  const isDisabled = disabled || loading;
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.8}
      style={[
        styles.btn,
        sm    && styles.btnSm,
        full  && { width: "100%" as any },
        outline
          ? { backgroundColor: color + "15", borderWidth: 1, borderColor: color + "60" }
          : { backgroundColor: isDisabled ? C.s3 : color },
        isDisabled && { opacity: 0.55 },
      ]}
    >
      {loading ? (
        <ActivityIndicator color={outline ? color : color === C.gold ? "#000" : "#fff"} size="small" />
      ) : (
        <Text style={[
          styles.btnText,
          sm && { fontSize: 12 },
          outline
            ? { color }
            : { color: color === C.gold ? "#000" : "#fff" },
        ]}>
          {label}
        </Text>
      )}
    </TouchableOpacity>
  );
}

// ── StatusDot ────────────────────────────────────────────────────────────────
export function StatusDot({ on }: { on: boolean }) {
  return (
    <View style={[styles.dot, { backgroundColor: on ? C.green : C.red }]} />
  );
}

// ── Toggle ───────────────────────────────────────────────────────────────────
export function Toggle({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <TouchableOpacity
      onPress={() => onChange(!on)}
      activeOpacity={0.9}
      style={[styles.toggle, { backgroundColor: on ? C.green : C.s3 }]}
    >
      <View style={[styles.thumb, on ? styles.thumbOn : styles.thumbOff]} />
    </TouchableOpacity>
  );
}

// ── Pill ─────────────────────────────────────────────────────────────────────
export function Pill({ label, color }: { label: string; color: string }) {
  return (
    <View style={[styles.pill, { backgroundColor: color + "18", borderColor: color + "30" }]}>
      <Text style={[styles.pillText, { color }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: C.s1,
    borderRadius: R.card,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: C.b,
  },
  label: {
    fontSize: 10,
    fontWeight: "700",
    color: C.t3,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 10,
  },
  btn: {
    borderRadius: R.md,
    paddingVertical: 13,
    paddingHorizontal: 20,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  btnSm: {
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: R.sm,
  },
  btnText: {
    fontSize: 14,
    fontWeight: "700",
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  toggle: {
    width: 44,
    height: 26,
    borderRadius: 99,
    position: "relative",
    justifyContent: "center",
  },
  thumb: {
    position: "absolute",
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#fff",
  },
  thumbOn:  { right: 3 },
  thumbOff: { left:  3 },
  pill: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 99,
    borderWidth: 1,
    alignSelf: "flex-start",
  },
  pillText: { fontSize: 11, fontWeight: "600" },
});
