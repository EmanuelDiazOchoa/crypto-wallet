import * as Clipboard from "expo-clipboard";
import { router } from "expo-router";
import { useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, View } from "react-native";
import Animated, {
  FadeIn,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { BottomTabInset, Spacing } from "@/constants/theme";
import { NETWORKS, NetworkKey, useNetwork } from "@/context/network-context";
import {
  ACCENTS,
  AccentKey,
  ColorMode,
  useAppTheme,
} from "@/context/theme-context";
import { useWallet } from "@/hooks/use-wallet";
import { useAppSelector } from "@/store/hooks";
import { shortAddress } from "@/utils/format";

// ─── Swatch de acento animado ─────────────────────────────────────────────────

function AccentSwatch({
  accentKey,
  selected,
  onPress,
}: {
  accentKey: AccentKey;
  selected: boolean;
  onPress: () => void;
}) {
  const accent = ACCENTS[accentKey];
  const scale = useSharedValue(1);
  const anim = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Pressable
      onPress={() => {
        scale.value = withSpring(0.82, {}, () => {
          scale.value = withSpring(1);
        });
        onPress();
      }}
    >
      <Animated.View
        style={[
          anim,
          styles.swatchOuter,
          selected && { borderColor: accent.color, borderWidth: 2.5 },
        ]}
      >
        <View style={[styles.swatchInner, { backgroundColor: accent.color }]} />
        {selected && (
          <Animated.View
            entering={FadeIn.duration(150)}
            style={styles.swatchCheck}
          >
            <ThemedText
              style={{ color: "#fff", fontSize: 12, fontWeight: "700" }}
            >
              ✓
            </ThemedText>
          </Animated.View>
        )}
      </Animated.View>
    </Pressable>
  );
}

// ─── Fila genérica ────────────────────────────────────────────────────────────

function SettingRow({
  label,
  sub,
  right,
  last,
}: {
  label: string;
  sub?: string;
  right: React.ReactNode;
  last?: boolean;
}) {
  const { theme } = useAppTheme();
  return (
    <View
      style={[
        styles.settingRow,
        !last && {
          borderBottomWidth: StyleSheet.hairlineWidth,
          borderBottomColor: theme.border,
        },
      ]}
    >
      <View style={{ flex: 1, gap: 2 }}>
        <ThemedText type="small" style={{ fontWeight: "500" }}>
          {label}
        </ThemedText>
        {sub && (
          <ThemedText type="small" themeColor="textSecondary">
            {sub}
          </ThemedText>
        )}
      </View>
      {right}
    </View>
  );
}

