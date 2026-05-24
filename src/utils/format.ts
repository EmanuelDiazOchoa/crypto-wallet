// ─── Direcciones ──────────────────────────────────────────────────────────────

export const shortAddress = (addr: string, chars = 4): string =>
  `${addr.slice(0, chars + 2)}…${addr.slice(-chars)}`;
// '0x3f4a…b7c2'

// ─── Dinero ───────────────────────────────────────────────────────────────────

export const formatUSD = (value: number): string =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);
// 12847.32 → '$12,847.32'

export const formatTokenAmount = (amount: string, decimals: number): string => {
  const value = parseFloat(amount) / Math.pow(10, decimals);
  if (value === 0) return "0";
  if (value < 0.0001) return "<0.0001";
  if (value < 1) return value.toFixed(6);
  return value.toLocaleString("en-US", { maximumFractionDigits: 4 });
};
// '3420000000000000000' + 18 → '3.42'

export const formatChange = (pct: number): string => {
  const sign = pct >= 0 ? "+" : "";
  return `${sign}${pct.toFixed(2)}%`;
};
// 2.31 → '+2.31%'

// ─── Fechas ───────────────────────────────────────────────────────────────────

export const formatTxDate = (timestamp: number): string => {
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / 60_000);
  const diffH = Math.floor(diffMs / 3_600_000);

  if (diffMin < 1) return "Hace un momento";
  if (diffMin < 60) return `Hace ${diffMin} min`;
  if (diffH < 24) return `Hace ${diffH}h`;

  const isToday = date.toDateString() === now.toDateString();
  if (isToday)
    return `Hoy, ${date.toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" })}`;

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (date.toDateString() === yesterday.toDateString())
    return `Ayer, ${date.toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" })}`;

  return date.toLocaleDateString("es-AR", { day: "numeric", month: "short" });
};

// ─── Gas ──────────────────────────────────────────────────────────────────────

export const formatGwei = (gwei: string): string =>
  `${parseFloat(gwei).toFixed(1)} Gwei`;
