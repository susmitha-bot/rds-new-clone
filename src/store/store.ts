import { configureStore } from "@reduxjs/toolkit";

export const store = configureStore({
  reducer: {
    // Add slices here as they are created
    // example: exampleSlice: exampleReducer,
  },
});

// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