// ─── Pantalla ─────────────────────────────────────────────────────────────────

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const { theme, accentKey, colorMode, setAccent, setColorMode } =
    useAppTheme();
  const { network, networkKey, setNetwork } = useNetwork();
  const { disconnectWallet } = useWallet();
  const address = useAppSelector((s) => s.wallet.address) ?? "";
  const [copied, setCopied] = useState(false);

  const copyAddress = async () => {
    await Clipboard.setStringAsync(address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleNetworkChange = (key: NetworkKey) => {
    if (key === networkKey) return;
    const net = NETWORKS[key];
    Alert.alert(
      `Cambiar a ${net.label}`,
      net.isTestnet
        ? "Sepolia es una testnet gratuita. Los fondos no tienen valor real."
        : "⚠️ Mainnet usa ETH real. Los fondos tienen valor real. Asegurate de usar la wallet correcta.",
      [
        { text: "Cancelar", style: "cancel" },
        { text: `Usar ${net.label}`, onPress: () => setNetwork(key) },
      ],
    );
  };

  const modeOptions: { key: ColorMode; label: string; emoji: string }[] = [
    { key: "light", label: "Claro", emoji: "☀️" },
    { key: "dark", label: "Oscuro", emoji: "🌙" },
    { key: "system", label: "Sistema", emoji: "⚙️" },
  ];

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
        <ThemedText type="subtitle" style={styles.pageTitle}>
          Ajustes
        </ThemedText>

        {/* ── APARIENCIA ── */}
        <ThemedText
          type="small"
          themeColor="textSecondary"
          style={styles.sectionLabel}
        >
          APARIENCIA
        </ThemedText>
        <ThemedView type="backgroundElement" style={styles.card}>
          {/* Selector de acento */}
          <View style={styles.accentSection}>
            <ThemedText
              type="small"
              style={{ fontWeight: "500", marginBottom: Spacing.two }}
            >
              Color de acento
            </ThemedText>
            <View style={styles.swatchRow}>
              {(Object.keys(ACCENTS) as AccentKey[]).map((key) => (
                <View key={key} style={{ alignItems: "center", gap: 4 }}>
                  <AccentSwatch
                    accentKey={key}
                    selected={accentKey === key}
                    onPress={() => setAccent(key)}
                  />
                  <ThemedText
                    style={{ fontSize: 10, color: theme.textSecondary }}
                  >
                    {ACCENTS[key].label}
                  </ThemedText>
                </View>
              ))}
            </View>

            {/* Preview en vivo */}
            <Animated.View
              key={accentKey}
              entering={FadeIn.duration(200)}
              style={[
                styles.accentPreview,
                {
                  backgroundColor: theme.accentBg,
                  borderColor: theme.accent + "40",
                },
              ]}
            >
              <View
                style={[styles.accentDot, { backgroundColor: theme.accent }]}
              />
              <ThemedText
                type="small"
                style={{ color: theme.accent, fontWeight: "600", flex: 1 }}
              >
                {ACCENTS[accentKey].label} · {theme.accent}
              </ThemedText>
              <View
                style={[styles.previewPill, { backgroundColor: theme.accent }]}
              >
                <ThemedText
                  style={{ color: "#fff", fontSize: 11, fontWeight: "600" }}
                >
                  Muestra
                </ThemedText>
              </View>
            </Animated.View>
          </View>

          {/* Modo */}
          <View style={[styles.modeSection, { borderTopColor: theme.border }]}>
            <ThemedText
              type="small"
              style={{ fontWeight: "500", marginBottom: Spacing.two }}
            >
              Modo
            </ThemedText>
            <View style={styles.modeRow}>
              {modeOptions.map((m) => (
                <Pressable
                  key={m.key}
                  onPress={() => setColorMode(m.key)}
                  style={[
                    styles.modeBtn,
                    {
                      borderColor:
                        colorMode === m.key ? theme.accent : theme.border,
                    },
                    colorMode === m.key && { backgroundColor: theme.accentBg },
                  ]}
                >
                  <ThemedText style={{ fontSize: 18 }}>{m.emoji}</ThemedText>
                  <ThemedText
                    type="small"
                    style={{
                      color:
                        colorMode === m.key
                          ? theme.accent
                          : theme.textSecondary,
                      fontWeight: colorMode === m.key ? "600" : "400",
                    }}
                  >
                    {m.label}
                  </ThemedText>
                </Pressable>
              ))}
            </View>
          </View>
        </ThemedView>

        {/* ── RED ── */}
        <ThemedText
          type="small"
          themeColor="textSecondary"
          style={styles.sectionLabel}
        >
          RED
        </ThemedText>
        <ThemedView type="backgroundElement" style={styles.card}>
          <View style={styles.networkSection}>
            <ThemedText
              type="small"
              style={{ fontWeight: "500", marginBottom: Spacing.two }}
            >
              Red activa
            </ThemedText>

            <View style={styles.networkRow}>
              {(Object.keys(NETWORKS) as NetworkKey[]).map((key) => {
                const net = NETWORKS[key];
                const selected = networkKey === key;
                return (
                  <Pressable
                    key={key}
                    onPress={() => handleNetworkChange(key)}
                    style={[
                      styles.networkBtn,
                      { borderColor: selected ? net.color : theme.border },
                      selected && { backgroundColor: net.color + "15" },
                    ]}
                  >
                    <ThemedText style={{ fontSize: 24 }}>
                      {net.emoji}
                    </ThemedText>
                    <ThemedText
                      type="smallBold"
                      style={{ color: selected ? net.color : theme.text }}
                    >
                      {net.label}
                    </ThemedText>
                    <View
                      style={[
                        styles.testnetBadge,
                        {
                          backgroundColor: net.isTestnet
                            ? "#FEF3C7"
                            : "#E1F5EE",
                        },
                      ]}
                    >
                      <ThemedText
                        style={{
                          fontSize: 10,
                          fontWeight: "600",
                          color: net.isTestnet ? "#D97706" : "#1D9E75",
                        }}
                      >
                        {net.isTestnet ? "Testnet" : "Mainnet"}
                      </ThemedText>
                    </View>
                    {selected && (
                      <View
                        style={[
                          styles.selectedDot,
                          { backgroundColor: net.color },
                        ]}
                      />
                    )}
                  </Pressable>
                );
              })}
            </View>

            {/* Info de la red activa */}
            <View
              style={[
                styles.networkInfo,
                {
                  backgroundColor: network.color + "10",
                  borderColor: network.color + "30",
                },
              ]}
            >
              <View
                style={[
                  styles.networkActiveDot,
                  { backgroundColor: network.color },
                ]}
              />
              <ThemedText
                type="small"
                style={{ color: network.color, fontWeight: "500", flex: 1 }}
              >
                Conectado a {network.label}{" "}
                {network.isTestnet ? "— Fondos sin valor real" : "— ETH real"}
              </ThemedText>
            </View>
          </View>
        </ThemedView>

        {/* ── WALLET ── */}
        <ThemedText
          type="small"
          themeColor="textSecondary"
          style={styles.sectionLabel}
        >
          WALLET
        </ThemedText>
        <ThemedView type="backgroundElement" style={styles.card}>
          <SettingRow
            label="Tu dirección"
            sub={address ? shortAddress(address, 6) : "—"}
            right={
              <Pressable
                onPress={copyAddress}
                style={[styles.pillBtn, { borderColor: theme.accent }]}
              >
                <ThemedText
                  type="small"
                  style={{ color: theme.accent, fontWeight: "600" }}
                >
                  {copied ? "✓ Copiado" : "Copiar"}
                </ThemedText>
              </Pressable>
            }
          />
          <SettingRow
            label="Red actual"
            sub={`${network.emoji} ${network.label} · ${network.isTestnet ? "Testnet" : "Mainnet"}`}
            right={
              <View
                style={[
                  styles.networkStatusDot,
                  { backgroundColor: network.color },
                ]}
              />
            }
          />
          <SettingRow
            label="Importar wallet"
            sub="Usá una clave privada existente"
            right={
              <Pressable
                onPress={() => router.push("/import-wallet" as any)}
                style={[styles.pillBtn, { borderColor: theme.accent }]}
              >
                <ThemedText
                  type="small"
                  style={{ color: theme.accent, fontWeight: "600" }}
                >
                  Importar →
                </ThemedText>
              </Pressable>
            }
            last
          />
        </ThemedView>

        {/* ── SOBRE LA APP ── */}
        <ThemedText
          type="small"
          themeColor="textSecondary"
          style={styles.sectionLabel}
        >
          SOBRE LA APP
        </ThemedText>
        <ThemedView type="backgroundElement" style={styles.card}>
          <SettingRow
            label="Stack"
            sub="React Native · Expo 55 · ethers.js v6 · Redux Toolkit"
            right={null}
          />
          <SettingRow
            label="Web3"
            sub="Alchemy API · CoinGecko · Etherscan"
            right={null}
          />
          <SettingRow
            label="Seguridad"
            sub="expo-secure-store · clave privada cifrada en dispositivo"
            right={null}
          />
          <SettingRow label="Versión" sub="1.0.0" right={null} last />
        </ThemedView>

        {/* Desconectar */}
        <Pressable
          style={[styles.disconnectBtn, { borderColor: theme.danger + "50" }]}
          onPress={() =>
            Alert.alert(
              "Desconectar wallet",
              "¿Estás seguro? Necesitás tu clave privada para volver a conectarte.",
              [
                { text: "Cancelar", style: "cancel" },
                {
                  text: "Desconectar",
                  style: "destructive",
                  onPress: disconnectWallet,
                },
              ],
            )
          }
        >
          <ThemedText
            type="small"
            style={{ color: theme.danger, fontWeight: "600" }}
          >
            Desconectar wallet
          </ThemedText>
        </Pressable>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: Spacing.four },
  pageTitle: { fontSize: 28, fontWeight: "700", marginBottom: Spacing.four },
  sectionLabel: {
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 0.8,
    marginBottom: Spacing.one,
    marginTop: Spacing.three,
    marginLeft: 2,
  },
  card: {
    borderRadius: Spacing.three,
    overflow: "hidden",
    marginBottom: Spacing.two,
  },
  accentSection: { padding: Spacing.three },
  swatchRow: { flexDirection: "row", gap: 12, flexWrap: "wrap" },
  swatchOuter: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "transparent",
  },
  swatchInner: { width: 32, height: 32, borderRadius: 16 },
  swatchCheck: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
  },
  accentPreview: {
    marginTop: Spacing.three,
    borderRadius: Spacing.two,
    padding: Spacing.two + 2,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
  },
  accentDot: { width: 8, height: 8, borderRadius: 4 },
  previewPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  modeSection: {
    padding: Spacing.three,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  modeRow: { flexDirection: "row", gap: Spacing.two },
  modeBtn: {
    flex: 1,
    borderRadius: Spacing.two,
    borderWidth: 1,
    paddingVertical: Spacing.two,
    alignItems: "center",
    gap: 4,
  },
  networkSection: { padding: Spacing.three },
  networkRow: { flexDirection: "row", gap: Spacing.two },
  networkBtn: {
    flex: 1,
    borderRadius: Spacing.three,
    borderWidth: 1.5,
    padding: Spacing.three,
    alignItems: "center",
    gap: 6,
  },
  testnetBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  selectedDot: { width: 8, height: 8, borderRadius: 4 },
  networkInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: Spacing.three,
    borderRadius: Spacing.two,
    padding: Spacing.two,
    borderWidth: 1,
  },
  networkActiveDot: { width: 8, height: 8, borderRadius: 4 },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    gap: Spacing.two,
  },
  pillBtn: {
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: Spacing.two,
    paddingVertical: 5,
  },
  networkStatusDot: { width: 10, height: 10, borderRadius: 5 },
  disconnectBtn: {
    marginTop: Spacing.four,
    borderRadius: Spacing.two,
    borderWidth: 1,
    padding: Spacing.three,
    alignItems: "center",
  },
});
