import React, { createContext, useContext, useState, useCallback } from "react";

// ===== TYPES =====
export type DrawerSize = "compact" | "default" | "wide";
export type DrawerContentType =
  | "mission-detail"
  | "threat-detail"
  | "intel-detail"
  | "asset-detail"
  | "catalogue-asset"
  | "report-detail"
  | "aar-detail"
  | "comms-detail"
  | "task-detail"
  | "zone-detail"
  | "ruleset-editor"
  | "atmos-report-detail"
  | "create-mission"
  | "observation-detail"
  | "trace-detail"
  | "enemy-detail"
  | "target-detail"
  | "create-asset"
  | "create-target"
  | null;

export interface DrawerState {
  isOpen: boolean;
  contentType: DrawerContentType;
  size: DrawerSize;
  entityId: string | null;
  hasUnsavedChanges: boolean;
}

interface DrawerContextValue {
  drawer: DrawerState;
  openDrawer: (type: DrawerContentType, entityId?: string, size?: DrawerSize) => void;
  closeDrawer: (force?: boolean) => void;
  setSize: (size: DrawerSize) => void;
  setUnsavedChanges: (dirty: boolean) => void;
  confirmClose: boolean;
  setConfirmClose: (v: boolean) => void;
  dismissConfirm: () => void;
  forceClose: () => void;
}

const DrawerContext = createContext<DrawerContextValue | null>(null);

export function DrawerProvider({ children }: { children: React.ReactNode }) {
  const [drawer, setDrawer] = useState<DrawerState>({
    isOpen: false,
    contentType: null,
    size: "default",
    entityId: null,
    hasUnsavedChanges: false,
  });
  const [confirmClose, setConfirmClose] = useState(false);

  const openDrawer = useCallback(
    (type: DrawerContentType, entityId?: string, size?: DrawerSize) => {
      setDrawer({
        isOpen: true,
        contentType: type,
        size: size || "default",
        entityId: entityId || null,
        hasUnsavedChanges: false,
      });
      setConfirmClose(false);
    },
    []
  );

  const closeDrawer = useCallback(
    (force?: boolean) => {
      if (!force && drawer.hasUnsavedChanges) {
        setConfirmClose(true);
        return;
      }
      setDrawer((prev) => ({
        ...prev,
        isOpen: false,
        hasUnsavedChanges: false,
      }));
      setConfirmClose(false);
      // Clear content after animation
      setTimeout(() => {
        setDrawer((prev) => ({
          ...prev,
          contentType: null,
          entityId: null,
        }));
      }, 300);
    },
    [drawer.hasUnsavedChanges]
  );

  const forceClose = useCallback(() => {
    setDrawer({
      isOpen: false,
      contentType: null,
      size: "default",
      entityId: null,
      hasUnsavedChanges: false,
    });
    setConfirmClose(false);
  }, []);

  const dismissConfirm = useCallback(() => setConfirmClose(false), []);

  const setSize = useCallback((size: DrawerSize) => {
    setDrawer((prev) => ({ ...prev, size }));
  }, []);

  const setUnsavedChanges = useCallback((dirty: boolean) => {
    setDrawer((prev) => ({ ...prev, hasUnsavedChanges: dirty }));
  }, []);

  return (
    <DrawerContext.Provider
      value={{
        drawer,
        openDrawer,
        closeDrawer,
        setSize,
        setUnsavedChanges,
        confirmClose,
        setConfirmClose,
        dismissConfirm,
        forceClose,
      }}
    >
      {children}
    </DrawerContext.Provider>
  );
}

export function useDrawer() {
  const ctx = useContext(DrawerContext);
  if (!ctx) throw new Error("useDrawer must be used inside DrawerProvider");
  return ctx;
}