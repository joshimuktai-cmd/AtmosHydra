import React from "react";
import { RouterProvider } from "react-router";
import { router } from "./routes";
import { DrawerProvider } from "./components/drawers/DrawerContext";
import { RBACProvider } from "./components/shared/RBACContext";
import { OperatorProvider } from "./components/operator/OperatorContext";
import { ScenarioProvider } from "./components/map/ScenarioContext";
import { Toaster } from "sonner";

/* App entry — Atmos Hydra AOS Phase 1 Control Center */

interface EBState { hasError: boolean; error: Error | null }

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  EBState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): EBState {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          className="flex items-center justify-center h-screen w-screen bg-background"
          style={{ fontFamily: "'Figtree', sans-serif" }}
        >
          <div
            className="flex flex-col items-center"
            style={{
              gap: "var(--space-4)",
              padding: "var(--space-8)",
              maxWidth: 480,
              textAlign: "center",
            }}
          >
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: "var(--radius)",
                backgroundColor: "var(--destructive)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "var(--destructive-foreground)",
                fontSize: "var(--text-lg)",
                fontWeight: 600,
              }}
            >
              !
            </div>
            <h3
              style={{
                color: "var(--foreground)",
                fontSize: "var(--text-lg)",
                fontWeight: 600,
                fontFamily: "'Figtree', sans-serif",
                margin: 0,
              }}
            >
              Module Load Error
            </h3>
            <p
              style={{
                color: "var(--muted-foreground)",
                fontSize: "var(--text-sm)",
                fontFamily: "'Figtree', sans-serif",
                margin: 0,
                lineHeight: 1.6,
              }}
            >
              {this.state.error?.message || "A module failed to load."}
            </p>
            <button
              onClick={() => window.location.reload()}
              style={{
                height: 36,
                padding: "0 var(--space-4)",
                backgroundColor: "var(--foreground)",
                color: "var(--background)",
                border: "none",
                borderRadius: "var(--radius-button)",
                fontFamily: "'Figtree', sans-serif",
                fontSize: "var(--text-sm)",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <RBACProvider>
       <OperatorProvider>
        <ScenarioProvider>
        <DrawerProvider>
          <RouterProvider router={router} />
          <Toaster
            position="bottom-right"
            toastOptions={{
              style: {
                fontFamily: "'Figtree', sans-serif",
                fontSize: "var(--text-sm)",
                borderRadius: "var(--radius)",
                border: "1px solid var(--border)",
                boxShadow: "var(--elevation-md)",
              },
            }}
          />
        </DrawerProvider>
        </ScenarioProvider>
       </OperatorProvider>
      </RBACProvider>
    </ErrorBoundary>
  );
}
