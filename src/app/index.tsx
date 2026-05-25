import { router } from "expo-router";
import { useEffect } from "react";
import {
  ActivityIndicator,
  Alert,
  Clipboard,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { BottomTabInset, Spacing } from "@/constants/theme";
import { WalletColors } from "@/constants/wallet";
import { useWallet } from "@/hooks/use-wallet";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchBalances, fetchTransactions } from "@/store/walletSlice";
import {
  formatChange,
  formatTxDate,
  formatUSD,
  shortAddress,
} from "@/utils/format";

export default function WalletScreen() {
  const dispatch = useAppDispatch();
  const insets = useSafeAreaInsets();
  const { address, tokens, transactions, totalUSD, loading } = useAppSelector(
    (s) => s.wallet,
  );
  const { connectWallet, disconnectWallet } = useWallet();

  useEffect(() => {
    connectWallet();
  }, []);

  const onRefresh = () => {
    if (address) {
      dispatch(fetchBalances(address));
      dispatch(fetchTransactions(address));
    }
  };

  const copyAddress = () => {
    if (!address) return;
    Clipboard.setString(address);
    Alert.alert("Copiado", "Dirección copiada");
  };

  if (!address) {
    return (
      <ThemedView style={styles.centered}>
        <ThemedText type="title" style={styles.heroTitle}>
          CryptoWallet
        </ThemedText>
        <ThemedText themeColor="textSecondary" style={styles.heroSub}>
          Tu wallet Web3 en Ethereum
        </ThemedText>
        <Pressable style={styles.connectBtn} onPress={connectWallet}>
          <ThemedText style={styles.connectBtnText}>Conectar wallet</ThemedText>
        </Pressable>
      </ThemedView>
    );
  }

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[
        styles.content,
        { paddingBottom: insets.bottom + BottomTabInset + Spacing.four },
      ]}
      contentInset={Platform.OS === "ios" ? { top: insets.top } : undefined}
      refreshControl={
        <RefreshControl refreshing={loading} onRefresh={onRefresh} />
      }
    >
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + Spacing.three }]}>
        <ThemedText themeColor="textSecondary" type="small">
          Mi Wallet
        </ThemedText>
        <Pressable onPress={copyAddress} style={styles.addressPill}>
          <ThemedText type="small" themeColor="textSecondary">
            {shortAddress(address)}
          </ThemedText>
        </Pressable>
      </View>

      {/* Balance */}
      <View style={styles.balanceSection}>
        {loading ? (
          <ActivityIndicator
            color={WalletColors.success}
            size="large"
            style={{ marginVertical: 16 }}
          />
        ) : (
          <ThemedText type="title" style={styles.balanceText}>
            {formatUSD(totalUSD)}
          </ThemedText>
        )}
      </View>

      {/* Acciones */}
      <View style={styles.actions}>
        {[
          { label: "Enviar", emoji: "↑", route: "/send" },
          { label: "Recibir", emoji: "↓", route: "/receive" },
          { label: "Historial", emoji: "⊙", route: "/history" },
        ].map((a) => (
          <Pressable
            key={a.label}
            style={styles.actionBtn}
            onPress={() => router.push(a.route as any)}
          >
            <ThemedView type="backgroundElement" style={styles.actionIcon}>
              <ThemedText style={styles.actionEmoji}>{a.emoji}</ThemedText>
            </ThemedView>
            <ThemedText type="small" themeColor="textSecondary">
              {a.label}
            </ThemedText>
          </Pressable>
        ))}
      </View>

      {/* Tokens */}
      <ThemedText type="smallBold" style={styles.sectionTitle}>
        Mis tokens
      </ThemedText>
      <ThemedView type="backgroundElement" style={styles.card}>
        {tokens.length === 0 && !loading && (
          <ThemedText themeColor="textSecondary" style={styles.emptyText}>
            Sin tokens en esta wallet
          </ThemedText>
        )}
        {tokens.map((token, i) => {
          const up = token.change24h >= 0;
          return (
            <Pressable
              key={token.symbol}
              style={[
                styles.tokenRow,
                i < tokens.length - 1 && styles.rowBorder,
              ]}
              onPress={() => router.push(`/token/${token.symbol}` as any)}
            >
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
                  style={{
                    color: up ? WalletColors.success : WalletColors.danger,
                  }}
                >
                  {formatChange(token.change24h)}
                </ThemedText>
              </View>
            </Pressable>
          );
        })}
      </ThemedView>

      {/* Actividad reciente */}
      <ThemedText type="smallBold" style={styles.sectionTitle}>
        Actividad reciente
      </ThemedText>
      <ThemedView type="backgroundElement" style={styles.card}>
        {transactions.length === 0 && !loading && (
          <ThemedText themeColor="textSecondary" style={styles.emptyText}>
            Sin transacciones
          </ThemedText>
        )}
        {transactions.slice(0, 5).map((tx, i) => {
          const isSend = tx.type === "send";
          return (
            <View
              key={tx.hash}
              style={[
                styles.txRow,
                i < Math.min(transactions.length, 5) - 1 && styles.rowBorder,
              ]}
            >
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
                style={{
                  color: isSend ? WalletColors.danger : WalletColors.success,
                }}
              >
                {isSend ? "-" : "+"}
                {(parseInt(tx.value) / 1e18).toFixed(4)} ETH
              </ThemedText>
            </View>
          );
        })}
      </ThemedView>

      <Pressable style={styles.disconnectBtn} onPress={disconnectWallet}>
        <ThemedText type="small" style={{ color: WalletColors.danger }}>
          Desconectar wallet
        </ThemedText>
      </Pressable>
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
    backgroundColor: "#111",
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
    backgroundColor: "#F0F0F3",
    borderRadius: 20,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
  },
  balanceSection: { alignItems: "center", marginBottom: Spacing.four },
  balanceText: { fontSize: 44, letterSpacing: -1 },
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
  actionEmoji: { fontSize: 20 },
  sectionTitle: { marginBottom: Spacing.two },
  card: {
    borderRadius: Spacing.three,
    overflow: "hidden",
    marginBottom: Spacing.four,
  },
  tokenRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: Spacing.three,
  },
  txRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: Spacing.three,
  },
  rowBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#E0E0E0",
  },
  tokenLeft: { gap: 2 },
  tokenRight: { alignItems: "flex-end", gap: 2 },
  txLeft: { gap: 2 },
  emptyText: { padding: Spacing.three, textAlign: "center" },
  disconnectBtn: { alignItems: "center", paddingVertical: Spacing.three },
});
