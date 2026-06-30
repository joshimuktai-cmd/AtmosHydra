/**
 * LauncherPage — Atmos suite entry point.
 *
 * Standalone page (no AppLayout). Presents the four products as full
 * hero cards. Each card routes to its product home:
 *
 *   Atmos Web    → /map           (command-centre operator surface)
 *   Atmos Bridge → /atmos-bridge  (edge sensor bridge)
 *   Atmos QR     → /bridge        (one-way QR transfer cell)
 *   Atmos Eye    → /eye           (field reporter mobile-web)
 */

import React from "react";
import { Link } from "react-router";
import {
  Monitor, Cable, Smartphone, ArrowRight, ShieldCheck, Server,
} from "lucide-react";

const FG = "'Figtree', sans-serif";

interface Product {
  id: "web" | "bridge" | "eye";
  name: string;
  tagline: string;
  body: string;
  path: string;
  accent: string;
  accentSecondary: string;
  Icon: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
}

const PRODUCTS: Product[] = [
  {
    id: "web",
    name: "Atmos Web",
    tagline: "Command centre",
    body: "Live RASP, threat evaluation, C-UAS task queue, reports + audit. The army-side operator surface.",
    path: "/map",
    accent: "#3b82f6",
    accentSecondary: "#1d4ed8",
    Icon: Monitor,
  },
  {
    id: "bridge-edge",
    name: "Atmos Bridge",
    tagline: "Sensor bridge",
    body: "Edge bridge for fielded sensors. Shows the local server link and every sensor wired into this bridge — receive + forward status, live data, and side-panel diagnostics.",
    path: "/atmos-bridge",
    accent: "#a855f7",
    accentSecondary: "#7e22ce",
    Icon: Server,
  },
  {
    id: "bridge",
    name: "Atmos QR",
    tagline: "Air-gap transfer",
    body: "One-way QR transfer between the civilian and army networks. Sender and receiver cells with strict no-return-path.",
    path: "/bridge",
    accent: "#f97316",
    accentSecondary: "#c2410c",
    Icon: Cable,
  },
  {
    id: "eye",
    name: "Atmos Eye",
    tagline: "Field reporter",
    body: "Mobile-web for trusted reporters in theatre. Capture UAS sightings, attach evidence, queue safely offline.",
    path: "/eye",
    accent: "#0ea5e9",
    accentSecondary: "#0369a1",
    Icon: Smartphone,
  },
];

