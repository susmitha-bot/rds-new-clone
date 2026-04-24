import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { Provider } from "react-redux"
import { PersistGate } from "redux-persist/integration/react"
import { store, persistor } from "./store/store"

import "./index.css"
import App from "./App.tsx"
import { BrowserRouter } from "react-router-dom"
import { Toaster } from "sonner"

createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <StrictMode>
          <Toaster
            toastOptions={{
              classNames: {
                toast: "bg-white text-slate-900 border border-slate-200 shadow-md",
                title: "text-slate-900 font-semibold",
                description: "text-slate-500",
                error: " !border-[#f06569] !text-[#f06569] [&_[data-title]]:!text-[f06569] [&_[data-description]]:!text-[#f06569]",
                success: "!bg-white !border-[#44a69d] !text-[#44a69d]",
              }
            }}
          />
          <App />
        </StrictMode>
      </PersistGate>
    </Provider>
  </BrowserRouter>
)
