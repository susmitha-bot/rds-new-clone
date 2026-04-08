import { configureStore } from "@reduxjs/toolkit";
import companyReducer from "./slices/companyslice";
import bankReducer from "./slices/bankslice";
import customerSlice from "./slices/customerSlice";

import currencyReducer from "./slices/currencyslice";

import vendorReducer from "./slices/vendorslice"
import projectReducer from "./slices/projectSlice";
import microsoftTeamReducer from "./slices/microsoftTeamSlice";

export const store = configureStore({
  reducer: {
    company: companyReducer,
    bank: bankReducer,
    customer: customerSlice,
    vendor: vendorReducer,
    currency: currencyReducer,
    project: projectReducer,
    microsoftTeam: microsoftTeamReducer,
    // Add slices here as they are created
    // example: exampleSlice: exampleReducer,
  },
});

// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
