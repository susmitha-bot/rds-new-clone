import { configureStore, combineReducers } from "@reduxjs/toolkit";
import { persistReducer, persistStore, FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER } from "redux-persist";
import storage from "redux-persist/lib/storage";

import companyReducer from "./slices/companyslice";
import bankReducer from "./slices/bankslice";
import customerReducer from "./slices/customerSlice";
import employeeReducer from "./slices/employeeslice";
import currencyReducer from "./slices/currencyslice";
import rolesReducer from "./slices/rolesSlice";
import vendorReducer from "./slices/vendorslice";
import projectReducer from "./slices/projectSlice";
import microsoftTeamReducer from "./slices/microsoftTeamSlice";
import scopeReducer from "./slices/scopeSlice";
import subscopeReducer from "./slices/subscopeSlice";
import purchaseOrderReducer from "./slices/purchaseOrderSlice";
import specificationReducer from "./slices/specificationSlice";
import assetReducer from "./slices/assetSlice";
import authReducer from "./slices/authSlice";
import analyticsReducer from "./slices/analyticsSlice";
import invoiceReducer from "./slices/invoiceSlice";
import dashboardReducer from "./slices/dashboardSlice";
import permissionReducer from "./slices/permissionSlice";
import activityReducer from "./slices/activitySlice";
import staffProjectReducer from "./slices/staffProjectSlice";
import staffScopeReducer from "./slices/staffScopeSlice";
import staffSubscopeReducer from "./slices/staffSubscopeSlice";
import staffActivityReducer from "./slices/staffActivitySlice";
import staffActivityClaimReducer from "./slices/staffActivityClaimSlice";
import staffTechnicalUpdateReducer from "./slices/staffTechnicalUpdateSlice";


const authPersistConfig = {
  key: "auth",
  storage,
  whitelist: ["user", "token"],
};

const rootReducer = combineReducers({
  auth: persistReducer(authPersistConfig, authReducer),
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
  subscope: subscopeReducer,
  purchaseOrder: purchaseOrderReducer,
  specification: specificationReducer,
  asset: assetReducer,
  analytics: analyticsReducer,
  invoice: invoiceReducer,
  dashboard: dashboardReducer,
  permission: permissionReducer,
  activity: activityReducer,
  staffProject: staffProjectReducer,
  staffScope: staffScopeReducer,
  staffSubscope: staffSubscopeReducer,
  staffActivityClaim: staffActivityClaimReducer,
  staffTechnicalUpdate: staffTechnicalUpdateReducer,
  staffActivity: staffActivityReducer,
});

export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
