import { ethers } from "ethers";

import {
    ALCHEMY_RPC,
    COINGECKO_BASE,
    SUPPORTED_TOKENS,
} from "@/constants/wallet";
import { Token } from "@/types";

// ─── Precios via CoinGecko (sin API key) ──────────────────────────────────────

async function fetchPrices(): Promise<
  Record<string, { usd: number; usd_24h_change: number }>
> {
  const ids = SUPPORTED_TOKENS.map((t) => t.coingeckoId).join(",");
  const res = await fetch(
    `${COINGECKO_BASE}/simple/price?ids=${ids}&vs_currencies=usd&include_24hr_change=true`,
  );
  if (!res.ok) throw new Error("CoinGecko error");
  return res.json();
}

// ─── Balances via Alchemy ─────────────────────────────────────────────────────

export async function getTokenBalances(address: string): Promise<Token[]> {
  const provider = new ethers.JsonRpcProvider(ALCHEMY_RPC);
  const prices = await fetchPrices();

  const tokens: Token[] = [];

  for (const t of SUPPORTED_TOKENS) {
    try {
      let rawBalance: bigint;

      if (t.symbol === "ETH") {
        rawBalance = await provider.getBalance(address);
      } else {
        // ABI mínimo para balanceOf de ERC-20
        const erc20 = new ethers.Contract(
          t.contractAddress,
          ["function balanceOf(address) view returns (uint256)"],
          provider,
        );
        rawBalance = await erc20.balanceOf(address);
      }

      const balance = ethers.formatUnits(rawBalance, t.decimals);
      const priceData = prices[t.coingeckoId];
      const priceUSD = priceData?.usd ?? 0;
      const change24h = priceData?.usd_24h_change ?? 0;
      const balanceUSD = parseFloat(balance) * priceUSD;

      tokens.push({
        symbol: t.symbol,
        name: t.name,
        contractAddress: t.contractAddress,
        decimals: t.decimals,
        balance: rawBalance.toString(),
        balanceUSD,
        priceUSD,
        change24h,
      });
    } catch (e) {
      console.warn(`Error fetching ${t.symbol}:`, e);
    }
  }

  return tokens;
}
