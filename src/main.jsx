import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";

const root = createRoot(document.getElementById("root"));

// Report errors in the console. Never replace the page: one failed
// animation must not take the whole site down for a visitor.
window.addEventListener("error", (e) => console.error("Runtime error:", e.error || e.message));
window.addEventListener("unhandledrejection", (e) => console.error("Unhandled rejection:", e.reason));

root.render(
  <StrictMode>
    <App />
  </StrictMode>
);
