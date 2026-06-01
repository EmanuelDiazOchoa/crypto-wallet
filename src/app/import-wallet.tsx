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
import { Ionicons } from "@expo/vector-icons";

export default function ImportWalletScreen() {
  const insets = useSafeAreaInsets();
  const { theme } = useAppTheme();
  const { importWallet } = useWallet();

  const [privateKey, setPrivateKey] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isValid =
    privateKey.trim().length === 66 || privateKey.trim().length === 64;

  const handleImport = async () => {
    if (!isValid) return;
    setError("");
    setLoading(true);

    try {
      const address = await importWallet(privateKey.trim());
      Alert.alert("✅ Wallet importada", `Dirección:\n${address}`, [
        { text: "Continuar", onPress: () => router.replace("/") },
      ]);
    } catch (e: any) {
      setError(e.message ?? "Clave privada inválida");
    } finally {
      setLoading(false);
    }
  };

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
          <View style={styles.header}>
            <Pressable onPress={() => router.back()} style={styles.backBtn}>
              <Ionicons name="chevron-back" size={24} color={theme.text} />
            </Pressable>
            <ThemedText type="subtitle" style={styles.title}>
              Importar wallet
            </ThemedText>
            <View style={{ width: 40 }} />
          </View>

          <ThemedView
            type="backgroundElement"
            style={[styles.infoCard, { borderLeftColor: theme.accent }]}
          >
            <ThemedText type="smallBold" style={{ color: theme.accent }}>
              ¿Qué es una clave privada?
            </ThemedText>
            <ThemedText
              type="small"
              themeColor="textSecondary"
              style={{ marginTop: 4, lineHeight: 20 }}
            >
              Es una cadena de 64 caracteres hexadecimales que da acceso total a
              tu wallet. Nunca la compartas con nadie.
            </ThemedText>
          </ThemedView>

          <ThemedText type="smallBold" style={styles.label}>
            Clave privada
          </ThemedText>
          <ThemedView
            type="backgroundElement"
            style={[
              styles.inputWrap,
              privateKey.length > 0 &&
                !isValid && { borderColor: theme.danger, borderWidth: 1 },
              isValid && { borderColor: theme.success, borderWidth: 1 },
            ]}
          >
            <TextInput
              style={[styles.input, { color: theme.text }]}
              value={privateKey}
              onChangeText={(t) => {
                setPrivateKey(t);
                setError("");
              }}
              placeholder="0x... o sin prefijo 0x"
              placeholderTextColor={theme.textSecondary}
              secureTextEntry={!showKey}
              autoCapitalize="none"
              autoCorrect={false}
              multiline={false}
            />
            <Pressable
              onPress={() => setShowKey((v) => !v)}
              style={styles.eyeBtn}
            >
              <ThemedText style={{ fontSize: 18 }}>
                {showKey ? "🙈" : "👁️"}
              </ThemedText>
            </Pressable>
          </ThemedView>

          {privateKey.length > 0 && (
            <View style={styles.lengthRow}>
              <ThemedText
                type="small"
                style={{ color: isValid ? theme.success : theme.textSecondary }}
              >
                {privateKey.trim().length} / 66 caracteres
              </ThemedText>
              {isValid && (
                <ThemedText type="small" style={{ color: theme.success }}>
                  ✓ Formato válido
                </ThemedText>
              )}
            </View>
          )}

          {error.length > 0 && (
            <ThemedView
              style={[styles.errorBox, { backgroundColor: theme.dangerBg }]}
            >
              <ThemedText type="small" style={{ color: theme.danger }}>
                ⚠️ {error}
              </ThemedText>
            </ThemedView>
          )}

          <ThemedView
            type="backgroundElement"
            style={[styles.warningCard, { borderColor: theme.danger + "40" }]}
          >
            <ThemedText style={{ fontSize: 24, textAlign: "center" }}>
              ⚠️
            </ThemedText>
            <ThemedText
              type="smallBold"
              style={{ textAlign: "center", marginTop: 4 }}
            >
              Nunca ingreses tu clave privada en una app desconocida
            </ThemedText>
            <ThemedText
              type="small"
              themeColor="textSecondary"
              style={{ textAlign: "center", marginTop: 4, lineHeight: 18 }}
            >
              Esta es una app de portfolio. Usá una wallet de prueba con fondos
              de testnet solamente.
            </ThemedText>
          </ThemedView>

          <Pressable
            style={[
              styles.importBtn,
              {
                backgroundColor: isValid
                  ? theme.accent
                  : theme.backgroundElement,
              },
              loading && { opacity: 0.7 },
            ]}
            onPress={handleImport}
            disabled={!isValid || loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <ThemedText
                style={{
                  fontSize: 16,
                  fontWeight: "600",
                  color: isValid ? "#fff" : theme.textSecondary,
                }}
              >
                Importar wallet
              </ThemedText>
            )}
          </Pressable>

          <Pressable style={styles.newWalletBtn} onPress={() => router.back()}>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <ThemedText type="small" style={{ color: theme.accent }}>
                Crear una wallet nueva en cambio
              </ThemedText>
              <Ionicons
                name="chevron-forward"
                size={18}
                color={theme.accent}
                style={{ marginLeft: 8 }}
              />
            </View>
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
  infoCard: {
    borderRadius: Spacing.two,
    padding: Spacing.three,
    marginBottom: Spacing.four,
    borderLeftWidth: 3,
  },
  label: { marginBottom: Spacing.one },
  inputWrap: {
    borderRadius: Spacing.two,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.three,
    marginBottom: Spacing.one,
  },
  input: {
    flex: 1,
    fontSize: 14,
    paddingVertical: Spacing.three,
    fontFamily: "monospace",
  },
  eyeBtn: { padding: Spacing.one },
  lengthRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: Spacing.two,
  },
  errorBox: {
    borderRadius: Spacing.two,
    padding: Spacing.two,
    marginBottom: Spacing.two,
  },
  warningCard: {
    borderRadius: Spacing.three,
    padding: Spacing.three,
    marginVertical: Spacing.four,
    borderWidth: 1,
    gap: 2,
  },
  importBtn: {
    borderRadius: 24,
    padding: Spacing.three + 2,
    alignItems: "center",
    marginTop: Spacing.two,
  },
  newWalletBtn: { alignItems: "center", paddingVertical: Spacing.three },
});
