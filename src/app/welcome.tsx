import { router } from "expo-router";
import { Pressable, StyleSheet } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { useAppTheme } from "@/context/theme-context";
import { useWallet } from "@/hooks/use-wallet";

export default function WelcomeScreen() {
  const { theme } = useAppTheme();
  const { connectWallet } = useWallet();

  const handleConnect = async () => {
    await connectWallet();
    router.replace("/(tabs)");
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title">Wallet Crypto</ThemedText>

      <ThemedText themeColor="textSecondary" style={styles.subtitle}>
        Tu wallet Web3 en Ethereum
      </ThemedText>

      <Pressable
        style={[styles.button, { backgroundColor: theme.accent }]}
        onPress={handleConnect}
      >
        <ThemedText style={{ color: "#fff" }}>Conectar Wallet</ThemedText>
      </Pressable>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 20,
    padding: 24,
  },
  subtitle: {
    textAlign: "center",
  },
  button: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
});
