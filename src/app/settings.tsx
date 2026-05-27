import * as Clipboard from "expo-clipboard";
import { router } from "expo-router";
import { useState } from "react";
import {
    Alert,
    Pressable,
    ScrollView,
    StyleSheet,
    View
} from "react-native";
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
import {
    ACCENTS,
    AccentKey,
    ColorMode,
    useAppTheme,
} from "@/context/theme-context";
import { useWallet } from "@/hooks/use-wallet";
import { useAppSelector } from "@/store/hooks";
import { shortAddress } from "@/utils/format";

// ─── Selector de acento animado ───────────────────────────────────────────────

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

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = () => {
    scale.value = withSpring(0.85, {}, () => {
      scale.value = withSpring(1);
    });
    onPress();
  };

  return (
    <Pressable onPress={handlePress}>
      <Animated.View
        style={[
          animStyle,
          styles.swatchOuter,
          selected && { borderColor: accent.color, borderWidth: 2.5 },
        ]}
      >
        <View style={[styles.swatchInner, { backgroundColor: accent.color }]} />
        {selected && (
          <Animated.View
            entering={FadeIn.duration(150)}
            style={[styles.swatchCheck]}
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

// ─── Fila de setting ─────────────────────────────────────────────────────────

function SettingRow({
  label,
  sub,
  right,
}: {
  label: string;
  sub?: string;
  right: React.ReactNode;
}) {
  const { theme } = useAppTheme();
  return (
    <View style={[styles.settingRow, { borderBottomColor: theme.border }]}>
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

// ─── Pantalla principal ───────────────────────────────────────────────────────

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const { theme, accentKey, colorMode, setAccent, setColorMode } =
    useAppTheme();
  const { disconnectWallet } = useWallet();
  const address = useAppSelector((s) => s.wallet.address) ?? "";
  const [copied, setCopied] = useState(false);

  const copyAddress = async () => {
    await Clipboard.setStringAsync(address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDisconnect = () => {
    Alert.alert(
      "Desconectar wallet",
      "¿Estás seguro? Vas a necesitar tu clave privada para volver a conectarte.",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Desconectar",
          style: "destructive",
          onPress: disconnectWallet,
        },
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
        {/* Header */}
        <ThemedText type="subtitle" style={styles.pageTitle}>
          Ajustes
        </ThemedText>

        {/* ── Apariencia ── */}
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
                style={{ color: theme.accent, fontWeight: "600" }}
              >
                {ACCENTS[accentKey].label} — {theme.accent}
              </ThemedText>
              <Pressable
                style={[styles.previewBtn, { backgroundColor: theme.accent }]}
                onPress={() => {}}
              >
                <ThemedText
                  style={{ color: "#fff", fontSize: 11, fontWeight: "600" }}
                >
                  Muestra
                </ThemedText>
              </Pressable>
            </Animated.View>
          </View>

          {/* Modo claro/oscuro */}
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

        {/* ── Wallet ── */}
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
            label="Red"
            sub="Ethereum Sepolia testnet"
            right={
              <View
                style={[styles.networkDot, { backgroundColor: theme.success }]}
              />
            }
          />
          <SettingRow
            label="Importar wallet"
            sub="Usar una clave privada existente"
            right={
              <Pressable
                onPress={() => router.push("/import-wallet" as any)}
                style={[styles.pillBtn, { borderColor: theme.border }]}
              >
                <ThemedText type="small" themeColor="textSecondary">
                  Importar →
                </ThemedText>
              </Pressable>
            }
          />
        </ThemedView>

        {/* ── Sobre la app ── */}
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
            sub="React Native · Expo 55 · ethers.js v6"
            right={null}
          />
          <SettingRow label="Red" sub="Sepolia testnet" right={null} />
          <SettingRow label="Versión" sub="1.0.0" right={null} />
        </ThemedView>

        {/* Desconectar */}
        <Pressable
          style={[styles.disconnectBtn, { borderColor: theme.danger + "50" }]}
          onPress={handleDisconnect}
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
    backgroundColor: "transparent",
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
  previewBtn: {
    marginLeft: "auto",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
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
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: Spacing.two,
  },
  pillBtn: {
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: Spacing.two,
    paddingVertical: 5,
  },
  networkDot: { width: 10, height: 10, borderRadius: 5 },
  disconnectBtn: {
    marginTop: Spacing.four,
    borderRadius: Spacing.two,
    borderWidth: 1,
    padding: Spacing.three,
    alignItems: "center",
  },
});
