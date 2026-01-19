import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

// Suppress browser extension errors (password managers, ad blockers, etc.)
// These are harmless and not related to the application code
const isBrowserExtensionError = (error: Error | string): boolean => {
  const message = typeof error === 'string' ? error : error?.message || '';
  return message.includes('message channel closed') || 
         message.includes('asynchronous response') ||
         message.includes('Extension context invalidated');
};

window.addEventListener('error', (event) => {
  if (isBrowserExtensionError(event.message)) {
    event.preventDefault();
    return false;
  }
});

window.addEventListener('unhandledrejection', (event) => {
  const error = event.reason;
  if (error && isBrowserExtensionError(error)) {
    event.preventDefault();
    return false;
  }
});

createRoot(document.getElementById("root")!).render(<App />);
