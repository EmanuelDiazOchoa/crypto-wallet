import { ethers } from "ethers";
import { router } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Spacing } from "@/constants/theme";
import { useAppTheme } from "@/context/theme-context";
import { useWallet } from "@/hooks/use-wallet";
import { useAppSelector } from "@/store/hooks";
import { formatUSD } from "@/utils/format";
import { Ionicons } from "@expo/vector-icons";

export default function SendScreen() {
  const insets = useSafeAreaInsets();
  const { theme } = useAppTheme();
  const { sendETH } = useWallet();
  const { tokens } = useAppSelector((s) => s.wallet);

  const [to, setTo] = useState("");
  const [amount, setAmount] = useState("");
  const [sending, setSending] = useState(false);

  const ethToken = tokens.find((t) => t.symbol === "ETH");
  const ethBalance = ethToken
    ? parseFloat(ethers.formatUnits(ethToken.balance, 18))
    : 0;

  const isValidAddress = ethers.isAddress(to.trim());
  const isValidAmount =
    parseFloat(amount) > 0 && parseFloat(amount) <= ethBalance;
  const canSend = isValidAddress && isValidAmount && !sending;

  const usdValue =
    ethToken && parseFloat(amount) > 0
      ? parseFloat(amount) * ethToken.priceUSD
      : 0;

  const handleSend = async () => {
    if (!canSend) return;
    Alert.alert(
      "Confirmar envío",
      `Enviás ${amount} ETH (${formatUSD(usdValue)})\na ${to.slice(0, 6)}…${to.slice(-4)}`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Confirmar",
          style: "destructive",
          onPress: async () => {
            setSending(true);
            try {
              const receipt = await sendETH(to.trim(), amount);
              Alert.alert(
                "✅ Enviado",
                `Transacción confirmada\nHash: ${receipt?.hash?.slice(0, 10)}…`,
                [{ text: "OK", onPress: () => router.back() }],
              );
            } catch (e: any) {
              Alert.alert("Error", e.message ?? "No se pudo enviar");
            } finally {
              setSending(false);
            }
          },
        },
      ],
    );
  };

  // ─── Estilos dinámicos ────────────────────────────────────────────────────
  const inputStyle = [styles.input, { color: theme.text }];
  const inputErrorBorder = { borderColor: theme.danger, borderWidth: 1 };

  return (
    <ThemedView style={{ flex: 1 }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={[
            styles.container,
            {
              paddingTop: insets.top + Spacing.three,
              paddingBottom: insets.bottom + Spacing.five,
            },
          ]}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <View style={styles.header}>
            <Pressable onPress={() => router.back()} style={styles.backBtn}>
              <Ionicons name="chevron-back" size={24} color={theme.text} />
            </Pressable>
            <ThemedText type="subtitle" style={styles.title}>
              Enviar
            </ThemedText>
            <View style={{ width: 40 }} />
          </View>

          {/* Balance disponible */}
          <ThemedView type="backgroundElement" style={styles.balanceCard}>
            <ThemedText type="small" themeColor="textSecondary">
              Disponible
            </ThemedText>
            <ThemedText type="smallBold">
              {ethBalance.toFixed(6)} ETH
            </ThemedText>
            {ethToken && (
              <ThemedText type="small" themeColor="textSecondary">
                {formatUSD(ethBalance * ethToken.priceUSD)}
              </ThemedText>
            )}
          </ThemedView>

          {/* Dirección destino */}
          <ThemedText type="smallBold" style={styles.label}>
            Dirección destino
          </ThemedText>
          <ThemedView
            type="backgroundElement"
            style={[
              styles.inputWrap,
              to.length > 0 && !isValidAddress && inputErrorBorder,
            ]}
          >
            <TextInput
              style={inputStyle}
              placeholder="0x..."
              placeholderTextColor={theme.textSecondary}
              value={to}
              onChangeText={setTo}
              autoCapitalize="none"
              autoCorrect={false}
            />
            {to.length > 0 && (
              <Pressable onPress={() => setTo("")} style={styles.clearBtn}>
                <ThemedText themeColor="textSecondary">✕</ThemedText>
              </Pressable>
            )}
          </ThemedView>
          {to.length > 10 && !isValidAddress && (
            <ThemedText
              type="small"
              style={[styles.errorText, { color: theme.danger }]}
            >
              Dirección inválida
            </ThemedText>
          )}

          {/* Monto */}
          <ThemedText type="smallBold" style={styles.label}>
            Monto (ETH)
          </ThemedText>
          <ThemedView
            type="backgroundElement"
            style={[
              styles.inputWrap,
              amount.length > 0 && !isValidAmount && inputErrorBorder,
            ]}
          >
            <TextInput
              style={inputStyle}
              placeholder="0.0"
              placeholderTextColor={theme.textSecondary}
              value={amount}
              onChangeText={setAmount}
              keyboardType="decimal-pad"
            />
            <Pressable
              onPress={() => setAmount(ethBalance.toFixed(6))}
              style={styles.maxBtn}
            >
              <ThemedText type="small" style={{ color: theme.accent }}>
                MAX
              </ThemedText>
            </Pressable>
          </ThemedView>

          {usdValue > 0 && (
            <ThemedText
              type="small"
              themeColor="textSecondary"
              style={styles.usdEquiv}
            >
              ≈ {formatUSD(usdValue)}
            </ThemedText>
          )}

          {amount.length > 0 && !isValidAmount && (
            <ThemedText
              type="small"
              style={[styles.errorText, { color: theme.danger }]}
            >
              Saldo insuficiente
            </ThemedText>
          )}

          {/* Nota de gas */}
          <ThemedView type="backgroundElement" style={styles.gasNote}>
            <ThemedText type="small" themeColor="textSecondary">
              ⛽ El gas se estima automáticamente antes de confirmar
            </ThemedText>
          </ThemedView>

          {/* Botón enviar */}
          <Pressable
            style={[
              styles.sendBtn,
              {
                backgroundColor: canSend
                  ? theme.accent
                  : theme.backgroundElement,
              },
              !canSend && { opacity: 0.5 },
            ]}
            onPress={handleSend}
            disabled={!canSend}
          >
            {sending ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <ThemedText
                style={[
                  styles.sendBtnText,
                  { color: canSend ? "#fff" : theme.textSecondary },
                ]}
              >
                Enviar ETH
              </ThemedText>
            )}
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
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
  balanceCard: {
    borderRadius: Spacing.three,
    padding: Spacing.three,
    marginBottom: Spacing.four,
    gap: 2,
  },
  label: { marginBottom: Spacing.one, marginTop: Spacing.three },
  inputWrap: {
    borderRadius: Spacing.two,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.three,
    borderWidth: 1,
    borderColor: "transparent",
  },
  input: {
    flex: 1,
    fontSize: 15,
    paddingVertical: Spacing.three,
    // color se pasa como prop dinámico — NO hardcodear "#000"
  },
  clearBtn: { padding: Spacing.one },
  maxBtn: { padding: Spacing.one, paddingLeft: Spacing.two },
  usdEquiv: { marginTop: 4, marginLeft: 2 },
  errorText: { fontSize: 12, marginTop: 4 },
  gasNote: {
    borderRadius: Spacing.two,
    padding: Spacing.three,
    marginTop: Spacing.four,
  },
  sendBtn: {
    borderRadius: 24,
    padding: Spacing.three + 2,
    alignItems: "center",
    marginTop: Spacing.four,
  },
  sendBtnText: { fontSize: 16, fontWeight: "600" },
});
