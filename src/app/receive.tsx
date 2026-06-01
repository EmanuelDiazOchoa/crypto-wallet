import * as Clipboard from "expo-clipboard";
import { router } from "expo-router";
import { useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  Share,
  StyleSheet,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Spacing } from "@/constants/theme";
import { WalletColors } from "@/constants/wallet";
import { useAppTheme } from "@/context/theme-context";
import { useAppSelector } from "@/store/hooks";
import { Ionicons } from "@expo/vector-icons";

function QRImage({ value, size = 200 }: { value: string; size?: number }) {
  const url = `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(value)}&bgcolor=ffffff&color=000000&margin=2`;
  const { Image } = require("expo-image");
  return (
    <Image
      source={{ uri: url }}
      style={{ width: size, height: size, borderRadius: 12 }}
      contentFit="contain"
    />
  );
}

export default function ReceiveScreen() {
  const insets = useSafeAreaInsets();
  const { theme } = useAppTheme();
  const address = useAppSelector((s) => s.wallet.address) ?? "";
  const [copied, setCopied] = useState(false);

  const copyAddress = async () => {
    await Clipboard.setStringAsync(address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const shareAddress = async () => {
    try {
      await Share.share({
        message:
          Platform.OS === "ios"
            ? address
            : `Mi dirección Ethereum:\n${address}`,
        title: "Mi dirección Ethereum",
      });
    } catch {
      Alert.alert("Error", "No se pudo compartir");
    }
  };

  return (
    <ThemedView style={{ flex: 1 }}>
      <View
        style={[
          styles.container,
          {
            paddingTop: insets.top + Spacing.three,
            paddingBottom: insets.bottom + Spacing.five,
          },
        ]}
      >
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="chevron-back" size={24} color={theme.text} />
          </Pressable>
          <ThemedText type="subtitle" style={styles.title}>
            Recibir
          </ThemedText>
          <View style={{ width: 40 }} />
        </View>

        <ThemedText themeColor="textSecondary" style={styles.subtitle}>
          Compartí tu dirección o QR para recibir tokens en Ethereum
        </ThemedText>

        <ThemedView type="backgroundElement" style={styles.qrCard}>
          <QRImage value={address} size={220} />
        </ThemedView>

        <View style={styles.networkBadge}>
          <View style={styles.networkDot} />
          <ThemedText type="small" style={{ color: WalletColors.success }}>
            Ethereum · Sepolia testnet
          </ThemedText>
        </View>

        <Pressable onPress={copyAddress} style={styles.addressBox}>
          <ThemedView type="backgroundElement" style={styles.addressInner}>
            <ThemedText
              type="small"
              themeColor="textSecondary"
              style={styles.addressLabel}
            >
              Tu dirección
            </ThemedText>
            <ThemedText
              type="smallBold"
              style={styles.addressText}
              numberOfLines={2}
            >
              {address}
            </ThemedText>
            <ThemedText
              type="small"
              style={{
                color: copied ? WalletColors.success : WalletColors.ethereum,
                marginTop: 6,
              }}
            >
              {copied ? "✓ Copiado" : "Tocar para copiar"}
            </ThemedText>
          </ThemedView>
        </Pressable>

        <View style={styles.actions}>
          <Pressable style={styles.actionBtn} onPress={copyAddress}>
            <ThemedView type="backgroundElement" style={styles.actionIcon}>
              <Ionicons
                name="copy-outline"
                size={20}
                color={WalletColors.ethereum}
              />
            </ThemedView>
            <ThemedText type="small" themeColor="textSecondary">
              Copiar
            </ThemedText>
          </Pressable>

          <Pressable style={styles.actionBtn} onPress={shareAddress}>
            <ThemedView type="backgroundElement" style={styles.actionIcon}>
              <Ionicons
                name="share-outline"
                size={20}
                color={theme.textSecondary}
              />
            </ThemedView>
            <ThemedText type="small" themeColor="textSecondary">
              Compartir
            </ThemedText>
          </Pressable>
        </View>

        <ThemedView type="backgroundElement" style={styles.warning}>
          <ThemedText
            type="small"
            themeColor="textSecondary"
            style={{ textAlign: "center" }}
          >
            ⚠️ Solo enviá tokens de la red Ethereum a esta dirección
          </ThemedText>
        </ThemedView>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: Spacing.four, alignItems: "center" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    marginBottom: Spacing.two,
  },
  backBtn: { width: 40, height: 40, justifyContent: "center" },
  backArrow: { fontSize: 22 },
  title: { fontSize: 20, fontWeight: "600" },
  subtitle: {
    textAlign: "center",
    marginBottom: Spacing.four,
    paddingHorizontal: Spacing.three,
  },
  qrCard: {
    borderRadius: 20,
    padding: Spacing.three,
    marginBottom: Spacing.three,
  },
  networkBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: Spacing.three,
  },
  networkDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: WalletColors.success,
  },
  addressBox: { width: "100%", marginBottom: Spacing.four },
  addressInner: {
    borderRadius: Spacing.three,
    padding: Spacing.three,
    alignItems: "center",
  },
  addressLabel: { marginBottom: 4 },
  addressText: { textAlign: "center", lineHeight: 22 },
  actions: {
    flexDirection: "row",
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
  warning: { borderRadius: Spacing.two, padding: Spacing.three, width: "100%" },
});
