import { ethers } from "ethers";
import * as SecureStore from "expo-secure-store";
import { useCallback } from "react";
import { Alert } from "react-native";

import { useAppDispatch } from "@/store/hooks";
import {
    clearWallet,
    fetchBalances,
    fetchTransactions,
    setAddress,
} from "@/store/walletSlice";

const KEY = "wallet_private_key";

export function useWallet() {
  const dispatch = useAppDispatch();

  // ─── Crear o cargar wallet ─────────────────────────────────────────────────
  const connectWallet = useCallback(async () => {
    try {
      let privateKey = await SecureStore.getItemAsync(KEY);

      if (!privateKey) {
        // Primera vez: crear wallet nueva
        const wallet = ethers.Wallet.createRandom();
        privateKey = wallet.privateKey;
        await SecureStore.setItemAsync(KEY, privateKey);

        Alert.alert(
          "✅ Wallet creada",
          `Tu dirección:\n${wallet.address}\n\nGuardá tu clave privada en un lugar seguro.`,
        );
      }

      const wallet = new ethers.Wallet(privateKey);
      dispatch(setAddress(wallet.address));

      // Cargar datos on-chain
      dispatch(fetchBalances(wallet.address));
      dispatch(fetchTransactions(wallet.address));
    } catch (e) {
      Alert.alert("Error", "No se pudo conectar la wallet");
      console.error("connectWallet:", e);
    }
  }, [dispatch]);

  // ─── Importar wallet existente ─────────────────────────────────────────────
  const importWallet = useCallback(
    async (privateKey: string) => {
      try {
        // Validar que la clave es correcta antes de guardar
        const wallet = new ethers.Wallet(privateKey.trim());
        await SecureStore.setItemAsync(KEY, wallet.privateKey);
        dispatch(setAddress(wallet.address));
        dispatch(fetchBalances(wallet.address));
        dispatch(fetchTransactions(wallet.address));
        return wallet.address;
      } catch {
        throw new Error("Clave privada inválida");
      }
    },
    [dispatch],
  );

  // ─── Firmar y enviar ETH ───────────────────────────────────────────────────
  const sendETH = useCallback(async (to: string, amountEth: string) => {
    const privateKey = await SecureStore.getItemAsync(KEY);
    if (!privateKey) throw new Error("Wallet no conectada");

    const { ALCHEMY_RPC } = await import("@/constants/wallet");
    const provider = new ethers.JsonRpcProvider(ALCHEMY_RPC);
    const wallet = new ethers.Wallet(privateKey, provider);

    // Estimar gas antes de enviar
    const feeData = await provider.getFeeData();
    const tx = await wallet.sendTransaction({
      to,
      value: ethers.parseEther(amountEth),
      maxFeePerGas: feeData.maxFeePerGas ?? undefined,
      maxPriorityFeePerGas: feeData.maxPriorityFeePerGas ?? undefined,
    });

    const receipt = await tx.wait();
    return receipt;
  }, []);

  // ─── Desconectar ──────────────────────────────────────────────────────────
  const disconnectWallet = useCallback(async () => {
    await SecureStore.deleteItemAsync(KEY);
    dispatch(clearWallet());
  }, [dispatch]);

  return { connectWallet, importWallet, sendETH, disconnectWallet };
}
