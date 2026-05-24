import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";

import { Token, Transaction } from "@/types";

// ─── State ────────────────────────────────────────────────────────────────────

interface WalletState {
  address: string | null;
  tokens: Token[];
  transactions: Transaction[];
  totalUSD: number;
  loading: boolean;
  error: string | null;
}

const initialState: WalletState = {
  address: null,
  tokens: [],
  transactions: [],
  totalUSD: 0,
  loading: false,
  error: null,
};

// ─── Thunks async ─────────────────────────────────────────────────────────────
// Los services se completan en Fase 2 — por ahora la firma está lista

export const fetchBalances = createAsyncThunk(
  "wallet/fetchBalances",
  async (address: string) => {
    const { getTokenBalances } = await import("@/services/alchemy");
    return getTokenBalances(address);
  },
);

export const fetchTransactions = createAsyncThunk(
  "wallet/fetchTransactions",
  async (address: string) => {
    const { getTransactions } = await import("@/services/etherscan");
    return getTransactions(address);
  },
);

// ─── Slice ────────────────────────────────────────────────────────────────────

const walletSlice = createSlice({
  name: "wallet",
  initialState,
  reducers: {
    setAddress(state, action: PayloadAction<string>) {
      state.address = action.payload;
    },
    clearWallet(state) {
      state.address = null;
      state.tokens = [];
      state.transactions = [];
      state.totalUSD = 0;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBalances.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBalances.fulfilled, (state, action) => {
        state.tokens = action.payload;
        state.totalUSD = action.payload.reduce(
          (sum, t) => sum + t.balanceUSD,
          0,
        );
        state.loading = false;
      })
      .addCase(fetchBalances.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? "Error al cargar balances";
      })
      .addCase(fetchTransactions.fulfilled, (state, action) => {
        state.transactions = action.payload;
      });
  },
});

export const { setAddress, clearWallet } = walletSlice.actions;
export default walletSlice.reducer;
