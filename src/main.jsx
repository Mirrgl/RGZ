import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
async function loadApp() {
  if (import.meta.env.VITE_APP_MODE === "admin") {
    const module = await import("./apps/admin/AdminApp.jsx");
    return module.default;
  }
  const module = await import("./apps/site/SiteApp.jsx");
  return module.default;
}
const App = await loadApp();
createRoot(document.getElementById("root")).render(<StrictMode>
    <App />
  </StrictMode>);