import { useTheme } from "@/context/theme-context";
import React, { useEffect, useRef } from "react";
import { Animated, StyleSheet, View, ViewStyle } from "react-native";

// ─── Bloque skeleton con shimmer ─────────────────────────────────────────────

interface SkeletonProps {
  width: number | `${number}%` | "auto";
  height: number;
  radius?: number;
  style?: ViewStyle;
}

export function Skeleton({ width, height, radius = 8, style }: SkeletonProps) {
  const theme = useTheme();
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(anim, {
          toValue: 1,
          duration: 900,
          useNativeDriver: true,
        }),
        Animated.timing(anim, {
          toValue: 0,
          duration: 900,
          useNativeDriver: true,
        }),
      ]),
    ).start();
  }, []);

  const opacity = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.4, 1],
  });

  return (
    <Animated.View
      style={[
        {
          width: width as number | `${number}%` | "auto",
          height,
          borderRadius: radius,
          backgroundColor: theme.backgroundElement,
          opacity,
        },
        style,
      ]}
    />
  );
}

// ─── Skeleton de la pantalla principal ───────────────────────────────────────

export function WalletScreenSkeleton() {
  const theme = useTheme();
  return (
    <View style={[sk.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={sk.header}>
        <Skeleton width={80} height={14} radius={7} />
        <Skeleton width={110} height={28} radius={14} />
      </View>

      {/* Balance */}
      <View style={sk.balanceSection}>
        <Skeleton width={200} height={52} radius={10} />
        <Skeleton
          width={130}
          height={24}
          radius={12}
          style={{ marginTop: 8 }}
        />
      </View>

      {/* Acciones */}
      <View style={sk.actions}>
        {[0, 1, 2].map((i) => (
          <View key={i} style={sk.actionItem}>
            <Skeleton width={52} height={52} radius={26} />
            <Skeleton
              width={44}
              height={12}
              radius={6}
              style={{ marginTop: 6 }}
            />
          </View>
        ))}
      </View>

      {/* Sección tokens */}
      <Skeleton
        width={90}
        height={14}
        radius={7}
        style={{ marginBottom: 10 }}
      />
      <View style={[sk.card, { backgroundColor: theme.backgroundElement }]}>
        {[0, 1, 2].map((i) => (
          <View
            key={i}
            style={[
              sk.tokenRow,
              i < 2 && {
                borderBottomWidth: StyleSheet.hairlineWidth,
                borderBottomColor: theme.border,
              },
            ]}
          >
            <Skeleton width={38} height={38} radius={12} />
            <View style={{ flex: 1, gap: 6 }}>
              <Skeleton width={60} height={13} radius={6} />
              <Skeleton width={90} height={11} radius={5} />
            </View>
            <View style={{ alignItems: "flex-end", gap: 6 }}>
              <Skeleton width={70} height={13} radius={6} />
              <Skeleton width={45} height={11} radius={5} />
            </View>
          </View>
        ))}
      </View>

      {/* Sección actividad */}
      <Skeleton
        width={130}
        height={14}
        radius={7}
        style={{ marginBottom: 10 }}
      />
      <View style={[sk.card, { backgroundColor: theme.backgroundElement }]}>
        {[0, 1].map((i) => (
          <View
            key={i}
            style={[
              sk.tokenRow,
              i < 1 && {
                borderBottomWidth: StyleSheet.hairlineWidth,
                borderBottomColor: theme.border,
              },
            ]}
          >
            <Skeleton width={36} height={36} radius={18} />
            <View style={{ flex: 1, gap: 6 }}>
              <Skeleton width={70} height={13} radius={6} />
              <Skeleton width={100} height={11} radius={5} />
            </View>
            <Skeleton width={80} height={13} radius={6} />
          </View>
        ))}
      </View>
    </View>
  );
}

// ─── Skeleton de historial ────────────────────────────────────────────────────

export function HistoryScreenSkeleton() {
  const theme = useTheme();
  return (
    <View style={[sk.container, { backgroundColor: theme.background }]}>
      <View style={[sk.card, { backgroundColor: theme.backgroundElement }]}>
        {[0, 1, 2, 3, 4].map((i) => (
          <View
            key={i}
            style={[
              sk.tokenRow,
              i < 4 && {
                borderBottomWidth: StyleSheet.hairlineWidth,
                borderBottomColor: theme.border,
              },
            ]}
          >
            <Skeleton width={40} height={40} radius={20} />
            <View style={{ flex: 1, gap: 6 }}>
              <Skeleton width={80} height={13} radius={6} />
              <Skeleton width={120} height={11} radius={5} />
              <Skeleton width={60} height={18} radius={9} />
            </View>
            <View style={{ alignItems: "flex-end", gap: 6 }}>
              <Skeleton width={75} height={13} radius={6} />
              <Skeleton width={50} height={11} radius={5} />
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

const sk = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 24, paddingTop: 16 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  balanceSection: { alignItems: "center", marginBottom: 32, gap: 4 },
  actions: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 32,
    marginBottom: 32,
  },
  actionItem: { alignItems: "center" },
  card: { borderRadius: 16, overflow: "hidden", marginBottom: 24 },
  tokenRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    gap: 12,
  },
});
