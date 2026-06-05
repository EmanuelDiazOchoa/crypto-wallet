import { ETHERSCAN_KEY } from "@/constants/wallet";
import { Transaction } from "@/types";

export async function getTransactions(
  address: string,
  chainId: string = "11155111", // Sepolia
): Promise<Transaction[]> {
  try {
    const url =
      `https://api.etherscan.io/v2/api` +
      `?chainid=${chainId}` +
      `&module=account` +
      `&action=txlist` +
      `&address=${address}` +
      `&startblock=0` +
      `&endblock=99999999` +
      `&sort=desc` +
      `&apikey=${ETHERSCAN_KEY}`;

    const res = await fetch(url);
    const data = await res.json();

    if (!Array.isArray(data.result)) {
      return [];
    }

    return data.result.slice(0, 20).map(
      (tx: any): Transaction => ({
        hash: tx.hash,
        type:
          tx.from.toLowerCase() === address.toLowerCase() ? "send" : "receive",
        from: tx.from,
        to: tx.to,
        value: tx.value,
        valueUSD: 0,
        timestamp: Number(tx.timeStamp) * 1000,
        status: tx.isError === "0" ? "confirmed" : "failed",
        gasUsed: tx.gasUsed,
        gasPriceGwei: (Number(tx.gasPrice) / 1e9).toFixed(1),
      }),
    );
  } catch (e) {
    console.warn("getTransactions error:", e);
    return [];
  }
}
