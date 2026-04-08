import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { Provider } from "react-redux"
import { store } from "./store/store"

import "./index.css"
import App from "./App.tsx"
import { BrowserRouter } from "react-router-dom"
import { Toaster } from "sonner"

createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <Provider store={store}>
      <StrictMode>
        <Toaster
          toastOptions={{
            classNames: {
              toast: "bg-white text-slate-900 border border-slate-200 shadow-md",
              title: "text-slate-900 font-semibold",
              description: "text-slate-500",
              error: " !border-[#e9a6a8] !text-[#e9a6a8] [&_[data-title]]:!text-[e9a6a8] [&_[data-description]]:!text-[#e9a6a8]",
              success: "!bg-white !border-[#91d5cf] !text-[#91d5cf]",
            }
          }}
        />
        <App />
      </StrictMode>
    </Provider>
  </BrowserRouter>
)
