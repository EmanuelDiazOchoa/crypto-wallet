import { router, useLocalSearchParams } from "expo-router";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { BottomTabInset, Spacing } from "@/constants/theme";
import { WalletColors } from "@/constants/wallet";
import { useAppSelector } from "@/store/hooks";
import { formatChange, formatUSD } from "@/utils/format";
import { ethers } from "ethers";

// Mini gráfico de barras con datos simulados (en fase D se conecta a CoinGecko history)
function MiniChart({ positive }: { positive: boolean }) {
  const bars = [40, 55, 45, 60, 52, 70, 65, 80, 72, 88, 75, 90];
  const color = positive ? WalletColors.success : WalletColors.danger;
  return (
    <View style={chartStyles.container}>
      {bars.map((h, i) => (
        <View
          key={i}
          style={[
            chartStyles.bar,
            {
              height: h * 0.8,
              backgroundColor: color,
              opacity: 0.3 + i * 0.06,
            },
          ]}
        />
      ))}
    </View>
  );
}
const chartStyles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 4,
    height: 80,
  },
  bar: { width: 18, borderRadius: 4 },
});

export default function TokenDetailScreen() {
  const { symbol } = useLocalSearchParams<{ symbol: string }>();
  const insets = useSafeAreaInsets();
  const tokens = useAppSelector((s) => s.wallet.tokens);
  const token = tokens.find((t) => t.symbol === symbol);

  if (!token) {
    return (
      <ThemedView
        style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
      >
        <ThemedText>Token no encontrado</ThemedText>
        <Pressable
          onPress={() => router.back()}
          style={{ marginTop: Spacing.three }}
        >
          <ThemedText style={{ color: WalletColors.ethereum }}>
            ← Volver
          </ThemedText>
        </Pressable>
      </ThemedView>
    );
  }

  const up = token.change24h >= 0;
  const humanBalance = parseFloat(
    ethers.formatUnits(token.balance, token.decimals),
  );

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
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <ThemedText style={styles.backArrow}>←</ThemedText>
          </Pressable>
          <ThemedText type="subtitle" style={styles.title}>
            {token.symbol}
          </ThemedText>
          <View style={{ width: 40 }} />
        </View>

        {/* Precio */}
        <View style={styles.priceSection}>
          <ThemedText type="title" style={styles.price}>
            {formatUSD(token.priceUSD)}
          </ThemedText>
          <View
            style={[
              styles.changeBadge,
              {
                backgroundColor: up
                  ? WalletColors.successBg
                  : WalletColors.dangerBg,
              },
            ]}
          >
            <ThemedText
              style={{
                color: up ? WalletColors.success : WalletColors.danger,
                fontSize: 14,
                fontWeight: "600",
              }}
            >
              {formatChange(token.change24h)} hoy
            </ThemedText>
          </View>
        </View>

        {/* Gráfico */}
        <ThemedView type="backgroundElement" style={styles.chartCard}>
          <MiniChart positive={up} />
          <ThemedText
            type="small"
            themeColor="textSecondary"
            style={{ marginTop: Spacing.two, textAlign: "center" }}
          >
            Variación últimas 12h
          </ThemedText>
        </ThemedView>

        {/* Mi posición */}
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
          <View style={[styles.statRow, styles.rowBorder]}>
            <ThemedText type="small" themeColor="textSecondary">
              Valor en USD
            </ThemedText>
            <ThemedText type="smallBold">
              {formatUSD(token.balanceUSD)}
            </ThemedText>
          </View>
          <View style={styles.statRow}>
            <ThemedText type="small" themeColor="textSecondary">
              Precio actual
            </ThemedText>
            <ThemedText type="smallBold">
              {formatUSD(token.priceUSD)}
            </ThemedText>
          </View>
        </ThemedView>

        {/* Info del token */}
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
          <View style={[styles.statRow, styles.rowBorder]}>
            <ThemedText type="small" themeColor="textSecondary">
              Contrato
            </ThemedText>
            <ThemedText type="small" style={{ color: WalletColors.ethereum }}>
              {token.contractAddress.slice(0, 8)}…
              {token.contractAddress.slice(-6)}
            </ThemedText>
          </View>
          <View style={styles.statRow}>
            <ThemedText type="small" themeColor="textSecondary">
              Decimales
            </ThemedText>
            <ThemedText type="smallBold">{token.decimals}</ThemedText>
          </View>
        </ThemedView>

        {/* Acciones */}
        <View style={styles.actions}>
          <Pressable
            style={[styles.actionBtn, { backgroundColor: "#111" }]}
            onPress={() => router.push("/send")}
          >
            <ThemedText style={styles.actionBtnText}>↑ Enviar</ThemedText>
          </Pressable>
          <Pressable
            style={[
              styles.actionBtn,
              { backgroundColor: WalletColors.ethereum },
            ]}
            onPress={() => router.push("/receive")}
          >
            <ThemedText style={styles.actionBtnText}>↓ Recibir</ThemedText>
          </Pressable>
        </View>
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
  backArrow: { fontSize: 22 },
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
    alignItems: "center",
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
  rowBorder: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "#E0E0E0",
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
