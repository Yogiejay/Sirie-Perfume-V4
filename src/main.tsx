import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import App from "./App";
import "./index.css";

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 300_000, retry: 2, refetchOnWindowFocus: false } },
});

class RootErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) { super(props); this.state = { hasError: false }; }
  static getDerivedStateFromError() { return { hasError: true }; }
  componentDidCatch(e: Error, i: React.ErrorInfo) { console.error("[Sirie Error]", e, i); }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",background:"#F5F0E8",fontFamily:"Jost,sans-serif",textAlign:"center",padding:"2rem" }}>
          <div>
            <h1 style={{ fontFamily:"Cormorant Garamond,serif",fontSize:"2.5rem",fontWeight:300,marginBottom:"1rem" }}>Something went wrong</h1>
            <p style={{ color:"rgba(26,20,16,0.6)",marginBottom:"2rem" }}>Please refresh the page to continue.</p>
            <button onClick={() => window.location.reload()} style={{ background:"#1A1410",color:"#F5F0E8",border:"none",padding:"0 2rem",height:"3rem",cursor:"pointer",letterSpacing:"0.2em",fontSize:"11px",textTransform:"uppercase" }}>
              Refresh Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <RootErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </QueryClientProvider>
    </RootErrorBoundary>
  </React.StrictMode>
);
