import { router } from "expo-router";
import { useEffect } from "react";
import {
  Linking,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { HistoryScreenSkeleton } from "@/components/skeleton";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { BottomTabInset, Spacing } from "@/constants/theme";
import { useNetwork } from "@/context/network-context";
import { useAppTheme } from "@/context/theme-context";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchTransactions } from "@/store/walletSlice";
import { Transaction } from "@/types";
import { formatTxDate, shortAddress } from "@/utils/format";
import { Ionicons } from "@expo/vector-icons";

function openEtherscan(hash: string, isMainnet: boolean) {
  const base = isMainnet
    ? "https://etherscan.io"
    : "https://sepolia.etherscan.io";
  Linking.openURL(`${base}/tx/${hash}`);
}

function TxStatusBadge({ status }: { status: Transaction["status"] }) {
  const { theme } = useAppTheme();
  const map = {
    confirmed: {
      label: "Confirmada",
      color: theme.success,
      bg: theme.successBg,
    },
    pending: { label: "Pendiente", color: "#D97706", bg: "#FEF3C7" },
    failed: { label: "Fallida", color: theme.danger, bg: theme.dangerBg },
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
  const { theme } = useAppTheme();
  const { network } = useNetwork();
  const { address, transactions, loading } = useAppSelector((s) => s.wallet);

  useEffect(() => {
    if (address)
      dispatch(
        fetchTransactions({
          address,
          chainId: network.chainId,
        }),
      );
  }, [address, network.etherscanBase]);

  const onRefresh = () => {
    if (address)
      dispatch(
        fetchTransactions({
          address,
          chainId: network.chainId,
        }),
      );
  };

  if (loading && transactions.length === 0) {
    return <HistoryScreenSkeleton />;
  }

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
          <RefreshControl
            refreshing={loading}
            onRefresh={onRefresh}
            tintColor={theme.accent}
          />
        }
      >
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="chevron-back" size={24} color={theme.text} />
          </Pressable>
          <ThemedText type="subtitle" style={styles.title}>
            Historial
          </ThemedText>
          <View style={{ width: 40 }} />
        </View>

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

        {transactions.length > 0 && (
          <ThemedView type="backgroundElement" style={styles.card}>
            {transactions.map((tx, i) => {
              const isSend = tx.type === "send";
              const ethValue = (parseInt(tx.value) / 1e18).toFixed(4);
              return (
                <Pressable
                  key={tx.hash}
                  style={[
                    styles.txRow,
                    i < transactions.length - 1 && {
                      borderBottomWidth: StyleSheet.hairlineWidth,
                      borderBottomColor: theme.border,
                    },
                  ]}
                  onPress={() => openEtherscan(tx.hash, !network.isTestnet)}
                >
                  <View
                    style={[
                      styles.txIcon,
                      {
                        backgroundColor: isSend
                          ? theme.dangerBg
                          : theme.successBg,
                      },
                    ]}
                  >
                    <Ionicons
                      name={
                        isSend
                          ? "arrow-up"
                          : tx.type === "swap"
                            ? "swap-horizontal"
                            : "arrow-down"
                      }
                      size={16}
                      color={isSend ? theme.danger : theme.success}
                    />
                  </View>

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
                    <View style={styles.txMeta}>
                      <TxStatusBadge status={tx.status} />
                      <ThemedText type="small" themeColor="textSecondary">
                        {formatTxDate(tx.timestamp)}
                      </ThemedText>
                    </View>
                  </View>

                  <View style={styles.txRight}>
                    <ThemedText
                      type="smallBold"
                      style={{ color: isSend ? theme.danger : theme.success }}
                    >
                      {isSend ? "-" : "+"}
                      {ethValue} ETH
                    </ThemedText>
                    {tx.gasPriceGwei && (
                      <ThemedText type="small" themeColor="textSecondary">
                        ⛽ {tx.gasPriceGwei} Gwei
                      </ThemedText>
                    )}
                    <View
                      style={{ flexDirection: "row", alignItems: "center" }}
                    >
                      <ThemedText
                        style={{
                          fontSize: 11,
                          color: theme.accent,
                          marginTop: 2,
                        }}
                      >
                        Ver
                      </ThemedText>
                      <Ionicons
                        name="open-outline"
                        size={12}
                        color={theme.accent}
                        style={{ marginLeft: 4, marginTop: 2 }}
                      />
                    </View>
                  </View>
                </Pressable>
              );
            })}
          </ThemedView>
        )}

        <ThemedText
          type="small"
          themeColor="textSecondary"
          style={styles.footer}
        >
          {transactions.length} transacciones · Tocá una para ver en Etherscan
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
  txIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  txMiddle: { flex: 1 },
  txMeta: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 4 },
  txRight: { alignItems: "flex-end", gap: 2 },
  statusBadge: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 10 },
  footer: { textAlign: "center", marginTop: Spacing.four },
});
