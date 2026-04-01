import { configureStore } from "@reduxjs/toolkit";
import companyReducer from "./slices/companyslice";
import bankReducer from "./slices/bankslice";
import currencyReducer from "./slices/currencyslice";

export const store = configureStore({
  reducer: {
    company: companyReducer,
    bank: bankReducer,
    currency: currencyReducer,
    // Add slices here as they are created
    // example: exampleSlice: exampleReducer,
  },
});

// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
