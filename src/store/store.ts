import { configureStore } from "@reduxjs/toolkit";
import customerSlice from "./slices/customerSlice";


export const store = configureStore({
  reducer: {
    customer:customerSlice
  },
});

// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