export function LauncherPage() {
  return (
    <div style={{
      minHeight: "100vh",
      backgroundColor: "#070b14",
      fontFamily: FG, color: "#f1f5f9",
      display: "flex", flexDirection: "column",
      backgroundImage:
        "radial-gradient(800px circle at 20% 10%, rgba(59,130,246,0.10), transparent 60%), " +
        "radial-gradient(700px circle at 85% 80%, rgba(249,115,22,0.08), transparent 60%), " +
        "radial-gradient(600px circle at 45% 95%, rgba(14,165,233,0.10), transparent 60%)",
    }}>
      {/* Brand strip */}
      <div style={{
        padding: "28px 36px 12px",
        display: "flex", alignItems: "center", gap: 12,
      }}>
        <div style={{
          width: 36, height: 36, borderRadius: 9,
          backgroundColor: "rgba(255,255,255,0.10)",
          border: "1px solid rgba(255,255,255,0.18)",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <ShieldCheck size={18} color="#f1f5f9" />
        </div>
        <div>
          <div style={{ fontSize: 20, fontWeight: 800, letterSpacing: 1.3, textTransform: "uppercase" }}>
            Atmos Hydra
          </div>
          <div style={{ fontSize: 12, color: "rgba(241,245,249,0.65)", letterSpacing: 0.4 }}>
            Airspace Operating System · Pilot Suite
          </div>
        </div>
      </div>

      {/* Hero copy */}
      <div style={{
        padding: "48px 36px 28px",
        maxWidth: 920,
      }}>
        <h1 style={{
          margin: 0,
          fontSize: 40, fontWeight: 800, letterSpacing: -0.6,
          lineHeight: 1.08, color: "#fff",
        }}>
          Choose a product to launch.
        </h1>
        <p style={{
          margin: "12px 0 0",
          fontSize: 16, color: "rgba(241,245,249,0.7)", lineHeight: 1.55,
          maxWidth: 640,
        }}>
          The Atmos suite is three products operating across the air gap.
          Pick the surface you're working on — each opens in its own chrome and you can return here at any time.
        </p>
      </div>

      {/* Product cards */}
      <div style={{
        flex: 1,
        padding: "12px 36px 36px",
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
        gap: 24, alignContent: "start",
        maxWidth: 1320, width: "100%", margin: "0 auto",
      }}>
        {PRODUCTS.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>

      {/* Footer hint */}
      <div style={{
        padding: "16px 36px 28px",
        fontSize: 12, color: "rgba(241,245,249,0.45)", letterSpacing: 0.3,
        textAlign: "center",
      }}>
        Atmos Web · Atmos QR · Atmos Eye · Phase 1 pilot
      </div>
    </div>
  );
}

function ProductCard({ product }: { product: Product }) {
  return (
    <Link to={product.path}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translateY(-3px)";
        e.currentTarget.style.boxShadow = `0 22px 50px ${product.accent}30, 0 0 0 1px ${product.accent}80`;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.boxShadow = "0 8px 24px rgba(0,0,0,0.30)";
      }}
      style={{
        position: "relative",
        backgroundColor: "rgba(15,23,42,0.85)",
        border: "1px solid rgba(255,255,255,0.08)",
        borderRadius: 16,
        padding: 0,
        overflow: "hidden",
        cursor: "pointer", fontFamily: FG,
        textAlign: "left", color: "#f1f5f9",
        display: "flex", flexDirection: "column",
        transition: "transform 220ms, box-shadow 220ms",
        boxShadow: "0 8px 24px rgba(0,0,0,0.30)",
        minHeight: 360,
        textDecoration: "none",
      }}>
      {/* Hero band */}
      <div style={{
        position: "relative",
        height: 180,
        background: `linear-gradient(140deg, ${product.accent} 0%, ${product.accentSecondary} 100%)`,
        overflow: "hidden",
      }}>
        {/* decorative shapes */}
        <svg width="100%" height="100%" viewBox="0 0 320 180" preserveAspectRatio="none"
          style={{ position: "absolute", inset: 0, opacity: 0.20 }}>
          <circle cx={50}  cy={50}  r={48} fill="#fff" />
          <circle cx={260} cy={130} r={64} fill="#fff" />
          <circle cx={180} cy={20}  r={26} fill="#fff" />
        </svg>
        {/* glyph */}
        <div style={{
          position: "absolute", inset: 0,
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <div style={{
            width: 88, height: 88, borderRadius: 22,
            backgroundColor: "rgba(255,255,255,0.18)",
            border: "2px solid rgba(255,255,255,0.40)",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <product.Icon size={44} color="#fff" strokeWidth={1.7} />
          </div>
        </div>
        {/* corner tagline */}
        <div style={{
          position: "absolute", top: 14, left: 18,
          fontSize: 12, fontWeight: 700, letterSpacing: 1.2,
          textTransform: "uppercase",
          color: "rgba(255,255,255,0.92)",
        }}>{product.tagline}</div>
      </div>

      {/* Body */}
      <div style={{
        padding: "24px 24px 24px",
        display: "flex", flexDirection: "column", gap: 16, flex: 1,
      }}>
        <h2 style={{
          margin: 0,
          fontSize: 24, fontWeight: 800,
          letterSpacing: -0.4, color: "#fff",
        }}>{product.name}</h2>
        <p style={{
          margin: 0,
          fontSize: 14, color: "rgba(241,245,249,0.7)", lineHeight: 1.55,
          flex: 1,
        }}>{product.body}</p>
        <div style={{
          marginTop: 4,
          display: "inline-flex", alignItems: "center", gap: 8,
          color: product.accent,
          fontSize: 14, fontWeight: 800, letterSpacing: 0.6,
          textTransform: "uppercase",
        }}>
          Launch <ArrowRight size={15} />
        </div>
      </div>
    </Link>
  );
}
