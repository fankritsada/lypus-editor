import React, { useState, useEffect } from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { ErrorBoundary } from "./components/ErrorBoundary";

// Loading component for initial render
function LoadingScreen() {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh",
        background: "#1a1a1a",
        color: "#fff",
        fontFamily: "system-ui, sans-serif",
      }}
    >
      <div style={{ textAlign: "center" }}>
        <h2>Text Editor</h2>
        <p>Loading...</p>
      </div>
    </div>
  );
}

// App wrapper with loading state
function AppWrapper() {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    // Small delay to ensure Tauri is ready
    const timer = setTimeout(() => {
      try {
        setIsLoading(false);
      } catch (e) {
        console.error("Failed to initialize app:", e);
        setError(e instanceof Error ? e : new Error(String(e)));
      }
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  if (error) {
    return (
      <div style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh",
        background: "#1a1a1a",
        color: "#ff4444",
        fontFamily: "system-ui, sans-serif",
        padding: "20px",
      }}>
        <div>
          <h2>Failed to start</h2>
          <pre>{error.message}</pre>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return <LoadingScreen />;
  }

  return <App />;
}

const root = document.getElementById("root") as HTMLElement;

// Log startup info for debugging
console.log("Text Editor starting...");
console.log("Environment:", import.meta.env.MODE);
console.log("User Agent:", navigator.userAgent);

ReactDOM.createRoot(root).render(
  <React.StrictMode>
    <ErrorBoundary>
      <AppWrapper />
    </ErrorBoundary>
  </React.StrictMode>,
);
