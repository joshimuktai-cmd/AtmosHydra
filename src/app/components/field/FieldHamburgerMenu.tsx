/**
 * FieldHamburgerMenu — slide-in drawer from the left.
 * Items: Profile, Simulator, My Assets, Settings.
 */
import React, { useEffect } from "react";
import { useNavigate } from "react-router";
import { X, User, Radio, Cpu, Settings, ChevronRight, LogOut } from "lucide-react";
import { FONT_FAM, TEXT_DARK, TEXT_MUTED, BRAND_BLUE, WHITE } from "./field-style";

interface Props {
  open: boolean;
  onClose: () => void;
}

interface MenuItem {
  icon: React.ReactNode;
  label: string;
  sub?: string;
  path?: string;
  dividerAfter?: boolean;
}

const ITEMS: MenuItem[] = [
  {
    icon: <User style={{ width: 20, height: 20 }} />,
    label: "Profile",
    sub: "OP-07 Sgt. Raghav",
    path: "/field/profile",
  },
  {
    icon: <Radio style={{ width: 20, height: 20 }} />,
    label: "Simulator",
    sub: "Threat & scenario playback",
    path: "/field",          // placeholder — keep entry only
    dividerAfter: true,
  },
  {
    icon: <Cpu style={{ width: 20, height: 20 }} />,
    label: "My Assets",
    sub: "Assigned equipment & status",
    path: "/field",          // placeholder
  },
  {
    icon: <Settings style={{ width: 20, height: 20 }} />,
    label: "Settings",
    sub: "App preferences & comms",
    path: "/field",          // placeholder
    dividerAfter: true,
  },
];

export function FieldHamburgerMenu({ open, onClose }: Props) {
  const nav = useNavigate();

  // Lock body scroll while open
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  function go(path?: string) {
    onClose();
    if (path) nav(path);
  }

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: "fixed",
          inset: 0,
          backgroundColor: "rgba(26,22,64,0.45)",
          zIndex: 200,
          opacity: open ? 1 : 0,
          pointerEvents: open ? "auto" : "none",
          transition: "opacity 240ms ease",
        }}
      />

      {/* Drawer panel */}
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          bottom: 0,
          width: 300,
          maxWidth: "82vw",
          backgroundColor: WHITE,
          zIndex: 201,
          display: "flex",
          flexDirection: "column",
          transform: open ? "translateX(0)" : "translateX(-100%)",
          transition: "transform 260ms cubic-bezier(0.4,0,0.2,1)",
          boxShadow: "4px 0 32px rgba(26,22,64,0.14)",
        }}
      >
        {/* ── Drawer header ── */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "20px 20px 16px",
            borderBottom: "1px solid #EFEEF3",
            flexShrink: 0,
          }}
        >
          <div style={{ fontFamily: FONT_FAM }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: TEXT_MUTED, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 4 }}>
              Atmos Field
            </div>
            <div style={{ fontSize: 20, fontWeight: 800, color: TEXT_DARK, letterSpacing: "-0.01em" }}>
              Menu
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              border: "none", background: "none", padding: 8,
              cursor: "pointer", display: "flex",
              color: TEXT_MUTED,
              borderRadius: 6,
            }}
            aria-label="Close menu"
          >
            <X style={{ width: 22, height: 22 }} />
          </button>
        </div>

        {/* ── Avatar strip ── */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: "16px 20px",
            backgroundColor: `${BRAND_BLUE}08`,
            borderBottom: "1px solid #EFEEF3",
            flexShrink: 0,
          }}
        >
          <div
            style={{
              width: 44, height: 44, borderRadius: "50%",
              backgroundColor: BRAND_BLUE,
              display: "flex", alignItems: "center", justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <User style={{ width: 22, height: 22, color: WHITE }} />
          </div>
          <div style={{ fontFamily: FONT_FAM }}>
            <div style={{ fontSize: 16, fontWeight: 700, color: TEXT_DARK }}>Sgt. Raghav</div>
            <div style={{ fontSize: 12, fontWeight: 600, color: TEXT_MUTED }}>OP-07 · C-UAS Operator</div>
          </div>
        </div>

        {/* ── Menu items ── */}
        <nav style={{ flex: 1, overflowY: "auto", padding: "8px 0" }}>
          {ITEMS.map(item => (
            <React.Fragment key={item.label}>
              <button
                onClick={() => go(item.path)}
                style={{
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  gap: 16,
                  padding: "16px 20px",
                  border: "none",
                  background: "none",
                  cursor: "pointer",
                  textAlign: "left",
                  fontFamily: FONT_FAM,
                }}
              >
                {/* Icon box */}
                <div
                  style={{
                    width: 40, height: 40, borderRadius: 10,
                    backgroundColor: `${BRAND_BLUE}10`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    color: BRAND_BLUE,
                    flexShrink: 0,
                  }}
                >
                  {item.icon}
                </div>

                {/* Label + sub */}
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 16, fontWeight: 700, color: TEXT_DARK }}>{item.label}</div>
                  {item.sub && (
                    <div style={{ fontSize: 12, fontWeight: 500, color: TEXT_MUTED, marginTop: 4 }}>{item.sub}</div>
                  )}
                </div>

                <ChevronRight style={{ width: 16, height: 16, color: TEXT_MUTED, flexShrink: 0 }} />
              </button>

              {item.dividerAfter && (
                <div style={{ height: 1, backgroundColor: "#EFEEF3", margin: "4px 20px" }} />
              )}
            </React.Fragment>
          ))}
        </nav>

        {/* ── Footer ── */}
        <div style={{ borderTop: "1px solid #EFEEF3", padding: "12px 20px 28px", flexShrink: 0 }}>
          <button
            onClick={onClose}
            style={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "12px 0",
              border: "none",
              background: "none",
              cursor: "pointer",
              fontFamily: FONT_FAM,
            }}
          >
            <div
              style={{
                width: 40, height: 40, borderRadius: 10,
                backgroundColor: "#FFF0EE",
                display: "flex", alignItems: "center", justifyContent: "center",
                color: "#EB5545",
                flexShrink: 0,
              }}
            >
              <LogOut style={{ width: 20, height: 20 }} />
            </div>
            <div style={{ fontSize: 16, fontWeight: 700, color: "#EB5545" }}>Sign Out</div>
          </button>
        </div>
      </div>
    </>
  );
}
