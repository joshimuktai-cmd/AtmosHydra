/**
 * VoiceNoteRecorder — compact voice-note capture for mobile AAR forms.
 *
 *  • Tap mic to start recording, tap again to stop.
 *  • Live timer + animated level bars while recording.
 *  • After stop → note appears with play/pause, duration, delete.
 *  • Multiple notes supported per form.
 *  • Uses MediaRecorder API (modern browsers). Falls back to a no-mic state
 *    if permission is denied or unsupported.
 *  • Theme-neutral: pass accent/textColor/bgColor/fontFamily to match host.
 */

import React, { useEffect, useRef, useState } from "react";
import { Mic, Square, Play, Pause, Trash2 } from "lucide-react";

export interface VoiceNote {
  id: string;
  url: string;       // object URL of recorded blob
  durationMs: number;
  createdAt: string; // ISO
}

export interface VoiceNoteRecorderProps {
  notes: VoiceNote[];
  onChange: (notes: VoiceNote[]) => void;
  accent?: string;         // recording colour
  accentSoft?: string;     // soft background for playback row
  textColor?: string;
  mutedColor?: string;
  borderColor?: string;
  bgColor?: string;
  fontFamily?: string;
  label?: string;          // section heading
  compact?: boolean;
}

function fmtTime(ms: number) {
  const s = Math.floor(ms / 1000);
  const mm = String(Math.floor(s / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

export function VoiceNoteRecorder({
  notes,
  onChange,
  accent = "#EF4444",
  accentSoft = "rgba(239,68,68,0.08)",
  textColor = "#111827",
  mutedColor = "#6B7280",
  borderColor = "#E5E7EB",
  bgColor = "#FFFFFF",
  fontFamily = "'Figtree', sans-serif",
  label = "Voice Notes",
  compact = false,
}: VoiceNoteRecorderProps) {
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [level, setLevel] = useState<number[]>(Array(16).fill(0.2));
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [playPos, setPlayPos] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const startTimeRef = useRef<number>(0);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const rafRef = useRef<number | null>(null);
  const audioElRef = useRef<HTMLAudioElement | null>(null);

  const startRecording = async () => {
    setError(null);
    try {
      if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
        throw new Error("Microphone not supported in this browser.");
      }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const rec = new MediaRecorder(stream);
      recorderRef.current = rec;
      chunksRef.current = [];
      rec.ondataavailable = (e) => { if (e.data.size) chunksRef.current.push(e.data); };
      rec.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: rec.mimeType || "audio/webm" });
        const url = URL.createObjectURL(blob);
        const duration = Date.now() - startTimeRef.current;
        const note: VoiceNote = {
          id: `vn_${Date.now()}`,
          url,
          durationMs: duration,
          createdAt: new Date().toISOString(),
        };
        onChange([...notes, note]);
        // Cleanup stream + audio context
        streamRef.current?.getTracks().forEach(t => t.stop());
        streamRef.current = null;
        if (audioCtxRef.current) { audioCtxRef.current.close().catch(() => {}); audioCtxRef.current = null; }
        analyserRef.current = null;
        if (rafRef.current) { cancelAnimationFrame(rafRef.current); rafRef.current = null; }
        setElapsed(0);
        setLevel(Array(16).fill(0.2));
      };
      rec.start();
      startTimeRef.current = Date.now();
      setRecording(true);

      // Level metering via WebAudio
      const AC = (window as any).AudioContext || (window as any).webkitAudioContext;
      if (AC) {
        const ctx = new AC();
        audioCtxRef.current = ctx;
        const src = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 64;
        src.connect(analyser);
        analyserRef.current = analyser;
        const buf = new Uint8Array(analyser.frequencyBinCount);
        const tick = () => {
          analyser.getByteFrequencyData(buf);
          // Sample 16 evenly-spaced bins, normalize
          const bars: number[] = [];
          const step = Math.floor(buf.length / 16) || 1;
          for (let i = 0; i < 16; i++) {
            const v = buf[i * step] / 255;
            bars.push(Math.max(0.1, Math.min(1, v)));
          }
          setLevel(bars);
          setElapsed(Date.now() - startTimeRef.current);
          rafRef.current = requestAnimationFrame(tick);
        };
        rafRef.current = requestAnimationFrame(tick);
      } else {
        // Fallback: just animate bars randomly, track elapsed time via interval
        const id = window.setInterval(() => {
          setLevel(Array(16).fill(0).map(() => 0.25 + Math.random() * 0.7));
          setElapsed(Date.now() - startTimeRef.current);
        }, 100);
        rafRef.current = id as unknown as number;
      }
    } catch (e: any) {
      setError(e?.message || "Microphone access denied.");
      setRecording(false);
    }
  };

  const stopRecording = () => {
    try { recorderRef.current?.stop(); } catch { /* noop */ }
    setRecording(false);
  };

  const togglePlay = (note: VoiceNote) => {
    if (!audioElRef.current) return;
    if (playingId === note.id) {
      audioElRef.current.pause();
      setPlayingId(null);
      return;
    }
    audioElRef.current.src = note.url;
    audioElRef.current.currentTime = 0;
    audioElRef.current.play().then(() => {
      setPlayingId(note.id);
    }).catch(() => setPlayingId(null));
  };

  const removeNote = (id: string) => {
    const target = notes.find(n => n.id === id);
    if (target) URL.revokeObjectURL(target.url);
    if (playingId === id) {
      audioElRef.current?.pause();
      setPlayingId(null);
    }
    onChange(notes.filter(n => n.id !== id));
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      try { recorderRef.current?.stop(); } catch { /* noop */ }
      streamRef.current?.getTracks().forEach(t => t.stop());
      if (audioCtxRef.current) audioCtxRef.current.close().catch(() => {});
      if (rafRef.current) { cancelAnimationFrame(rafRef.current); clearInterval(rafRef.current as any); }
      notes.forEach(n => URL.revokeObjectURL(n.url));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div style={{ fontFamily, display: "flex", flexDirection: "column", gap: compact ? 8 : 10 }}>
      {label && (
        <div style={{
          fontSize: 12, fontWeight: 700, textTransform: "uppercase",
          letterSpacing: "0.06em", color: mutedColor,
        }}>
          {label}
        </div>
      )}

      {/* Recorder row */}
      <div
        style={{
          display: "flex", alignItems: "center", gap: 12,
          padding: compact ? "10px 12px" : "12px 14px",
          border: `1px solid ${recording ? accent : borderColor}`,
          borderRadius: 8,
          backgroundColor: recording ? accentSoft : bgColor,
          transition: "border-color 150ms, background-color 150ms",
        }}
      >
        <button
          type="button"
          onClick={recording ? stopRecording : startRecording}
          aria-label={recording ? "Stop recording" : "Record voice note"}
          style={{
            width: 44, height: 44, borderRadius: "50%",
            border: "none",
            backgroundColor: accent,
            color: "#fff",
            display: "flex", alignItems: "center", justifyContent: "center",
            cursor: "pointer", flexShrink: 0,
            boxShadow: recording ? `0 0 0 6px ${accentSoft}` : "none",
            animation: recording ? "vn-pulse 1.2s ease-in-out infinite" : "none",
          }}
        >
          {recording ? <Square style={{ width: 18, height: 18 }} fill="#fff" /> : <Mic style={{ width: 20, height: 20 }} />}
        </button>

        <div style={{ flex: 1, minWidth: 0 }}>
          {recording ? (
            <>
              <div style={{ display: "flex", alignItems: "center", gap: 4, height: 24 }}>
                {level.map((v, i) => (
                  <div
                    key={i}
                    style={{
                      flex: 1,
                      height: `${Math.max(8, v * 100)}%`,
                      backgroundColor: accent,
                      opacity: 0.8,
                      borderRadius: 2,
                      transition: "height 60ms linear",
                    }}
                  />
                ))}
              </div>
              <div style={{ fontSize: 12, fontWeight: 700, color: accent, marginTop: 4, fontVariantNumeric: "tabular-nums" }}>
                ● REC  {fmtTime(elapsed)}
              </div>
            </>
          ) : (
            <>
              <div style={{ fontSize: 12, fontWeight: 600, color: textColor }}>
                Tap mic to record
              </div>
              <div style={{ fontSize: 12, color: mutedColor, marginTop: 4 }}>
                {notes.length === 0 ? "No voice notes yet" : `${notes.length} voice note${notes.length > 1 ? "s" : ""} captured`}
              </div>
            </>
          )}
        </div>
      </div>

      {error && (
        <div style={{ fontSize: 12, color: accent, fontWeight: 600 }}>{error}</div>
      )}

      {/* Recorded notes list */}
      {notes.map((n, idx) => {
        const isPlaying = playingId === n.id;
        return (
          <div
            key={n.id}
            style={{
              display: "flex", alignItems: "center", gap: 12,
              padding: "12px 12px",
              border: `1px solid ${borderColor}`,
              borderRadius: 8,
              backgroundColor: bgColor,
            }}
          >
            <button
              type="button"
              onClick={() => togglePlay(n)}
              aria-label={isPlaying ? "Pause note" : "Play note"}
              style={{
                width: 36, height: 36, borderRadius: "50%",
                border: "none",
                backgroundColor: textColor,
                color: bgColor,
                display: "flex", alignItems: "center", justifyContent: "center",
                cursor: "pointer", flexShrink: 0,
              }}
            >
              {isPlaying ? <Pause style={{ width: 14, height: 14 }} fill={bgColor} /> : <Play style={{ width: 14, height: 14 }} fill={bgColor} />}
            </button>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: textColor }}>
                Voice Note {idx + 1}
              </div>
              <div style={{ fontSize: 12, color: mutedColor, marginTop: 4, fontVariantNumeric: "tabular-nums" }}>
                {fmtTime(n.durationMs)} · {new Date(n.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </div>
            </div>
            <button
              type="button"
              onClick={() => removeNote(n.id)}
              aria-label="Delete Note"
              style={{
                width: 32, height: 32, borderRadius: 6,
                border: `1px solid ${borderColor}`,
                background: "transparent",
                color: mutedColor,
                display: "flex", alignItems: "center", justifyContent: "center",
                cursor: "pointer", flexShrink: 0,
              }}
            >
              <Trash2 style={{ width: 14, height: 14 }} />
            </button>
          </div>
        );
      })}

      {/* Hidden audio element for playback */}
      <audio
        ref={audioElRef}
        onEnded={() => setPlayingId(null)}
        onTimeUpdate={() => setPlayPos(audioElRef.current?.currentTime ?? 0)}
        style={{ display: "none" }}
      />

      <style>{`
        @keyframes vn-pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.08); }
        }
      `}</style>
    </div>
  );
}
