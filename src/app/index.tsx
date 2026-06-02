import * as Clipboard from "expo-clipboard";
import { router } from "expo-router";
import { useEffect } from "react";
import {
  Alert,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { WalletScreenSkeleton } from "@/components/skeleton";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { BottomTabInset, Spacing } from "@/constants/theme";
import { ALCHEMY_KEY } from "@/constants/wallet";
import { useNetwork } from "@/context/network-context";
import { useAppTheme } from "@/context/theme-context";
import { useWallet } from "@/hooks/use-wallet";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchBalances, fetchTransactions } from "@/store/walletSlice";
import {
  formatChange,
  formatTxDate,
  formatUSD,
  shortAddress,
} from "@/utils/format";

// ─── Botón de acción (Enviar / Recibir / Historial) ───────────────────────────
function ActionButton({
  label,
  emoji,
  onPress,
}: {
  label: string;
  emoji: string;
  onPress: () => void;
}) {
  const { theme } = useAppTheme();
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={styles.actionBtn}
    >
      <View
        style={[
          styles.actionIcon,
          { backgroundColor: theme.backgroundElement },
        ]}
      >
        <ThemedText style={{ fontSize: 20, color: theme.accent }}>
          {emoji}
        </ThemedText>
      </View>
      <ThemedText type="small" themeColor="textSecondary">
        {label}
      </ThemedText>
    </TouchableOpacity>
  );
}

