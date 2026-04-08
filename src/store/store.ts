import { configureStore } from "@reduxjs/toolkit";
import companyReducer from "./slices/companyslice";
import bankReducer from "./slices/bankslice";
import customerSlice from "./slices/customerSlice";
import employeeReducer from "./slices/employeeslice";

import currencyReducer from "./slices/currencyslice";
import rolesReducer from "./slices/rolesSlice";

import vendorReducer from "./slices/vendorslice"
export const store = configureStore({
  reducer: {
    company: companyReducer,
    bank: bankReducer,
    customer: customerSlice,
    vendor: vendorReducer,
    currency: currencyReducer,
    roles: rolesReducer,
    employee: employeeReducer,
    // Add slices here as they are created
    // example: exampleSlice: exampleReducer,
  },
});

// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
