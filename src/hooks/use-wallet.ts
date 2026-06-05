import { ethers } from "ethers";
import { useCallback } from "react";
import { Alert } from "react-native";

import { ALCHEMY_KEY } from "@/constants/wallet";
import { useNetwork } from "@/context/network-context";
import { useAppDispatch } from "@/store/hooks";
import {
  clearWallet,
  fetchBalances,
  fetchTransactions,
  setAddress,
} from "@/store/walletSlice";

import {
  deleteStoredItem,
  getStoredItem,
  setStoredItem,
} from "@/utils/storage";

const KEY = "wallet_private_key";

export function useWallet() {
  const dispatch = useAppDispatch();
  const { alchemyRpc, network } = useNetwork();

  const connectWallet = useCallback(async () => {
    try {
      let privateKey = await getStoredItem(KEY);

      if (!privateKey) {
        const wallet = ethers.Wallet.createRandom();

        privateKey = wallet.privateKey;

        await setStoredItem(KEY, privateKey);

        Alert.alert("✅ Wallet creada", `Tu dirección:\n${wallet.address}`);
      }

      const wallet = new ethers.Wallet(privateKey);
      const rpcUrl = alchemyRpc(ALCHEMY_KEY);

      dispatch(setAddress(wallet.address));

      dispatch(
        fetchBalances({
          address: wallet.address,
          rpcUrl,
        }),
      );

      dispatch(
        fetchTransactions({
          address: wallet.address,
          chainId: network.chainId,
        }),
      );
    } catch (e) {
      Alert.alert("Error", "No se pudo conectar la wallet");
      console.error("connectWallet:", e);
    }
  }, [dispatch, alchemyRpc, network]);

  const importWallet = useCallback(
    async (privateKey: string) => {
      try {
        const wallet = new ethers.Wallet(privateKey.trim());
        const rpcUrl = alchemyRpc(ALCHEMY_KEY);

        await setStoredItem(KEY, wallet.privateKey);

        dispatch(setAddress(wallet.address));

        dispatch(
          fetchBalances({
            address: wallet.address,
            rpcUrl,
          }),
        );

        dispatch(
          fetchTransactions({
            address: wallet.address,
            chainId: network.chainId,
          }),
        );

        return wallet.address;
      } catch {
        throw new Error("Clave privada inválida");
      }
    },
    [dispatch, alchemyRpc, network],
  );

  const sendETH = useCallback(
    async (to: string, amountEth: string) => {
      const privateKey = await getStoredItem(KEY);

      if (!privateKey) {
        throw new Error("Wallet no conectada");
      }

      const rpcUrl = alchemyRpc(ALCHEMY_KEY);

      const provider = new ethers.JsonRpcProvider(rpcUrl);

      const wallet = new ethers.Wallet(privateKey, provider);

      const feeData = await provider.getFeeData();

      const tx = await wallet.sendTransaction({
        to,
        value: ethers.parseEther(amountEth),
        maxFeePerGas: feeData.maxFeePerGas ?? undefined,
        maxPriorityFeePerGas: feeData.maxPriorityFeePerGas ?? undefined,
      });

      return tx.wait();
    },
    [alchemyRpc],
  );

  const disconnectWallet = useCallback(async () => {
    await deleteStoredItem(KEY);
    dispatch(clearWallet());
  }, [dispatch]);

  return {
    connectWallet,
    importWallet,
    sendETH,
    disconnectWallet,
  };
}
