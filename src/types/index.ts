export interface Token {
  symbol: string;
  name: string;
  contractAddress: string;
  decimals: number;
  balance: string;
  balanceUSD: number;
  priceUSD: number;
  change24h: number;
  logoUrl?: string;
}

export interface Transaction {
  hash: string;
  type: "send" | "receive" | "swap" | "contract";
  from: string;
  to: string;
  value: string;
  valueUSD: number;
  timestamp: number;
  status: "confirmed" | "pending" | "failed";
  tokenSymbol?: string;
  gasUsed?: string;
  gasPriceGwei?: string;
}

export type RootRoutes = {
  "/": undefined;
  "/send": { prefilledAddress?: string };
  "/receive": undefined;
  "/history": undefined;
  "/token/[symbol]": { symbol: string };
};
