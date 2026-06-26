import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

const rootEl = document.getElementById("root");
if (!rootEl) {
  document.body.innerHTML =
    '<div style="padding:2rem;font-family:sans-serif">Error: #root element not found.</div>';
} else {
  try {
    createRoot(rootEl).render(<App />);
  } catch (err) {
    rootEl.innerHTML = `<div style="padding:2rem;font-family:sans-serif;color:#b91c1c">
      <h2 style="margin:0 0 1rem">Something went wrong</h2>
      <pre style="font-size:0.8rem;white-space:pre-wrap">${String(err)}</pre>
      <button onclick="location.reload()" style="margin-top:1rem;padding:0.5rem 1.5rem;background:#111;color:#fff;border:none;cursor:pointer">Reload</button>
    </div>`;
  }
}
