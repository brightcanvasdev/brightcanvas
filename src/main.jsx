import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";

const root = createRoot(document.getElementById("root"));

// Catch any synchronous render errors and show them visibly
window.addEventListener("error", (e) => {
  document.getElementById("root").innerHTML = `
    <div style="background:#000;color:#fff;padding:2rem;font-family:monospace;min-height:100vh">
      <h2 style="color:#f97316;margin-bottom:1rem">Runtime Error</h2>
      <pre style="color:#fca5a5;white-space:pre-wrap;font-size:0.8rem">${e.message}\n\n${e.error?.stack || ""}</pre>
    </div>
  `;
});

window.addEventListener("unhandledrejection", (e) => {
  document.getElementById("root").innerHTML = `
    <div style="background:#000;color:#fff;padding:2rem;font-family:monospace;min-height:100vh">
      <h2 style="color:#f97316;margin-bottom:1rem">Unhandled Promise Rejection</h2>
      <pre style="color:#fca5a5;white-space:pre-wrap;font-size:0.8rem">${e.reason?.message || e.reason}\n\n${e.reason?.stack || ""}</pre>
    </div>
  `;
});

root.render(
  <StrictMode>
    <App />
  </StrictMode>
);
