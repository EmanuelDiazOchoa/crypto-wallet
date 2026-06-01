import { ethers } from "ethers";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { BottomTabInset, Spacing } from "@/constants/theme";
import { useAppTheme } from "@/context/theme-context";
import { useAppSelector } from "@/store/hooks";
import { formatChange, formatUSD } from "@/utils/format";
import { Ionicons } from "@expo/vector-icons";

type PricePoint = { time: number; price: number };
type Range = "1D" | "7D" | "30D";

const RANGE_CONFIG: Record<Range, { days: string; label: string }> = {
  "1D": { days: "1", label: "1 día" },
  "7D": { days: "7", label: "7 días" },
  "30D": { days: "30", label: "30 días" },
};

const COINGECKO_IDS: Record<string, string> = {
  ETH: "ethereum",
  USDC: "usd-coin",
  LINK: "chainlink",
};

async function fetchPriceHistory(
  symbol: string,
  days: string,
): Promise<PricePoint[]> {
  const id = COINGECKO_IDS[symbol];
  if (!id) return [];
  const url = `https://api.coingecko.com/api/v3/coins/${id}/market_chart?vs_currency=usd&days=${days}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("CoinGecko error");
  const data = await res.json();
  return (data.prices as [number, number][]).map(([time, price]) => ({
    time,
    price,
  }));
}

function PriceChart({
  points,
  color,
  height = 100,
}: {
  points: PricePoint[];
  color: string;
  height?: number;
}) {
  if (points.length < 2) return null;
  const width = 320;
  const prices = points.map((p) => p.price);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const range = max - min || 1;

  const toX = (i: number) => (i / (points.length - 1)) * width;
  const toY = (p: number) => height - ((p - min) / range) * (height - 10) - 5;

  return (
    <View style={{ height, overflow: "hidden" }}>
      {points.map((pt, i) => {
        if (i === 0) return null;
        const prev = points[i - 1];
        const x1 = (toX(i - 1) / width) * 100;
        const x2 = (toX(i) / width) * 100;
        const y1 = toY(prev.price);
        const y2 = toY(pt.price);
        const barH = Math.abs(y2 - y1) || 1;
        const topY = Math.min(y1, y2);
        return (
          <View
            key={i}
            style={{
              position: "absolute",
              left: `${x1}%` as any,
              width: `${x2 - x1 + 0.3}%` as any,
              top: topY,
              height: barH,
              backgroundColor: color,
              opacity: 0.6 + (i / points.length) * 0.4,
            }}
          />
        );
      })}
      <View
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 2,
          backgroundColor: color,
          opacity: 0.3,
        }}
      />
    </View>
  );
}

export default function TokenDetailScreen() {
  const { symbol } = useLocalSearchParams<{ symbol: string }>();
  const insets = useSafeAreaInsets();
  const { theme } = useAppTheme();
  const tokens = useAppSelector((s) => s.wallet.tokens);
  const token = tokens.find((t) => t.symbol === symbol);

  const range: Range = "7D";
  const [history, setHistory] = useState<PricePoint[]>([]);
  const [loadingChart, setLoadingChart] = useState(false);
  const [chartError, setChartError] = useState(false);

  useEffect(() => {
    if (!symbol) return;
    setLoadingChart(true);
    setChartError(false);
    fetchPriceHistory(symbol, RANGE_CONFIG[range].days)
      .then(setHistory)
      .catch(() => setChartError(true))
      .finally(() => setLoadingChart(false));
  }, [symbol, range]);

  if (!token) {
    return (
      <ThemedView
        style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
      >
        <ThemedText>Token no encontrado</ThemedText>
        <Pressable
          onPress={() => router.back()}
          style={{
            marginTop: Spacing.three,
            flexDirection: "row",
            alignItems: "center",
          }}
        >
          <Ionicons name="chevron-back" size={20} color={theme.accent} />
          <ThemedText style={{ color: theme.accent, marginLeft: 8 }}>
            Volver
          </ThemedText>
        </Pressable>
      </ThemedView>
    );
  }

  const up = token.change24h >= 0;
  const humanBalance = parseFloat(
    ethers.formatUnits(token.balance, token.decimals),
  );
  const chartColor = up ? theme.success : theme.danger;

  // Calcular variación del rango seleccionado
  const rangeChange =
    history.length >= 2
      ? ((history[history.length - 1].price - history[0].price) /
          history[0].price) *
        100
      : null;

  return (
    <ThemedView style={{ flex: 1 }}>
      <ScrollView
        contentContainerStyle={[
          styles.container,
          {
            paddingTop: insets.top + Spacing.three,
            paddingBottom: insets.bottom + BottomTabInset + Spacing.four,
          },
        ]}
      >
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="chevron-back" size={24} color={theme.text} />
          </Pressable>
          <ThemedText type="subtitle" style={styles.title}>
            {token.symbol}
          </ThemedText>
          <View style={{ width: 40 }} />
        </View>

        <View style={styles.priceSection}>
          <ThemedText type="title" style={styles.price}>
            {formatUSD(token.priceUSD)}
          </ThemedText>
          <View
            style={[
              styles.changeBadge,
              { backgroundColor: up ? theme.successBg : theme.dangerBg },
            ]}
          >
            <ThemedText
              style={{
                color: up ? theme.success : theme.danger,
                fontSize: 14,
                fontWeight: "600",
              }}
            >
              {formatChange(token.change24h)} hoy
            </ThemedText>
          </View>
        </View>

        <ThemedView type="backgroundElement" style={styles.chartCard}>
          {/* Acciones */}
          <View style={styles.actions}>
            <Pressable
              style={[styles.actionBtn, { backgroundColor: theme.accent }]}
              onPress={() => router.push("/send")}
            >
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Ionicons name="arrow-up" size={16} color="#fff" />
                <ThemedText style={[styles.actionBtnText, { marginLeft: 8 }]}>
                  Enviar
                </ThemedText>
              </View>
            </Pressable>
            <Pressable
              style={[
                styles.actionBtn,
                {
                  backgroundColor: theme.backgroundElement,
                  borderWidth: 1,
                  borderColor: theme.border,
                },
              ]}
              onPress={() => router.push("/receive")}
            >
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Ionicons name="arrow-down" size={16} color={theme.text} />
                <ThemedText
                  style={[
                    styles.actionBtnText,
                    { color: theme.text, marginLeft: 8 },
                  ]}
                >
                  Recibir
                </ThemedText>
              </View>
            </Pressable>
          </View>

          <View style={{ marginBottom: 12 }}>
            {rangeChange !== null && (
              <ThemedText
                type="small"
                style={{
                  color: rangeChange >= 0 ? theme.success : theme.danger,
                  fontWeight: "600",
                }}
              >
                {rangeChange >= 0 ? "+" : ""}
                {rangeChange.toFixed(2)}%
              </ThemedText>
            )}
          </View>

          {loadingChart ? (
            <View style={styles.chartLoading}>
              <ActivityIndicator color={chartColor} />
              <ThemedText type="small" themeColor="textSecondary">
                Cargando precios...
              </ThemedText>
            </View>
          ) : chartError ? (
            <View style={styles.chartLoading}>
              <ThemedText type="small" themeColor="textSecondary">
                No se pudo cargar el gráfico
              </ThemedText>
            </View>
          ) : (
            <PriceChart points={history} color={chartColor} height={90} />
          )}

          {history.length >= 2 && !loadingChart && (
            <View style={styles.priceRange}>
              <ThemedText type="small" themeColor="textSecondary">
                Min {formatUSD(Math.min(...history.map((p) => p.price)))}
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                Max {formatUSD(Math.max(...history.map((p) => p.price)))}
              </ThemedText>
            </View>
          )}
        </ThemedView>

        <ThemedText type="smallBold" style={styles.sectionTitle}>
          Mi posición
        </ThemedText>
        <ThemedView type="backgroundElement" style={styles.card}>
          <View style={styles.statRow}>
            <ThemedText type="small" themeColor="textSecondary">
              Cantidad
            </ThemedText>
            <ThemedText type="smallBold">
              {humanBalance.toFixed(6)} {token.symbol}
            </ThemedText>
          </View>
          <View
            style={[
              styles.statRow,
              {
                borderTopWidth: StyleSheet.hairlineWidth,
                borderTopColor: theme.border,
              },
            ]}
          >
            <ThemedText type="small" themeColor="textSecondary">
              Valor en USD
            </ThemedText>
            <ThemedText type="smallBold">
              {formatUSD(token.balanceUSD)}
            </ThemedText>
          </View>
          <View
            style={[
              styles.statRow,
              {
                borderTopWidth: StyleSheet.hairlineWidth,
                borderTopColor: theme.border,
              },
            ]}
          >
            <ThemedText type="small" themeColor="textSecondary">
              Precio actual
            </ThemedText>
            <ThemedText type="smallBold">
              {formatUSD(token.priceUSD)}
            </ThemedText>
          </View>
        </ThemedView>

        <ThemedText type="smallBold" style={styles.sectionTitle}>
          Info
        </ThemedText>
        <ThemedView type="backgroundElement" style={styles.card}>
          <View style={styles.statRow}>
            <ThemedText type="small" themeColor="textSecondary">
              Red
            </ThemedText>
            <ThemedText type="smallBold">Ethereum Sepolia</ThemedText>
          </View>
          <View
            style={[
              styles.statRow,
              {
                borderTopWidth: StyleSheet.hairlineWidth,
                borderTopColor: theme.border,
              },
            ]}
          >
            <ThemedText type="small" themeColor="textSecondary">
              Contrato
            </ThemedText>
            <ThemedText type="small" style={{ color: theme.accent }}>
              {token.contractAddress.slice(0, 8)}…
              {token.contractAddress.slice(-6)}
            </ThemedText>
          </View>
          <View
            style={[
              styles.statRow,
              {
                borderTopWidth: StyleSheet.hairlineWidth,
                borderTopColor: theme.border,
              },
            ]}
          >
            <ThemedText type="small" themeColor="textSecondary">
              Decimales
            </ThemedText>
            <ThemedText type="smallBold">{token.decimals}</ThemedText>
          </View>
        </ThemedView>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: Spacing.four },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: Spacing.four,
  },
  backBtn: { width: 40, height: 40, justifyContent: "center" },
  title: { fontSize: 20, fontWeight: "600" },
  priceSection: {
    alignItems: "center",
    marginBottom: Spacing.four,
    gap: Spacing.two,
  },
  price: { fontSize: 40, letterSpacing: -1 },
  changeBadge: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
    borderRadius: 20,
  },
  chartCard: {
    borderRadius: Spacing.three,
    padding: Spacing.three,
    marginBottom: Spacing.four,
  },
  chartLoading: {
    height: 90,
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  priceRange: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: Spacing.two,
  },
  sectionTitle: { marginBottom: Spacing.two, marginTop: Spacing.two },
  card: {
    borderRadius: Spacing.three,
    overflow: "hidden",
    marginBottom: Spacing.four,
  },
  statRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: Spacing.three,
  },
  actions: { flexDirection: "row", gap: Spacing.three, marginTop: Spacing.two },
  actionBtn: {
    flex: 1,
    borderRadius: 24,
    padding: Spacing.three,
    alignItems: "center",
  },
  actionBtnText: { color: "#fff", fontWeight: "600", fontSize: 15 },
});
