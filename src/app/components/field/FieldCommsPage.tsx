import React, { useState, useCallback } from "react";
import {
  Mic,
  MicOff,
  Volume2,
  Users,
  Radio,
} from "lucide-react";

const FG = "'Figtree', sans-serif";

export function FieldCommsPage() {
  const [isPTT, setIsPTT] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(75);
  const startPTT = useCallback(() => {
    setIsPTT(true);
  }, []);

  const stopPTT = useCallback(() => {
    setIsPTT(false);
  }, []);

  return (
    <div
      style={{
        padding: 16,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 24,
        fontFamily: FG,
        height: "100%",
        justifyContent: "center",
      }}
    >
      {/* Channel Info */}
      <div
        style={{
          backgroundColor: "var(--card)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius, 4px)",
          padding: 16,
          width: "100%",
          display: "flex",
          flexDirection: "column",
          gap: 12,
          alignItems: "center",
          textAlign: "center",
        }}
      >
        <Radio style={{ width: 20, height: 20, color: "var(--primary)" }} />
        <span style={{ fontSize: 14, fontWeight: 700, color: "var(--foreground)", fontFamily: FG }}>
          Mission Sindoor Channel
        </span>
        <div style={{ display: "flex", gap: 16, justifyContent: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <span style={{ fontSize: 12, color: "var(--muted-foreground)", fontFamily: FG }}>Type:</span>
            <span style={{ fontSize: 12, fontWeight: 600, color: "var(--foreground)", fontFamily: FG }}>PTT</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <Users style={{ width: 12, height: 12, color: "var(--muted-foreground)" }} />
            <span style={{ fontSize: 12, fontWeight: 600, color: "var(--foreground)", fontFamily: FG }}>4 online</span>
          </div>
        </div>

        {/* Speaker indicator */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "8px 12px",
            borderRadius: "var(--radius, 4px)",
            backgroundColor: isPTT ? "var(--badge-success-bg)" : "var(--secondary)",
          }}
        >
          <div
            style={{
              width: 6,
              height: 6,
              borderRadius: "50%",
              backgroundColor: isPTT ? "var(--chart-green)" : "var(--muted-foreground)",
            }}
          />
          <span
            style={{
              fontSize: 12,
              fontWeight: 600,
              color: isPTT ? "var(--badge-success-text)" : "var(--muted-foreground)",
              fontFamily: FG,
            }}
          >
            {isPTT ? "You are transmitting" : "Channel idle"}
          </span>
        </div>
      </div>

      {/* PTT Button */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
        <button
          onPointerDown={startPTT}
          onPointerUp={stopPTT}
          onPointerLeave={stopPTT}
          style={{
            width: 100,
            height: 100,
            borderRadius: "50%",
            border: isPTT ? "4px solid var(--chart-green)" : "4px solid var(--border)",
            backgroundColor: isPTT ? "var(--badge-success-bg)" : "var(--card)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            transition: "all 150ms ease",
            boxShadow: isPTT ? "0 0 30px color-mix(in srgb, var(--chart-green) 20%, transparent)" : "none",
          }}
        >
          <Mic
            style={{
              width: 32,
              height: 32,
              color: isPTT ? "var(--chart-green)" : "var(--foreground)",
            }}
          />
        </button>
        <span
          style={{
            fontSize: 12,
            fontWeight: 600,
            color: isPTT ? "var(--chart-green)" : "var(--muted-foreground)",
            fontFamily: FG,
          }}
        >
          {isPTT ? "Transmitting..." : "Hold to Talk"}
        </span>
      </div>

      {/* Volume + Mute */}
      <div
        style={{
          backgroundColor: "var(--card)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius, 4px)",
          padding: 16,
          width: "100%",
          display: "flex",
          flexDirection: "column",
          gap: 16,
        }}
      >
        {/* Volume */}
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <Volume2 style={{ width: 16, height: 16, color: "var(--muted-foreground)", flexShrink: 0 }} />
          <input
            type="range"
            min={0}
            max={100}
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            style={{ flex: 1, accentColor: "var(--primary)" }}
          />
          <span style={{ fontSize: 12, fontWeight: 600, color: "var(--foreground)", width: 32, textAlign: "right", fontFamily: FG }}>
            {volume}%
          </span>
        </div>

        {/* Mute Toggle */}
        <button
          onClick={() => setIsMuted(!isMuted)}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            padding: "12px 0",
            border: isMuted ? "1px solid var(--destructive)" : "1px solid var(--border)",
            borderRadius: "var(--radius, 4px)",
            backgroundColor: isMuted ? "var(--badge-error-bg)" : "transparent",
            color: isMuted ? "var(--destructive)" : "var(--muted-foreground)",
            fontSize: 14,
            fontWeight: 600,
            cursor: "pointer",
            fontFamily: FG,
          }}
        >
          {isMuted ? (
            <>
              <MicOff style={{ width: 16, height: 16 }} />
              Muted
            </>
          ) : (
            <>
              <Mic style={{ width: 16, height: 16 }} />
              Mute
            </>
          )}
        </button>
      </div>
    </div>
  );
}