export default function WalletScreen() {
  const dispatch = useAppDispatch();
  const insets = useSafeAreaInsets();
  const { theme } = useAppTheme();
  const { alchemyRpc } = useNetwork();
  const { address, tokens, transactions, totalUSD, loading } = useAppSelector(
    (s) => s.wallet,
  );
  const { connectWallet } = useWallet();

  useEffect(() => {
    connectWallet();
  }, []);

  const onRefresh = () => {
    if (address) {
      dispatch(fetchBalances({ address, rpcUrl: alchemyRpc(ALCHEMY_KEY) }));
      dispatch(fetchTransactions(address));
    }
  };

  const copyAddress = async () => {
    if (!address) return;
    await Clipboard.setStringAsync(address);
    Alert.alert("Copiado", "Dirección copiada al portapapeles");
  };

  // ─── Sin wallet ─────────────────────────────────────────────────────────
  if (!address) {
    return (
      <ThemedView style={styles.centered}>
        <ThemedText type="title" style={styles.heroTitle}>
          CryptoWallet
        </ThemedText>
        <ThemedText themeColor="textSecondary" style={styles.heroSub}>
          Tu wallet Web3 en Ethereum
        </ThemedText>
        <TouchableOpacity
          activeOpacity={0.8}
          style={[styles.connectBtn, { backgroundColor: theme.accent }]}
          onPress={connectWallet}
        >
          <ThemedText style={styles.connectBtnText}>Conectar wallet</ThemedText>
        </TouchableOpacity>
      </ThemedView>
    );
  }

  // ─── Skeleton primera carga ──────────────────────────────────────────────
  if (loading && tokens.length === 0) {
    return <WalletScreenSkeleton />;
  }

  // ─── Pantalla principal ──────────────────────────────────────────────────
  return (
    <ScrollView
      style={[styles.scroll, { backgroundColor: theme.background }]}
      contentContainerStyle={[
        styles.content,
        { paddingBottom: insets.bottom + BottomTabInset + Spacing.four },
      ]}
      contentInset={Platform.OS === "ios" ? { top: insets.top } : undefined}
      refreshControl={
        <RefreshControl
          refreshing={loading}
          onRefresh={onRefresh}
          tintColor={theme.accent}
        />
      }
    >
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + Spacing.three }]}>
        <ThemedText themeColor="textSecondary" type="small">
          Mi Wallet
        </ThemedText>
        <TouchableOpacity
          onPress={copyAddress}
          activeOpacity={0.7}
          style={[
            styles.addressPill,
            { backgroundColor: theme.backgroundElement },
          ]}
        >
          <ThemedText type="small" themeColor="textSecondary">
            {shortAddress(address)}
          </ThemedText>
        </TouchableOpacity>
      </View>

      {/* Balance */}
      <View style={styles.balanceSection}>
        <ThemedText type="title" style={styles.balanceText}>
          {formatUSD(totalUSD)}
        </ThemedText>
        <View
          style={[styles.networkBadge, { backgroundColor: theme.accentBg }]}
        >
          <View
            style={[styles.networkDot, { backgroundColor: theme.accent }]}
          />
          <ThemedText
            style={{ fontSize: 12, color: theme.accent, fontWeight: "500" }}
          >
            Ethereum · Sepolia
          </ThemedText>
        </View>
      </View>

      {/* Acciones — TouchableOpacity para mejor respuesta táctil */}
      <View style={styles.actions}>
        <ActionButton
          label="Enviar"
          emoji="↑"
          onPress={() => router.push("/send")}
        />
        <ActionButton
          label="Recibir"
          emoji="↓"
          onPress={() => router.push("/receive")}
        />
        <ActionButton
          label="Historial"
          emoji="⏱"
          onPress={() => router.push("/history")}
        />
      </View>

      {/* Tokens */}
      <ThemedText type="smallBold" style={styles.sectionTitle}>
        Mis tokens
      </ThemedText>
      <ThemedView type="backgroundElement" style={styles.card}>
        {tokens.length === 0 ? (
          <ThemedText themeColor="textSecondary" style={styles.emptyText}>
            Sin tokens en esta wallet
          </ThemedText>
        ) : (
          tokens.map((token, i) => {
            const up = token.change24h >= 0;
            return (
              <TouchableOpacity
                key={token.symbol}
                activeOpacity={0.7}
                style={[
                  styles.tokenRow,
                  i < tokens.length - 1 && {
                    borderBottomWidth: StyleSheet.hairlineWidth,
                    borderBottomColor: theme.border,
                  },
                ]}
                onPress={() => router.push(`/token/${token.symbol}`)}
              >
                <View
                  style={[
                    styles.tokenSymbolBadge,
                    { backgroundColor: theme.accentBg },
                  ]}
                >
                  <ThemedText
                    style={{
                      fontSize: 13,
                      fontWeight: "700",
                      color: theme.accent,
                    }}
                  >
                    {token.symbol.slice(0, 3)}
                  </ThemedText>
                </View>
                <View style={styles.tokenLeft}>
                  <ThemedText type="smallBold">{token.symbol}</ThemedText>
                  <ThemedText type="small" themeColor="textSecondary">
                    {token.name}
                  </ThemedText>
                </View>
                <View style={styles.tokenRight}>
                  <ThemedText type="smallBold">
                    {formatUSD(token.balanceUSD)}
                  </ThemedText>
                  <ThemedText
                    type="small"
                    style={{ color: up ? theme.success : theme.danger }}
                  >
                    {formatChange(token.change24h)}
                  </ThemedText>
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </ThemedView>

      {/* Actividad reciente */}
      <ThemedText type="smallBold" style={styles.sectionTitle}>
        Actividad reciente
      </ThemedText>
      <ThemedView type="backgroundElement" style={styles.card}>
        {transactions.length === 0 ? (
          <ThemedText themeColor="textSecondary" style={styles.emptyText}>
            Sin transacciones
          </ThemedText>
        ) : (
          transactions.slice(0, 5).map((tx, i) => {
            const isSend = tx.type === "send";
            return (
              <View
                key={tx.hash}
                style={[
                  styles.txRow,
                  i < Math.min(transactions.length, 5) - 1 && {
                    borderBottomWidth: StyleSheet.hairlineWidth,
                    borderBottomColor: theme.border,
                  },
                ]}
              >
                <View
                  style={[
                    styles.txTypeBadge,
                    {
                      backgroundColor: isSend
                        ? theme.dangerBg
                        : theme.successBg,
                    },
                  ]}
                >
                  <ThemedText
                    style={{
                      fontSize: 14,
                      color: isSend ? theme.danger : theme.success,
                    }}
                  >
                    {isSend ? "↑" : "↓"}
                  </ThemedText>
                </View>
                <View style={styles.txLeft}>
                  <ThemedText type="smallBold">
                    {isSend ? "Enviado" : "Recibido"}
                  </ThemedText>
                  <ThemedText type="small" themeColor="textSecondary">
                    {formatTxDate(tx.timestamp)}
                  </ThemedText>
                </View>
                <ThemedText
                  type="smallBold"
                  style={{ color: isSend ? theme.danger : theme.success }}
                >
                  {isSend ? "-" : "+"}
                  {(parseInt(tx.value) / 1e18).toFixed(4)} ETH
                </ThemedText>
              </View>
            );
          })
        )}
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { paddingHorizontal: Spacing.four },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: Spacing.five,
    gap: Spacing.three,
  },
  heroTitle: { textAlign: "center" },
  heroSub: { textAlign: "center" },
  connectBtn: {
    borderRadius: 24,
    paddingHorizontal: Spacing.five,
    paddingVertical: Spacing.two + 4,
    marginTop: Spacing.two,
    width: "100%",
    alignItems: "center",
  },
  connectBtnText: { color: "#fff", fontSize: 16, fontWeight: "600" },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.three,
  },
  addressPill: {
    borderRadius: 20,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
  },
  balanceSection: {
    alignItems: "center",
    marginBottom: Spacing.four,
    gap: Spacing.one,
  },
  balanceText: { fontSize: 44, letterSpacing: -1 },
  networkBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    marginTop: 4,
  },
  networkDot: { width: 6, height: 6, borderRadius: 3 },
  actions: {
    flexDirection: "row",
    justifyContent: "center",
    gap: Spacing.five,
    marginBottom: Spacing.four,
  },
  actionBtn: { alignItems: "center", gap: Spacing.one },
  actionIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
  },
  sectionTitle: { marginBottom: Spacing.two },
  card: {
    borderRadius: Spacing.three,
    overflow: "hidden",
    marginBottom: Spacing.four,
  },
  tokenRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.three,
    gap: Spacing.two,
  },
  tokenSymbolBadge: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  tokenLeft: { flex: 1, gap: 2 },
  tokenRight: { alignItems: "flex-end", gap: 2 },
  txRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.three,
    gap: Spacing.two,
  },
  txTypeBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  txLeft: { flex: 1, gap: 2 },
  emptyText: { padding: Spacing.three, textAlign: "center" },
});
