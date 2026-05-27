import { router } from "expo-router";
import { useEffect } from "react";
import {
  ActivityIndicator,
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
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchTransactions } from "@/store/walletSlice";
import { Transaction } from "@/types";
import { formatTxDate, shortAddress } from "@/utils/format";

function TxIcon({ type }: { type: Transaction["type"] }) {
  const map = { send: "↑", receive: "↓", swap: "⇄", contract: "◎" };
  const colors = {
    send: WalletColors.danger,
    receive: WalletColors.success,
    swap: WalletColors.ethereum,
    contract: WalletColors.chainlink,
  };
  return (
    <ThemedView type="backgroundElement" style={styles.txIcon}>
      <ThemedText style={{ fontSize: 18, color: colors[type] }}>
        {map[type]}
      </ThemedText>
    </ThemedView>
  );
}

function TxStatusBadge({ status }: { status: Transaction["status"] }) {
  const map = {
    confirmed: {
      label: "Confirmada",
      color: WalletColors.success,
      bg: WalletColors.successBg,
    },
    pending: { label: "Pendiente", color: "#854F0B", bg: "#FAEEDA" },
    failed: {
      label: "Fallida",
      color: WalletColors.danger,
      bg: WalletColors.dangerBg,
    },
  };
  const s = map[status];
  return (
    <View style={[styles.statusBadge, { backgroundColor: s.bg }]}>
      <ThemedText style={{ fontSize: 11, color: s.color, fontWeight: "500" }}>
        {s.label}
      </ThemedText>
    </View>
  );
}

export default function HistoryScreen() {
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const { address, transactions, loading } = useAppSelector((s) => s.wallet);

  useEffect(() => {
    if (address) dispatch(fetchTransactions(address));
  }, [address]);

  const onRefresh = () => {
    if (address) dispatch(fetchTransactions(address));
  };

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
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={onRefresh} />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <ThemedText style={styles.backArrow}>←</ThemedText>
          </Pressable>
          <ThemedText type="subtitle" style={styles.title}>
            Historial
          </ThemedText>
          <View style={{ width: 40 }} />
        </View>

        {/* Loading */}
        {loading && transactions.length === 0 && (
          <ActivityIndicator
            color={WalletColors.success}
            style={{ marginTop: Spacing.five }}
          />
        )}

        {/* Sin transacciones */}
        {!loading && transactions.length === 0 && (
          <ThemedView type="backgroundElement" style={styles.emptyCard}>
            <ThemedText style={{ fontSize: 32, textAlign: "center" }}>
              📭
            </ThemedText>
            <ThemedText
              type="smallBold"
              style={{ textAlign: "center", marginTop: Spacing.two }}
            >
              Sin transacciones
            </ThemedText>
            <ThemedText
              themeColor="textSecondary"
              type="small"
              style={{ textAlign: "center", marginTop: 4 }}
            >
              Las transacciones on-chain aparecerán acá
            </ThemedText>
          </ThemedView>
        )}

        {/* Lista */}
        {transactions.length > 0 && (
          <ThemedView type="backgroundElement" style={styles.card}>
            {transactions.map((tx, i) => {
              const isSend = tx.type === "send";
              const ethValue = (parseInt(tx.value) / 1e18).toFixed(4);
              return (
                <View
                  key={tx.hash}
                  style={[
                    styles.txRow,
                    i < transactions.length - 1 && styles.rowBorder,
                  ]}
                >
                  <TxIcon type={tx.type} />

                  <View style={styles.txMiddle}>
                    <ThemedText type="smallBold">
                      {isSend
                        ? "Enviado"
                        : tx.type === "receive"
                          ? "Recibido"
                          : tx.type === "swap"
                            ? "Swap"
                            : "Contrato"}
                    </ThemedText>
                    <ThemedText type="small" themeColor="textSecondary">
                      {isSend
                        ? `A ${shortAddress(tx.to)}`
                        : `De ${shortAddress(tx.from)}`}
                    </ThemedText>
                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 6,
                        marginTop: 4,
                      }}
                    >
                      <TxStatusBadge status={tx.status} />
                      <ThemedText type="small" themeColor="textSecondary">
                        {formatTxDate(tx.timestamp)}
                      </ThemedText>
                    </View>
                  </View>

                  <View style={styles.txRight}>
                    <ThemedText
                      type="smallBold"
                      style={{
                        color: isSend
                          ? WalletColors.danger
                          : WalletColors.success,
                      }}
                    >
                      {isSend ? "-" : "+"}
                      {ethValue} ETH
                    </ThemedText>
                    {tx.gasPriceGwei && (
                      <ThemedText type="small" themeColor="textSecondary">
                        ⛽ {tx.gasPriceGwei} Gwei
                      </ThemedText>
                    )}
                  </View>
                </View>
              );
            })}
          </ThemedView>
        )}

        <ThemedText
          type="small"
          themeColor="textSecondary"
          style={styles.footer}
        >
          Mostrando las últimas {transactions.length} transacciones · Sepolia
          testnet
        </ThemedText>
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
  emptyCard: {
    borderRadius: Spacing.three,
    padding: Spacing.five,
    alignItems: "center",
    gap: 4,
  },
  card: { borderRadius: Spacing.three, overflow: "hidden" },
  txRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: Spacing.two,
    padding: Spacing.three,
  },
  rowBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#E0E0E0",
  },
  txIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  txMiddle: { flex: 1 },
  txRight: { alignItems: "flex-end", gap: 2 },
  statusBadge: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 10 },
  footer: { textAlign: "center", marginTop: Spacing.four },
});
