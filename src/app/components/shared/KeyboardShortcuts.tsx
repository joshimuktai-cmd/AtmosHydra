/**
 * KeyboardShortcuts — Help modal showing all available keyboard shortcuts.
 *
 * Triggered by pressing "?" from any page.
 * All styling: CSS variables from theme.css. Typography: Figtree only. 4px grid.
 */

import React from "react";
import { X } from "lucide-react";

const FG = "'Figtree', sans-serif";

interface ShortcutGroup {
  title: string;
  shortcuts: { keys: string[]; description: string }[];
}

const SHORTCUT_GROUPS: ShortcutGroup[] = [
  {
    title: "Global",
    shortcuts: [
      { keys: ["⌘", "K"], description: "Open command palette" },
      { keys: ["Esc"], description: "Close drawer / palette / panel" },
      { keys: ["?"], description: "Show keyboard shortcuts" },
    ],
  },
  {
    title: "Tables",
    shortcuts: [
      { keys: ["↑", "↓"], description: "Navigate rows" },
      { keys: ["Enter"], description: "Open selected row detail" },
      { keys: ["⌘", "A"], description: "Select / deselect all rows" },
      { keys: ["Space"], description: "Toggle row selection" },
    ],
  },
  {
    title: "Navigation",
    shortcuts: [
      { keys: ["G", "D"], description: "Go to Dashboard" },
      { keys: ["G", "M"], description: "Go to Map" },
      { keys: ["G", "I"], description: "Go to Reports" },
      { keys: ["G", "T"], description: "Go to Missions" },
      { keys: ["G", "C"], description: "Go to Catalogue" },
    ],
  },
  {
    title: "Map",
    shortcuts: [
      { keys: ["+", "−"], description: "Zoom in / out" },
      { keys: ["L"], description: "Toggle layers panel" },
      { keys: ["T"], description: "Toggle timeline" },
      { keys: ["N"], description: "Toggle notifications panel" },
    ],
  },
];

export function KeyboardShortcuts({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 flex items-center justify-center"
      style={{ zIndex: 100, fontFamily: FG }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0"
        style={{ backgroundColor: "var(--backdrop-heavy)" }}
      />

      {/* Dialog */}
      <div
        style={{
          position: "relative",
          width: 520,
          maxHeight: "80vh",
          backgroundColor: "var(--card)",
          borderRadius: "var(--radius-card)",
          boxShadow: "var(--elevation-md), 0 0 0 1px var(--border)",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between"
          style={{
            padding: "var(--space-4) var(--space-5)",
            borderBottom: "1px solid var(--border)",
          }}
        >
          <span
            style={{
              fontSize: "var(--text-base)",
              fontWeight: 600,
              color: "var(--foreground)",
              fontFamily: FG,
            }}
          >
            Keyboard Shortcuts
          </span>
          <button
            onClick={onClose}
            style={{
              border: "none",
              background: "none",
              cursor: "pointer",
              padding: "var(--space-1)",
              borderRadius: "var(--radius)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "var(--muted-foreground)",
            }}
          >
            <X style={{ width: 16, height: 16 }} />
          </button>
        </div>

        {/* Content */}
        <div
          className="flex-1 overflow-y-auto"
          style={{ padding: "var(--space-4) var(--space-5)" }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-5)" }}>
            {SHORTCUT_GROUPS.map((group) => (
              <div key={group.title}>
                <div
                  style={{
                    fontSize: "var(--text-xs)",
                    fontWeight: 600,
                    color: "var(--foreground)",
                    fontFamily: FG,
                    textTransform: "uppercase",
                    letterSpacing: "0.04em",
                    marginBottom: "var(--space-2)",
                  }}
                >
                  {group.title}
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-1)" }}>
                  {group.shortcuts.map((s) => (
                    <div
                      key={s.description}
                      className="flex items-center justify-between"
                      style={{
                        padding: "var(--space-2) var(--space-3)",
                        borderRadius: "var(--radius)",
                      }}
                    >
                      <span
                        style={{
                          fontSize: "var(--text-sm)",
                          color: "var(--foreground)",
                          fontFamily: FG,
                        }}
                      >
                        {s.description}
                      </span>
                      <div className="flex items-center" style={{ gap: "var(--space-1)" }}>
                        {s.keys.map((key, i) => (
                          <span
                            key={i}
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              justifyContent: "center",
                              minWidth: 24,
                              height: 24,
                              padding: "0 var(--space-2)",
                              borderRadius: "var(--radius)",
                              backgroundColor: "var(--muted)",
                              border: "1px solid var(--border)",
                              fontSize: "var(--text-2xs)",
                              fontFamily: FG,
                              fontWeight: 500,
                              color: "var(--foreground)",
                              lineHeight: 1,
                            }}
                          >
                            {key}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}