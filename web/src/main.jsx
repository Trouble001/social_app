import React, { StrictMode } from 'react';
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { store } from "./app/store";
import App from "./app/App";
import "./styles/index.css";
import { ErrorBoundary } from "react-error-boundary";


function ErrorFallback({ error }) {
  return (
    <div style={{ padding: "20px", color: "red" }}>
      <h2>Something went wrong:</h2>
      <pre style={{ whiteSpace: "pre-wrap" }}>{error.message}</pre>
    </div>
  );
}


createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Provider store={store}>
      <ErrorBoundary FallbackComponent={ErrorFallback}>
        <App />
      </ErrorBoundary>
    </Provider>
  </StrictMode>
);