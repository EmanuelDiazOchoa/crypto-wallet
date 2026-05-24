import { configureStore } from "@reduxjs/toolkit";

import walletReducer from "./walletSlice";

export const store = configureStore({
  reducer: {
    wallet: walletReducer,
  },
  middleware: (getDefault) =>
    getDefault({
      // ethers usa BigInt que no es serializable por defecto
      serializableCheck: false,
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
