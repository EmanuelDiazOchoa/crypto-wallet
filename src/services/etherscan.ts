import { ETHERSCAN_BASE, ETHERSCAN_KEY } from "@/constants/wallet";
import { Transaction } from "@/types";

// ─── Transacciones via Etherscan ───────────────────────────────────────────────

export async function getTransactions(address: string): Promise<Transaction[]> {
  try {
    const url = `${ETHERSCAN_BASE}?module=account&action=txlist&address=${address}&startblock=0&endblock=99999999&sort=desc&apikey=${ETHERSCAN_KEY}`;
    const res = await fetch(url);
    const data = await res.json();

    if (data.status !== "1" || !Array.isArray(data.result)) return [];

    return data.result.slice(0, 20).map(
      (tx: any): Transaction => ({
        hash: tx.hash,
        type:
          tx.from.toLowerCase() === address.toLowerCase() ? "send" : "receive",
        from: tx.from,
        to: tx.to,
        value: tx.value, // en wei
        valueUSD: 0, // se puede enriquecer con precio histórico
        timestamp: parseInt(tx.timeStamp) * 1000,
        status: tx.isError === "0" ? "confirmed" : "failed",
        gasUsed: tx.gasUsed,
        gasPriceGwei: (parseInt(tx.gasPrice) / 1e9).toFixed(1),
      }),
    );
  } catch (e) {
    console.warn("getTransactions error:", e);
    return [];
  }
}
