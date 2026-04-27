import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { ConvexProvider, ConvexReactClient } from "convex/react";
import { Toaster } from "sonner";
import App from "./App";
import "./styles/globals.css";

const convexUrl = import.meta.env.VITE_CONVEX_URL as string | undefined;
const convex = convexUrl ? new ConvexReactClient(convexUrl) : null;

function Root() {
  if (!convex) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-ink-50">
        <div className="max-w-md card p-8 text-center">
          <h3 className="mb-3">Connect Convex</h3>
          <p className="text-ink-500 mb-4">
            Set <code className="bg-ink-100 px-1.5 py-0.5 rounded">VITE_CONVEX_URL</code> in <code>.env</code> then restart dev server.
          </p>
          <pre className="bg-ink-900 text-brand-red text-xs rounded-xl p-3 text-left">npx convex dev</pre>
        </div>
      </div>
    );
  }
  return (
    <ConvexProvider client={convex}>
      <BrowserRouter>
        <App />
        <Toaster position="top-center" richColors closeButton />
      </BrowserRouter>
    </ConvexProvider>
  );
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <Root />
  </React.StrictMode>,
);
