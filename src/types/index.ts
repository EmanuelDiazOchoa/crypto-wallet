// ─── Wallet ───────────────────────────────────────────────────────────────────

export interface Token {
  symbol: string;
  name: string;
  contractAddress: string;
  decimals: number;
  balance: string; // cantidad en unidades del token
  balanceUSD: number;
  priceUSD: number;
  change24h: number; // porcentaje: 2.31 → +2.31%
  logoUrl?: string;
}

export interface Transaction {
  hash: string;
  type: "send" | "receive" | "swap" | "contract";
  from: string;
  to: string;
  value: string; // en ETH
  valueUSD: number;
  timestamp: number; // Unix ms
  status: "confirmed" | "pending" | "failed";
  tokenSymbol?: string;
  gasUsed?: string;
  gasPriceGwei?: string;
}

// ─── Navegación (expo-router tipado) ─────────────────────────────────────────

export type RootRoutes = {
  "/": undefined;
  "/send": { prefilledAddress?: string };
  "/receive": undefined;
  "/history": undefined;
  "/token/[symbol]": { symbol: string };
};
