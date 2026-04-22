import { configureStore } from "@reduxjs/toolkit";
import companyReducer from "./slices/companyslice";
import bankReducer from "./slices/bankslice";
import customerReducer from "./slices/customerSlice";
import employeeReducer from "./slices/employeeslice";

import currencyReducer from "./slices/currencyslice";
import rolesReducer from "./slices/rolesSlice";

import vendorReducer from "./slices/vendorslice"
import projectReducer from "./slices/projectSlice";
import microsoftTeamReducer from "./slices/microsoftTeamSlice";
import scopeReducer from "./slices/scopeSlice";
import purchaseOrderReducer from "./slices/purchaseOrderSlice";
import specificationReducer from "./slices/specificationSlice";

export const store = configureStore({
  reducer: {
    company: companyReducer,
    bank: bankReducer,
    customer: customerReducer,
    vendor: vendorReducer,
    currency: currencyReducer,
    roles: rolesReducer,
    project: projectReducer,
    microsoftTeam: microsoftTeamReducer,
    employee: employeeReducer,
    scope: scopeReducer,
    purchaseOrder: purchaseOrderReducer,
    specification: specificationReducer,
    // Add slices here as they are created
    // example: exampleSlice: exampleReducer,
  },
});

// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
