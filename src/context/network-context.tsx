import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

// ─── Redes soportadas ─────────────────────────────────────────────────────────

export type NetworkKey = "sepolia" | "mainnet";

export interface Network {
  key: NetworkKey;
  label: string;
  emoji: string;
  isTestnet: boolean;
  alchemySlug: string; // eth-sepolia / eth-mainnet
  etherscanBase: string;
  chainId: string;
  color: string;
}

export const NETWORKS: Record<NetworkKey, Network> = {
  sepolia: {
    key: "sepolia",
    label: "Sepolia",
    emoji: "🧪",
    isTestnet: true,
    alchemySlug: "eth-sepolia",
    etherscanBase: "https://api-sepolia.etherscan.io/api",
    chainId: "11155111",
    color: "#7C3AED",
  },
  mainnet: {
    key: "mainnet",
    label: "Mainnet",
    emoji: "🔵",
    isTestnet: false,
    alchemySlug: "eth-mainnet",
    etherscanBase: "https://api.etherscan.io/api",
    chainId: "1",
    color: "#185FA5",
  },
};

// ─── Context ──────────────────────────────────────────────────────────────────

interface NetworkContextValue {
  network: Network;
  networkKey: NetworkKey;
  setNetwork: (key: NetworkKey) => void;
  alchemyRpc: (apiKey: string) => string;
}

const NetworkContext = createContext<NetworkContextValue | null>(null);
const STORAGE_KEY = "wallet_network";

export function NetworkProvider({ children }: { children: React.ReactNode }) {
  const [networkKey, setNetworkKey] = useState<NetworkKey>("sepolia");

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((saved) => {
      if (saved === "mainnet" || saved === "sepolia") setNetworkKey(saved);
    });
  }, []);

  const setNetwork = useCallback(async (key: NetworkKey) => {
    setNetworkKey(key);
    await AsyncStorage.setItem(STORAGE_KEY, key);
  }, []);

  const network = NETWORKS[networkKey];
  const alchemyRpc = useCallback(
    (apiKey: string) =>
      `https://${network.alchemySlug}.g.alchemy.com/v2/${apiKey}`,
    [network],
  );

  return (
    <NetworkContext.Provider
      value={{ network, networkKey, setNetwork, alchemyRpc }}
    >
      {children}
    </NetworkContext.Provider>
  );
}

export function useNetwork(): NetworkContextValue {
  const ctx = useContext(NetworkContext);
  if (!ctx) throw new Error("useNetwork must be inside NetworkProvider");
  return ctx;
}
