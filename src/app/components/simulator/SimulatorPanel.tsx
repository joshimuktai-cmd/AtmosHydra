import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  X, ChevronLeft, ChevronRight, ChevronDown, ChevronUp,
  Play, Pause, RotateCcw, Shield,
  Clock, Info, Minus, Plus, Check,
  Radar, Sparkles,
} from "lucide-react";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { Separator } from "../ui/separator";
import { Progress } from "../ui/progress";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "../ui/tabs";
import {
  Tooltip, TooltipTrigger, TooltipContent,
} from "../ui/tooltip";
import {
  Collapsible, CollapsibleTrigger, CollapsibleContent,
} from "../ui/collapsible";
import { EdgeSelect } from "../shared/EdgeSelect";

// ===== FONT HELPER =====
const FG = "'Figtree', sans-serif";

// ===== TYPES =====
type SimTab = "setup" | "live" | "results";
type SetupStep = 1 | 2 | 3 | 4;
type SimPhase = "setup" | "running" | "paused" | "ended";
type SimSpeed = 1 | 2 | 4;
type CDFieldType = "Dome" | "Cone" | "Moving Bubble";
type CDDeployStatus = "Available" | "Deploying" | "Active" | "Cooldown";
type DroneDetectionState = "Unknown" | "Detected" | "Confirmed" | "Lost" | "Neutralized" | "Escaped";

// ===== DRONE CATALOGUE =====
interface SimDroneType {
  id: string;
  name: string;
  classTag: string;
  speed: string;
  altitude: string;
  endurance: string;
  detectability: string;
  behavior: string;
  dropoutRate: string;
  escapePenalty: number;
  quantity: number;
}

const DRONE_CATALOGUE: SimDroneType[] = [
  { id: "DR0001", name: "MALE-UAV-HighEndurance", classTag: "MALE", speed: "180 km/h", altitude: "6000m", endurance: "24h", detectability: "Low", behavior: "High-altitude ISR orbit, slow descent on approach", dropoutRate: "8%", escapePenalty: 0.9, quantity: 0 },
  { id: "DR0002", name: "Tactical-MALE", classTag: "Tactical", speed: "220 km/h", altitude: "4500m", endurance: "12h", detectability: "Medium", behavior: "Medium-altitude strike ingress, evasive maneuvers", dropoutRate: "15%", escapePenalty: 0.75, quantity: 0 },
  { id: "DR0003", name: "ISR-HighEndurance", classTag: "ISR", speed: "140 km/h", altitude: "5500m", endurance: "20h", detectability: "Low", behavior: "Persistent surveillance, loiter patterns", dropoutRate: "5%", escapePenalty: 0.85, quantity: 0 },
  { id: "DR0004", name: "Tactical-ShortRange", classTag: "Short Range", speed: "280 km/h", altitude: "2000m", endurance: "4h", detectability: "High", behavior: "Fast low-level penetration, terrain masking", dropoutRate: "22%", escapePenalty: 0.6, quantity: 0 },
  { id: "DR0005", name: "Compact-LongEndurance", classTag: "Compact", speed: "100 km/h", altitude: "3000m", endurance: "16h", detectability: "Very Low", behavior: "Slow, stealthy approach, small RCS", dropoutRate: "12%", escapePenalty: 0.95, quantity: 0 },
];

// ===== COUNTER-DRONE CATALOGUE =====
interface SimCDType {
  id: string;
  name: string;
  fieldType: CDFieldType;
  setupTime: string;
  activeDuration: string;
  cooldown: string;
  effectiveRange: string;
  emModel: string;
  strengths: string;
  limitations: string;
  quantity: number;
}

const CD_CATALOGUE: SimCDType[] = [
  { id: "CD0001", name: "Integrated-Dome System", fieldType: "Dome", setupTime: "8s", activeDuration: "120s", cooldown: "30s", effectiveRange: "500m", emModel: "Omnidirectional broadband jammer, 360 azimuth coverage", strengths: "Full coverage, excellent for area denial", limitations: "High power draw, affects friendly comms", quantity: 0 },
  { id: "CD0002", name: "Portable-Directional Disruptor", fieldType: "Cone", setupTime: "4s", activeDuration: "90s", cooldown: "15s", effectiveRange: "800m", emModel: "Focused directional beam, 60 degree cone", strengths: "Precision targeting, low collateral", limitations: "Requires orientation, narrow coverage", quantity: 0 },
  { id: "CD0003", name: "Interceptor-Drone Response", fieldType: "Moving Bubble", setupTime: "12s", activeDuration: "180s", cooldown: "45s", effectiveRange: "300m", emModel: "Kinetic + proximity EMP, mobile pursuit", strengths: "Can pursue targets, kinetic kill option", limitations: "Single-use per sortie, long cooldown", quantity: 0 },
];

// ===== WAVE CONFIG =====
interface WaveRow {
  waveNum: number;
  droneTypeId: string;
  quantity: number;
  spawnTime: string;
}

const DEFAULT_WAVES: WaveRow[] = [
  { waveNum: 1, droneTypeId: "DR0004", quantity: 2, spawnTime: "00:00" },
  { waveNum: 2, droneTypeId: "DR0001", quantity: 1, spawnTime: "02:30" },
  { waveNum: 3, droneTypeId: "DR0002", quantity: 2, spawnTime: "05:00" },
  { waveNum: 4, droneTypeId: "DR0005", quantity: 1, spawnTime: "08:00" },
  { waveNum: 5, droneTypeId: "DR0003", quantity: 1, spawnTime: "12:00" },
];

// ===== LIVE SIM DRONE =====
interface SimLiveDrone {
  id: string;
  typeId: string;
  typeName: string;
  detection: DroneDetectionState;
  confidence: number;
  x: number;
  y: number;
  heading: number;
}

// ===== LIVE CD ASSET =====
interface SimLiveCDAsset {
  id: string;
  typeId: string;
  name: string;
  fieldType: CDFieldType;
  status: CDDeployStatus;
  remaining: number;
  x: number;
  y: number;
  timer: number; // seconds in current state
}

// ===== AI SUGGESTION =====
interface AISuggestion {
  id: string;
  assetType: string;
  placement: string;
  reason: string;
}

// ===== RESULTS =====
interface SimResults {
  totalDrones: number;
  detectionRate: number;
  neutralisationRate: number;
  avgNeutralisationTime: number;
  resourceEfficiency: number;
  compositeScore: number;
}

// ===== MAIN PANEL =====
export function SimulatorPanel({ onClose }: { onClose: () => void }) {
  const [activeTab, setActiveTab] = useState<SimTab>("setup");
  const [setupStep, setSetupStep] = useState<SetupStep>(1);
  const [phase, setPhase] = useState<SimPhase>("setup");
  const [speed, setSpeed] = useState<SimSpeed>(1);

  // Setup state
  const [theatreSelected, setTheatreSelected] = useState(false);
  const [drones, setDrones] = useState<SimDroneType[]>(DRONE_CATALOGUE.map(d => ({ ...d })));
  const [cdAssets, setCDAssets] = useState<SimCDType[]>(CD_CATALOGUE.map(c => ({ ...c })));
  const [waves, setWaves] = useState<WaveRow[]>(DEFAULT_WAVES.map(w => ({ ...w })));
  const [setupLocked, setSetupLocked] = useState(false);

  // Live state
  const [simTime, setSimTime] = useState(0); // seconds
  const [liveDrones, setLiveDrones] = useState<SimLiveDrone[]>([]);
  const [liveCDs, setLiveCDs] = useState<SimLiveCDAsset[]>([]);
  // Placement mode state (reserved for theatre overlay integration)
  const placementModeRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [aiSuggestions] = useState<AISuggestion[]>([
    { id: "AI1", assetType: "Integrated-Dome System", placement: "Sector Alpha NW quadrant", reason: "High-endurance drone ingress corridor detected — area denial recommended" },
    { id: "AI2", assetType: "Portable-Directional Disruptor", placement: "Point Bravo, bearing 045", reason: "Tactical drone on fast approach — directional intercept optimal" },
    { id: "AI3", assetType: "Interceptor-Drone Response", placement: "Mobile pursuit from Delta pad", reason: "Compact drone evading static coverage — pursuit required" },
  ]);
  const [aiOpen, setAiOpen] = useState(false);
  const [detectionOpen, setDetectionOpen] = useState(true);

  // Results
  const [results, setResults] = useState<SimResults | null>(null);

  const totalDronesSelected = drones.reduce((s, d) => s + d.quantity, 0);
  const totalCDSelected = cdAssets.reduce((s, c) => s + c.quantity, 0);
  const MAX_DRONES = 12;

  // === SIMULATION ENGINE (prototype-level) ===
  const startSimulation = useCallback(() => {
    setSetupLocked(true);
    setPhase("running");
    setActiveTab("live");
    setSimTime(0);
    simTimeRef.current = 0;

    // Generate live drones from waves
    const ld: SimLiveDrone[] = [];
    let idx = 0;
    waves.forEach(w => {
      const droneType = drones.find(d => d.id === w.droneTypeId);
      for (let i = 0; i < w.quantity; i++) {
        ld.push({
          id: `SIM-D${String(idx++).padStart(3, "0")}`,
          typeId: w.droneTypeId,
          typeName: droneType?.name || w.droneTypeId,
          detection: "Unknown",
          confidence: 0,
          x: 8 + Math.random() * 18,
          y: 8 + Math.random() * 18,
          heading: 120 + Math.random() * 50,
        });
      }
    });
    setLiveDrones(ld);

    // Generate live CD assets
    const lc: SimLiveCDAsset[] = [];
    let cidx = 0;
    cdAssets.forEach(c => {
      for (let i = 0; i < c.quantity; i++) {
        lc.push({
          id: `SIM-C${String(cidx++).padStart(3, "0")}`,
          typeId: c.id,
          name: c.name,
          fieldType: c.fieldType,
          status: "Active",
          remaining: c.quantity,
          x: 45 + Math.random() * 20,
          y: 40 + Math.random() * 20,
          timer: 0,
        });
      }
    });
    setLiveCDs(lc);
    setResults(null);
  }, [drones, cdAssets, waves]);

  // Ref to track simTime for interval access
  const simTimeRef = useRef(0);

  // Tick engine
  useEffect(() => {
    if (phase !== "running") {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }
    const interval = 1000 / speed;
    timerRef.current = setInterval(() => {
      simTimeRef.current += 1;
      const nextTime = simTimeRef.current;
      setSimTime(nextTime);

      if (nextTime >= 1200) {
        // End simulation — generate results from current drone state
        if (timerRef.current) clearInterval(timerRef.current);
        setPhase("ended");
        setActiveTab("results");
        // Generate results using functional state access
        setLiveDrones(prevDrones => {
          const total = prevDrones.length || 1;
          const detected = prevDrones.filter(d => d.detection !== "Unknown").length;
          const neutralized = prevDrones.filter(d => d.detection === "Neutralized").length;
          const detRate = detected / total;
          const neutRate = neutralized / total;
          const cdTotal = totalCDSelected || 1;
          const resEff = Math.min(1, neutralized / cdTotal);
          const composite = detRate * 0.3 + neutRate * 0.35 + resEff * 0.2 + 0.15 * Math.min(1, detRate * neutRate * 2);
          setResults({
            totalDrones: total,
            detectionRate: Math.round(detRate * 100),
            neutralisationRate: Math.round(neutRate * 100),
            avgNeutralisationTime: 42 + Math.round(Math.random() * 30),
            resourceEfficiency: Math.round(resEff * 100),
            compositeScore: Math.round(composite * 100),
          });
          return prevDrones; // no change, just read
        });
        return;
      }

      // Advance drone states — proximity-based neutralisation
      setLiveDrones(prev => {
        // Read current CD positions for proximity check
        let currentCDs: SimLiveCDAsset[] = [];
        setLiveCDs(cds => { currentCDs = cds; return cds; }); // read without mutating

        return prev.map(d => {
          if (d.detection === "Neutralized" || d.detection === "Escaped") return d;

          // Move drone TOWARD centre / CD zone first (directional movement)
          const targetX = 55 + (Math.random() - 0.5) * 10;
          const targetY = 50 + (Math.random() - 0.5) * 10;
          const dx = (targetX - d.x) * 0.012 + (Math.random() - 0.5) * 0.3;
          const dy = (targetY - d.y) * 0.012 + (Math.random() - 0.5) * 0.3;
          const newX = d.x + dx;
          const newY = d.y + dy;

          // Check proximity to any ACTIVE counter-drone asset
          const ENGAGE_RANGE_DOME = 18;    // Dome has wider range
          const ENGAGE_RANGE_CONE = 14;    // Cone is directional, medium
          const ENGAGE_RANGE_BUBBLE = 10;  // Moving Bubble is close-range
          const inRangeOfActiveCD = currentCDs.some(cd => {
            if (cd.status !== "Active") return false;
            const dist = Math.sqrt((newX - cd.x) ** 2 + (newY - cd.y) ** 2);
            const range = cd.fieldType === "Dome" ? ENGAGE_RANGE_DOME
              : cd.fieldType === "Cone" ? ENGAGE_RANGE_CONE
              : ENGAGE_RANGE_BUBBLE;
            return dist <= range;
          });

          let newConf = d.confidence;
          let newState = d.detection;

          // Detection phase — slower ramp so drones travel further before confirmation
          if (d.detection === "Unknown") {
            newConf = Math.min(1, newConf + 0.008 + Math.random() * 0.012);
            if (newConf >= 0.30) newState = "Detected";
          } else if (d.detection === "Detected") {
            newConf = Math.min(1, newConf + 0.006 + Math.random() * 0.01);
            if (newConf >= 0.75) newState = "Confirmed";
          } else if (d.detection === "Confirmed") {
            // ONLY neutralise if drone is within range of an active CD asset
            if (inRangeOfActiveCD) {
              const roll = Math.random();
              if (roll < 0.025) newState = "Neutralized";  // higher chance once in range
            } else {
              // Drone can escape if it wanders past CD zone without being engaged
              if (newX > 85 || newY > 85) {
                newState = "Escaped";
              }
              // Small chance of losing track
              if (Math.random() > 0.97) {
                newState = "Lost";
                newConf = Math.max(0.1, newConf - 0.3);
              }
            }
          } else if (d.detection === "Lost") {
            newConf = Math.min(1, newConf + 0.01);
            if (newConf >= 0.5) newState = "Detected";
          }

          return {
            ...d,
            detection: newState,
            confidence: newConf,
            x: newX,
            y: newY,
            heading: Math.atan2(dy, dx) * (180 / Math.PI),
          };
        });
      });
      // Advance CD asset timers
      setLiveCDs(prev => prev.map(c => {
        if (c.status === "Deploying" && c.timer > 8) return { ...c, status: "Active" as CDDeployStatus, timer: 0 };
        if (c.status === "Active" && c.timer > 90) return { ...c, status: "Cooldown" as CDDeployStatus, timer: 0 };
        if (c.status === "Cooldown" && c.timer > 30) return { ...c, status: "Available" as CDDeployStatus, timer: 0 };
        return { ...c, timer: c.timer + 1 };
      }));
    }, interval);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [phase, speed, totalCDSelected]);

  const handleRestart = () => {
    setPhase("setup");
    setSetupLocked(false);
    setActiveTab("setup");
    setSetupStep(1);
    setSimTime(0);
    simTimeRef.current = 0;
    setLiveDrones([]);
    setLiveCDs([]);
    setResults(null);
    placementModeRef.current = false;
  };

  const handleModifySetup = () => {
    setPhase("setup");
    setSetupLocked(false);
    setActiveTab("setup");
    setSetupStep(2);
  };

  const deployCDAsset = (assetId: string) => {
    setLiveCDs(prev => prev.map(c =>
      c.id === assetId && c.status === "Available"
        ? { ...c, status: "Deploying" as CDDeployStatus, timer: 0 }
        : c
    ));
  };

  const acceptAISuggestion = (suggId: string) => {
    // Auto-deploy first available matching asset
    const sugg = aiSuggestions.find(s => s.id === suggId);
    if (!sugg) return;
    setLiveCDs(prev => {
      const idx = prev.findIndex(c => c.name === sugg.assetType && c.status === "Available");
      if (idx === -1) return prev;
      const updated = [...prev];
      updated[idx] = { ...updated[idx], status: "Active" as CDDeployStatus, timer: 0 };
      return updated;
    });
  };

  const formatSimTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  };

  // Counts for live HUD
  const activeDroneCount = liveDrones.filter(d => !["Neutralized", "Escaped"].includes(d.detection)).length;
  const neutralizedCount = liveDrones.filter(d => d.detection === "Neutralized").length;
  const escapedCount = liveDrones.filter(d => d.detection === "Escaped").length;
  const activeCDCount = liveCDs.filter(c => c.status === "Active" || c.status === "Deploying").length;
  const highEscapeRate = escapedCount > liveDrones.length * 0.3;

  return (
    <div className="flex flex-col h-full" style={{ fontFamily: FG }}>
      {/* Header */}
      <div className="shrink-0 border-b border-border" style={{ padding: "var(--space-3) var(--space-4)" }}>
        <div className="flex items-center justify-between" style={{ marginBottom: "var(--space-1)" }}>
          <div className="flex items-center" style={{ gap: "var(--space-2)" }}>
            <Radar className="w-4 h-4" style={{ color: "var(--primary)" }} />
            <span style={{ fontSize: "var(--text-sm)", fontWeight: 600, fontFamily: FG, color: "var(--foreground)" }}>Simulator</span>
            {phase === "running" && (
              <span className="flex items-center" style={{ gap: "var(--space-1)" }}>
                <div className="w-1.5 h-1.5 rounded-full beacon-pulse" style={{ backgroundColor: "var(--chart-green)" }} />
                <span style={{ fontSize: "var(--text-2xs)", color: "var(--chart-green)", fontFamily: FG, fontWeight: 600 }}>LIVE</span>
              </span>
            )}
          </div>
          <button className="w-6 h-6 flex items-center justify-center rounded-[var(--radius)] hover:bg-secondary transition-colors" onClick={onClose}>
            <X className="w-3.5 h-3.5" style={{ color: "var(--muted-foreground)" }} />
          </button>
        </div>
        <span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG }}>
          Intruder Drone Attack Simulation
        </span>
        <div className="flex items-center" style={{ gap: "var(--space-1)", marginTop: "var(--space-1)" }}>
          <Badge variant="outline" style={{ fontSize: "var(--text-2xs)", fontFamily: FG }}>Theatre: Jalandhar Sector</Badge>
          <Tooltip>
            <TooltipTrigger asChild>
              <button className="w-4 h-4 flex items-center justify-center rounded hover:bg-secondary">
                <Info className="w-3 h-3" style={{ color: "var(--muted-foreground)" }} />
              </button>
            </TooltipTrigger>
            <TooltipContent side="bottom" style={{ maxWidth: "220px", fontSize: "var(--text-2xs)", fontFamily: FG }}>
              Simulation realism: Tick 10 Hz, detection confidence influenced by EM, neutralisation probability influenced by EM coverage. Prototype-level engine.
            </TooltipContent>
          </Tooltip>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as SimTab)} className="flex-1 flex flex-col min-h-0">
        <TabsList className="mx-3 mt-2 w-auto justify-start shrink-0">
          <TabsTrigger value="setup" style={{ fontSize: "var(--text-xs)", fontFamily: FG }} disabled={phase === "running"}>Setup</TabsTrigger>
          <TabsTrigger value="live" style={{ fontSize: "var(--text-xs)", fontFamily: FG }} disabled={phase === "setup"}>Live</TabsTrigger>
          <TabsTrigger value="results" style={{ fontSize: "var(--text-xs)", fontFamily: FG }} disabled={phase !== "ended"}>Results</TabsTrigger>
        </TabsList>

        {/* SETUP TAB */}
        <TabsContent value="setup" className="flex-1 overflow-y-auto mt-0">
          <SetupFlow
            step={setupStep}
            setStep={setSetupStep}
            theatreSelected={theatreSelected}
            setTheatreSelected={setTheatreSelected}
            drones={drones}
            setDrones={setDrones}
            cdAssets={cdAssets}
            setCDAssets={setCDAssets}
            waves={waves}
            setWaves={setWaves}
            totalDronesSelected={totalDronesSelected}
            totalCDSelected={totalCDSelected}
            maxDrones={MAX_DRONES}
            locked={setupLocked}
            onStart={startSimulation}
          />
        </TabsContent>

        {/* LIVE TAB */}
        <TabsContent value="live" className="flex-1 overflow-y-auto mt-0">
          <LivePanel
            simTime={simTime}
            phase={phase}
            speed={speed}
            setSpeed={setSpeed}
            liveDrones={liveDrones}
            liveCDs={liveCDs}
            activeDroneCount={activeDroneCount}
            neutralizedCount={neutralizedCount}
            escapedCount={escapedCount}
            activeCDCount={activeCDCount}
            highEscapeRate={highEscapeRate}
            totalCDSelected={totalCDSelected}
            onPause={() => setPhase("paused")}
            onResume={() => setPhase("running")}
            onRestart={handleRestart}
            onDeploy={deployCDAsset}
            formatSimTime={formatSimTime}
            detectionOpen={detectionOpen}
            setDetectionOpen={setDetectionOpen}
            aiOpen={aiOpen}
            setAiOpen={setAiOpen}
            aiSuggestions={aiSuggestions}
            onAcceptAI={acceptAISuggestion}
          />
        </TabsContent>

        {/* RESULTS TAB */}
        <TabsContent value="results" className="flex-1 overflow-y-auto mt-0">
          {results && (
            <ResultsPanel
              results={results}
              onReplay={() => { startSimulation(); }}
              onModify={handleModifySetup}
              onExit={onClose}
            />
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}


// ======================================
// SETUP FLOW
// ======================================
function SetupFlow({
  step, setStep, theatreSelected, setTheatreSelected,
  drones, setDrones, cdAssets, setCDAssets,
  waves, setWaves,
  totalDronesSelected, totalCDSelected, maxDrones, locked, onStart,
}: {
  step: SetupStep; setStep: (s: SetupStep) => void;
  theatreSelected: boolean; setTheatreSelected: (v: boolean) => void;
  drones: SimDroneType[]; setDrones: (d: SimDroneType[]) => void;
  cdAssets: SimCDType[]; setCDAssets: (c: SimCDType[]) => void;
  waves: WaveRow[]; setWaves: (w: WaveRow[]) => void;
  totalDronesSelected: number; totalCDSelected: number; maxDrones: number;
  locked: boolean; onStart: () => void;
}) {
  if (locked) {
    return (
      <div style={{ padding: "var(--space-6)", textAlign: "center" }}>
        <Shield className="w-8 h-8 mx-auto" style={{ color: "var(--muted-foreground)", marginBottom: "var(--space-3)" }} />
        <p style={{ fontSize: "var(--text-sm)", fontFamily: FG, color: "var(--foreground)", fontWeight: 600 }}>Setup Locked</p>
        <p style={{ fontSize: "var(--text-2xs)", fontFamily: FG, color: "var(--muted-foreground)", marginTop: "var(--space-1)" }}>
          Configuration is read-only while simulation is running. Restart to modify.
        </p>
      </div>
    );
  }

  // Step indicator
  const steps = ["Theatre", "Drones", "Counter-Drone", "Summary"];

  return (
    <div style={{ padding: "var(--space-3)" }}>
      {/* Stepper */}
      <div className="flex items-center" style={{ marginBottom: "var(--space-4)", gap: "var(--space-1)" }}>
        {steps.map((s, i) => {
          const stepNum = (i + 1) as SetupStep;
          const active = step === stepNum;
          const done = step > stepNum;
          return (
            <div key={s} className="flex items-center" style={{ gap: "var(--space-1)" }}>
              <button
                className="flex items-center justify-center transition-colors"
                style={{
                  width: "20px", height: "20px", borderRadius: "50%",
                  fontSize: "var(--text-2xs)", fontWeight: 600, fontFamily: FG,
                  backgroundColor: active ? "var(--foreground)" : done ? "var(--primary)" : "var(--secondary)",
                  color: active ? "var(--background)" : done ? "var(--primary-foreground)" : "var(--muted-foreground)",
                }}
                onClick={() => { if (done) setStep(stepNum); }}
              >
                {done ? <Check className="w-3 h-3" /> : stepNum}
              </button>
              <span style={{
                fontSize: "var(--text-2xs)", fontFamily: FG, fontWeight: active ? 600 : 400,
                color: active ? "var(--foreground)" : "var(--muted-foreground)",
              }}>{s}</span>
              {i < steps.length - 1 && (
                <div style={{ width: "12px", height: "1px", backgroundColor: "var(--border)" }} />
              )}
            </div>
          );
        })}
      </div>

      {step === 1 && (
        <Step1Theatre
          selected={theatreSelected}
          onSelect={() => { setTheatreSelected(true); setStep(2); }}
        />
      )}
      {step === 2 && (
        <Step2Drones
          drones={drones}
          setDrones={setDrones}
          waves={waves}
          setWaves={setWaves}
          total={totalDronesSelected}
          max={maxDrones}
          onBack={() => setStep(1)}
          onNext={() => setStep(3)}
        />
      )}
      {step === 3 && (
        <Step3CounterDrones
          cdAssets={cdAssets}
          setCDAssets={setCDAssets}
          total={totalCDSelected}
          onBack={() => setStep(2)}
          onNext={() => setStep(4)}
        />
      )}
      {step === 4 && (
        <Step4Summary
          drones={drones}
          cdAssets={cdAssets}
          waves={waves}
          totalDrones={totalDronesSelected}
          totalCD={totalCDSelected}
          onBack={() => setStep(3)}
          onStart={onStart}
        />
      )}
    </div>
  );
}


// === STEP 1 ===
function Step1Theatre({ selected, onSelect }: { selected: boolean; onSelect: () => void }) {
  return (
    <div>
      <SectionLabel>Select Theatre</SectionLabel>
      {/* Active theatre */}
      <div
        className="rounded-[var(--radius-card)] border border-border overflow-hidden"
        style={{ marginBottom: "var(--space-3)" }}
      >
        <div
          style={{
            height: "120px",
            background: "linear-gradient(135deg, rgba(120,57,238,0.15), rgba(6,182,212,0.1)), url('https://images.unsplash.com/photo-1632627255913-7b2a74d58e28?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhZXJpYWwlMjBzYXRlbGxpdGUlMjB2aWV3JTIwUHVuamFiJTIwSW5kaWElMjBmYXJtbGFuZHxlbnwxfHx8fDE3NzIwMDcwNzB8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral') center/cover",
          }}
        />
        <div style={{ padding: "var(--space-3)" }}>
          <span style={{ fontSize: "var(--text-sm)", fontWeight: 600, fontFamily: FG, color: "var(--foreground)" }}>Jalandhar Sector</span>
          <p style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG, marginTop: "4px" }}>
            Punjab theatre | 31.326N, 75.576E | Predefined AO
          </p>
          <Button
            className="w-full mt-3 bg-foreground text-background hover:bg-foreground/90"
            style={{ fontSize: "var(--text-xs)", fontFamily: FG, borderRadius: "var(--radius-button)" }}
            onClick={onSelect}
          >
            Select Theatre
          </Button>
        </div>
      </div>

      {/* Disabled future theatres */}
      {["Rajasthan Sector", "Ladakh Sector"].map(name => (
        <div
          key={name}
          className="rounded-[var(--radius-card)] border border-border opacity-40 pointer-events-none"
          style={{ padding: "var(--space-3)", marginBottom: "var(--space-2)" }}
        >
          <span style={{ fontSize: "var(--text-xs)", fontWeight: 500, fontFamily: FG, color: "var(--muted-foreground)" }}>{name}</span>
          <Badge variant="outline" style={{ fontSize: "var(--text-2xs)", marginLeft: "var(--space-2)", fontFamily: FG }}>Coming Soon</Badge>
        </div>
      ))}
    </div>
  );
}


// === STEP 2 ===
function Step2Drones({
  drones, setDrones, waves, setWaves, total, max, onBack, onNext,
}: {
  drones: SimDroneType[]; setDrones: (d: SimDroneType[]) => void;
  waves: WaveRow[]; setWaves: (w: WaveRow[]) => void;
  total: number; max: number;
  onBack: () => void; onNext: () => void;
}) {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [showWaves, setShowWaves] = useState(false);

  const updateQty = (id: string, delta: number) => {
    setDrones(drones.map(d =>
      d.id === id ? { ...d, quantity: Math.max(0, Math.min(max - total + d.quantity, d.quantity + delta)) } : d
    ));
  };

  return (
    <div>
      <div className="flex items-center justify-between" style={{ marginBottom: "var(--space-3)" }}>
        <SectionLabel>Configure Drone Waves</SectionLabel>
        <span style={{
          fontSize: "var(--text-2xs)", fontFamily: FG, fontWeight: 600,
          color: total >= max ? "var(--destructive)" : "var(--muted-foreground)",
        }}>
          {total}/{max} drones
        </span>
      </div>

      {/* Drone cards */}
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)", marginBottom: "var(--space-3)" }}>
        {drones.map(d => (
          <div
            key={d.id}
            className="rounded-[var(--radius-card)] border border-border"
            style={{ padding: "var(--space-3)" }}
          >
            <div className="flex items-center" style={{ gap: "var(--space-2)", marginBottom: "var(--space-2)" }}>
              <span style={{ fontSize: "var(--text-xs)", fontWeight: 600, fontFamily: FG, color: "var(--foreground)", flex: 1 }}>{d.name}</span>
              <Badge variant="outline" style={{ fontSize: "var(--text-2xs)", fontFamily: FG }}>{d.classTag}</Badge>
            </div>

            {/* Stat chips */}
            <div className="flex flex-wrap" style={{ gap: "var(--space-1)", marginBottom: "var(--space-2)" }}>
              <StatChip label="Speed" value={d.speed} />
              <StatChip label="Alt" value={d.altitude} />
              <StatChip label="End" value={d.endurance} />
              <StatChip label="Det" value={d.detectability} />
            </div>

            {/* Quantity stepper */}
            <div className="flex items-center justify-between">
              <QuantityStepper value={d.quantity} onMinus={() => updateQty(d.id, -1)} onPlus={() => updateQty(d.id, 1)} disabled={total >= max && d.quantity === 0} />
              <button
                className="flex items-center transition-colors hover:bg-secondary rounded-[var(--radius)]"
                style={{ padding: "4px var(--space-2)", gap: "var(--space-1)" }}
                onClick={() => setExpanded(expanded === d.id ? null : d.id)}
              >
                <span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG }}>Details</span>
                {expanded === d.id ? <ChevronUp className="w-3 h-3" style={{ color: "var(--muted-foreground)" }} /> : <ChevronDown className="w-3 h-3" style={{ color: "var(--muted-foreground)" }} />}
              </button>
            </div>

            {/* Expanded details */}
            {expanded === d.id && (
              <div className="border-t border-border" style={{ marginTop: "var(--space-2)", paddingTop: "var(--space-2)" }}>
                <DetailRow label="Behavior" value={d.behavior} />
                <DetailRow label="Track Dropout Rate" value={d.dropoutRate} />
                <DetailRow label="Escape Penalty" value={`${d.escapePenalty}`} />
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Wave configuration */}
      <Collapsible open={showWaves} onOpenChange={setShowWaves}>
        <CollapsibleTrigger asChild>
          <button className="w-full flex items-center justify-between rounded-[var(--radius)] border border-border transition-colors hover:bg-secondary/40" style={{ padding: "var(--space-2) var(--space-3)" }}>
            <span style={{ fontSize: "var(--text-xs)", fontWeight: 600, fontFamily: FG, color: "var(--foreground)" }}>Wave Configuration</span>
            {showWaves ? <ChevronUp className="w-3.5 h-3.5" style={{ color: "var(--muted-foreground)" }} /> : <ChevronDown className="w-3.5 h-3.5" style={{ color: "var(--muted-foreground)" }} />}
          </button>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <div className="border border-border border-t-0 rounded-b-[var(--radius)]" style={{ padding: "var(--space-2)" }}>
            <table style={{ width: "100%", fontSize: "var(--text-2xs)", fontFamily: FG }}>
              <thead>
                <tr style={{ color: "var(--muted-foreground)" }}>
                  <th style={{ textAlign: "left", padding: "4px 4px", fontWeight: 600 }}>Wave</th>
                  <th style={{ textAlign: "left", padding: "4px 4px", fontWeight: 600 }}>Drone Type</th>
                  <th style={{ textAlign: "center", padding: "4px 4px", fontWeight: 600 }}>Qty</th>
                  <th style={{ textAlign: "right", padding: "4px 4px", fontWeight: 600 }}>Spawn</th>
                </tr>
              </thead>
              <tbody>
                {waves.map((w, i) => (
                  <tr key={i} style={{ color: "var(--foreground)" }}>
                    <td style={{ padding: "4px 4px" }}>{w.waveNum}</td>
                    <td style={{ padding: "4px 4px" }}>
                      <EdgeSelect
                        value={w.droneTypeId}
                        onChange={v => {
                          const upd = [...waves];
                          upd[i] = { ...upd[i], droneTypeId: v };
                          setWaves(upd);
                        }}
                        options={drones.map(d => d.id)}
                        height={24}
                      />
                    </td>
                    <td style={{ textAlign: "center", padding: "4px 4px" }}>
                      <input
                        type="number"
                        min={1}
                        max={5}
                        value={w.quantity}
                        onChange={e => {
                          const upd = [...waves];
                          upd[i] = { ...upd[i], quantity: Number(e.target.value) };
                          setWaves(upd);
                        }}
                        style={{
                          width: "32px", fontSize: "var(--text-2xs)", fontFamily: FG,
                          background: "var(--input-background)", border: "1px solid var(--border)",
                          borderRadius: "4px", padding: "0px", textAlign: "center", color: "var(--foreground)",
                        }}
                      />
                    </td>
                    <td style={{ textAlign: "right", padding: "4px 4px" }}>
                      <input
                        type="text"
                        value={w.spawnTime}
                        onChange={e => {
                          const upd = [...waves];
                          upd[i] = { ...upd[i], spawnTime: e.target.value };
                          setWaves(upd);
                        }}
                        style={{
                          width: "48px", fontSize: "var(--text-2xs)", fontFamily: FG,
                          background: "var(--input-background)", border: "1px solid var(--border)",
                          borderRadius: "4px", padding: "0px 4px", textAlign: "right", color: "var(--foreground)",
                        }}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CollapsibleContent>
      </Collapsible>

      {/* Nav */}
      <div className="flex items-center" style={{ gap: "var(--space-2)", marginTop: "var(--space-4)" }}>
        <Button variant="outline" size="sm" onClick={onBack} style={{ fontSize: "var(--text-xs)", fontFamily: FG, borderRadius: "var(--radius-button)" }}>
          <ChevronLeft className="w-3.5 h-3.5 mr-1" /> Back
        </Button>
        <div className="flex-1" />
        <Button
          size="sm"
          className="bg-foreground text-background hover:bg-foreground/90"
          style={{ fontSize: "var(--text-xs)", fontFamily: FG, borderRadius: "var(--radius-button)" }}
          onClick={onNext}
          disabled={total === 0}
        >
          Next <ChevronRight className="w-3.5 h-3.5 ml-1" />
        </Button>
      </div>
    </div>
  );
}


// === STEP 3 ===
function Step3CounterDrones({
  cdAssets, setCDAssets, total, onBack, onNext,
}: {
  cdAssets: SimCDType[]; setCDAssets: (c: SimCDType[]) => void;
  total: number; onBack: () => void; onNext: () => void;
}) {
  const [expanded, setExpanded] = useState<string | null>(null);

  const updateQty = (id: string, delta: number) => {
    setCDAssets(cdAssets.map(c =>
      c.id === id ? { ...c, quantity: Math.max(0, Math.min(6, c.quantity + delta)) } : c
    ));
  };

  return (
    <div>
      <div className="flex items-center justify-between" style={{ marginBottom: "var(--space-3)" }}>
        <SectionLabel>Counter-Drone Loadout</SectionLabel>
        <span style={{ fontSize: "var(--text-2xs)", fontFamily: FG, fontWeight: 600, color: "var(--muted-foreground)" }}>
          {total} assets
        </span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)", marginBottom: "var(--space-3)" }}>
        {cdAssets.map(c => (
          <div
            key={c.id}
            className="rounded-[var(--radius-card)] border border-border"
            style={{ padding: "var(--space-3)" }}
          >
            <div className="flex items-center" style={{ gap: "var(--space-2)", marginBottom: "var(--space-2)" }}>
              <span style={{ fontSize: "var(--text-xs)", fontWeight: 600, fontFamily: FG, color: "var(--foreground)", flex: 1 }}>{c.name}</span>
              <Badge
                style={{
                  fontSize: "var(--text-2xs)", fontFamily: FG,
                  backgroundColor: c.fieldType === "Dome" ? "color-mix(in srgb, var(--chart-cyan) 12%, transparent)" : c.fieldType === "Cone" ? "color-mix(in srgb, var(--chart-amber) 12%, transparent)" : "color-mix(in srgb, var(--primary) 12%, transparent)",
                  color: c.fieldType === "Dome" ? "var(--chart-cyan)" : c.fieldType === "Cone" ? "var(--chart-amber)" : "var(--primary)",
                  border: "none",
                }}
              >
                {c.fieldType}
              </Badge>
            </div>

            <div className="flex flex-wrap" style={{ gap: "var(--space-1)", marginBottom: "var(--space-2)" }}>
              <StatChip label="Setup" value={c.setupTime} />
              <StatChip label="Active" value={c.activeDuration} />
              <StatChip label="CD" value={c.cooldown} />
              <StatChip label="Range" value={c.effectiveRange} />
            </div>

            <div className="flex items-center justify-between">
              <QuantityStepper value={c.quantity} onMinus={() => updateQty(c.id, -1)} onPlus={() => updateQty(c.id, 1)} />
              <button
                className="flex items-center transition-colors hover:bg-secondary rounded-[var(--radius)]"
                style={{ padding: "4px var(--space-2)", gap: "var(--space-1)" }}
                onClick={() => setExpanded(expanded === c.id ? null : c.id)}
              >
                <span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG }}>Details</span>
                {expanded === c.id ? <ChevronUp className="w-3 h-3" style={{ color: "var(--muted-foreground)" }} /> : <ChevronDown className="w-3 h-3" style={{ color: "var(--muted-foreground)" }} />}
              </button>
            </div>

            {expanded === c.id && (
              <div className="border-t border-border" style={{ marginTop: "var(--space-2)", paddingTop: "var(--space-2)" }}>
                <DetailRow label="EM Model" value={c.emModel} />
                <DetailRow label="Strengths" value={c.strengths} />
                <DetailRow label="Limitations" value={c.limitations} />
                {/* Simple 1D slice placeholder */}
                <div style={{ marginTop: "var(--space-2)" }}>
                  <span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG }}>Influence Preview</span>
                  <div className="rounded-[4px] overflow-hidden" style={{ height: "24px", marginTop: "var(--space-1)", backgroundColor: "var(--secondary)" }}>
                    <div
                      style={{
                        height: "100%",
                        width: c.fieldType === "Dome" ? "100%" : c.fieldType === "Cone" ? "60%" : "40%",
                        background: c.fieldType === "Dome"
                          ? "linear-gradient(90deg, rgba(6,182,212,0.05), rgba(6,182,212,0.3), rgba(6,182,212,0.05))"
                          : c.fieldType === "Cone"
                          ? "linear-gradient(90deg, rgba(245,158,11,0.4), rgba(245,158,11,0.05))"
                          : "linear-gradient(90deg, rgba(120,57,238,0.3), rgba(120,57,238,0.1))",
                        borderRadius: "4px",
                      }}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="flex items-center" style={{ gap: "var(--space-2)", marginTop: "var(--space-4)" }}>
        <Button variant="outline" size="sm" onClick={onBack} style={{ fontSize: "var(--text-xs)", fontFamily: FG, borderRadius: "var(--radius-button)" }}>
          <ChevronLeft className="w-3.5 h-3.5 mr-1" /> Back
        </Button>
        <div className="flex-1" />
        <Button
          size="sm"
          className="bg-foreground text-background hover:bg-foreground/90"
          style={{ fontSize: "var(--text-xs)", fontFamily: FG, borderRadius: "var(--radius-button)" }}
          onClick={onNext}
          disabled={total === 0}
        >
          Next <ChevronRight className="w-3.5 h-3.5 ml-1" />
        </Button>
      </div>
    </div>
  );
}


// === STEP 4 ===
function Step4Summary({
  drones, cdAssets, waves, totalDrones, totalCD, onBack, onStart,
}: {
  drones: SimDroneType[]; cdAssets: SimCDType[]; waves: WaveRow[];
  totalDrones: number; totalCD: number;
  onBack: () => void; onStart: () => void;
}) {
  return (
    <div>
      <SectionLabel>Pre-Start Summary</SectionLabel>

      {/* Duration */}
      <div className="rounded-[var(--radius-card)] border border-border flex items-center" style={{ padding: "var(--space-3)", marginBottom: "var(--space-3)", gap: "var(--space-2)" }}>
        <Clock className="w-4 h-4" style={{ color: "var(--muted-foreground)" }} />
        <div>
          <span style={{ fontSize: "var(--text-xs)", fontWeight: 600, fontFamily: FG, color: "var(--foreground)" }}>Duration: 20:00</span>
          <span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG, marginLeft: "var(--space-2)" }}>(Fixed MVP)</span>
        </div>
        <div className="flex-1" />
        <Badge variant="outline" style={{ fontSize: "var(--text-2xs)", fontFamily: FG }}>Locked</Badge>
      </div>

      {/* Drone summary */}
      <div className="rounded-[var(--radius-card)] border border-border" style={{ padding: "var(--space-3)", marginBottom: "var(--space-2)" }}>
        <span style={{ fontSize: "var(--text-xs)", fontWeight: 600, fontFamily: FG, color: "var(--foreground)", display: "block", marginBottom: "var(--space-2)" }}>
          Drone Waves ({totalDrones} drones, {waves.length} waves)
        </span>
        {drones.filter(d => d.quantity > 0).map(d => (
          <div key={d.id} className="flex items-center justify-between" style={{ marginBottom: "4px" }}>
            <span style={{ fontSize: "var(--text-2xs)", fontFamily: FG, color: "var(--card-foreground)" }}>{d.name}</span>
            <span style={{ fontSize: "var(--text-2xs)", fontFamily: FG, fontWeight: 600, color: "var(--foreground)" }}>x{d.quantity}</span>
          </div>
        ))}
      </div>

      {/* CD summary */}
      <div className="rounded-[var(--radius-card)] border border-border" style={{ padding: "var(--space-3)", marginBottom: "var(--space-4)" }}>
        <span style={{ fontSize: "var(--text-xs)", fontWeight: 600, fontFamily: FG, color: "var(--foreground)", display: "block", marginBottom: "var(--space-2)" }}>
          Counter-Drone Inventory ({totalCD} assets)
        </span>
        {cdAssets.filter(c => c.quantity > 0).map(c => (
          <div key={c.id} className="flex items-center justify-between" style={{ marginBottom: "4px" }}>
            <div className="flex items-center" style={{ gap: "var(--space-1)" }}>
              <span style={{ fontSize: "var(--text-2xs)", fontFamily: FG, color: "var(--card-foreground)" }}>{c.name}</span>
              <Badge
                style={{
                  fontSize: "var(--text-2xs)", fontFamily: FG, padding: "0 var(--space-1)",
                  backgroundColor: c.fieldType === "Dome" ? "color-mix(in srgb, var(--chart-cyan) 12%, transparent)" : c.fieldType === "Cone" ? "color-mix(in srgb, var(--chart-amber) 12%, transparent)" : "color-mix(in srgb, var(--primary) 12%, transparent)",
                  color: c.fieldType === "Dome" ? "var(--chart-cyan)" : c.fieldType === "Cone" ? "var(--chart-amber)" : "var(--primary)",
                  border: "none",
                }}
              >
                {c.fieldType}
              </Badge>
            </div>
            <span style={{ fontSize: "var(--text-2xs)", fontFamily: FG, fontWeight: 600, color: "var(--foreground)" }}>x{c.quantity}</span>
          </div>
        ))}
      </div>

      {/* Actions */}
      <div className="flex items-center" style={{ gap: "var(--space-2)" }}>
        <Button variant="outline" size="sm" onClick={onBack} style={{ fontSize: "var(--text-xs)", fontFamily: FG, borderRadius: "var(--radius-button)" }}>
          <ChevronLeft className="w-3.5 h-3.5 mr-1" /> Edit
        </Button>
        <div className="flex-1" />
        <Button
          size="sm"
          className="bg-foreground text-background hover:bg-foreground/90"
          style={{ fontSize: "var(--text-xs)", fontFamily: FG, borderRadius: "var(--radius-button)" }}
          onClick={onStart}
          disabled={totalDrones === 0 || totalCD === 0}
        >
          <Play className="w-3.5 h-3.5 mr-1" /> Start Simulation
        </Button>
      </div>
    </div>
  );
}


// ======================================
// LIVE PANEL
// ======================================
function LivePanel({
  simTime, phase, speed, setSpeed, liveDrones, liveCDs,
  activeDroneCount, neutralizedCount, escapedCount, activeCDCount,
  highEscapeRate, totalCDSelected,
  onPause, onResume, onRestart, onDeploy, formatSimTime,
  detectionOpen, setDetectionOpen, aiOpen, setAiOpen,
  aiSuggestions, onAcceptAI,
}: {
  simTime: number; phase: SimPhase; speed: SimSpeed; setSpeed: (s: SimSpeed) => void;
  liveDrones: SimLiveDrone[]; liveCDs: SimLiveCDAsset[];
  activeDroneCount: number; neutralizedCount: number; escapedCount: number; activeCDCount: number;
  highEscapeRate: boolean; totalCDSelected: number;
  onPause: () => void; onResume: () => void; onRestart: () => void;
  onDeploy: (id: string) => void; formatSimTime: (s: number) => string;
  detectionOpen: boolean; setDetectionOpen: (v: boolean) => void;
  aiOpen: boolean; setAiOpen: (v: boolean) => void;
  aiSuggestions: AISuggestion[]; onAcceptAI: (id: string) => void;
}) {
  return (
    <div style={{ padding: "var(--space-3)" }}>
      {/* HUD */}
      <div
        className="rounded-[var(--radius-card)] border"
        style={{
          padding: "var(--space-3)",
          marginBottom: "var(--space-3)",
          borderColor: highEscapeRate ? "var(--chart-red)" : "var(--border)",
          backgroundColor: highEscapeRate ? "rgba(239,68,68,0.04)" : "var(--card)",
          transition: "all 600ms ease",
        }}
      >
        {/* Timer row */}
        <div className="flex items-center justify-between" style={{ marginBottom: "var(--space-2)" }}>
          <div className="flex items-center" style={{ gap: "var(--space-2)" }}>
            <Clock className="w-3.5 h-3.5" style={{ color: "var(--primary)" }} />
            <span style={{ fontSize: "var(--text-sm)", fontWeight: 700, fontFamily: FG, color: "var(--foreground)", fontVariantNumeric: "tabular-nums" }}>
              {formatSimTime(simTime)}
            </span>
            <span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG }}>/20:00</span>
          </div>
          <Progress value={(simTime / 1200) * 100} className="w-16 h-1.5" />
        </div>

        {/* Metrics grid */}
        <div className="grid grid-cols-3" style={{ gap: "var(--space-2)" }}>
          <HUDMetric label="Active" value={activeDroneCount} color="var(--chart-amber)" />
          <HUDMetric label="Neutralized" value={neutralizedCount} color="var(--chart-green)" />
          <HUDMetric label="Escaped" value={escapedCount} color={highEscapeRate ? "var(--chart-red)" : "var(--muted-foreground)"} />
          <HUDMetric label="Remaining" value={totalCDSelected - activeCDCount} color="var(--chart-cyan)" />
          <HUDMetric label="Active CD" value={activeCDCount} color="var(--primary)" />
          <HUDMetric label="Speed" value={`${speed}x`} color="var(--muted-foreground)" />
        </div>
      </div>

      {/* ── Tactical Mini-Map ── */}
      <SectionLabel>Tactical View</SectionLabel>
      <SimTacticalMiniMap liveDrones={liveDrones} liveCDs={liveCDs} />

      <Separator style={{ marginBottom: "var(--space-3)" }} />

      {/* Controls */}
      <div className="flex items-center" style={{ gap: "var(--space-2)", marginBottom: "var(--space-3)" }}>
        {phase === "running" ? (
          <Button variant="outline" size="sm" onClick={onPause} style={{ fontSize: "var(--text-xs)", fontFamily: FG, borderRadius: "var(--radius-button)" }}>
            <Pause className="w-3.5 h-3.5 mr-1" /> Pause
          </Button>
        ) : (
          <Button variant="outline" size="sm" onClick={onResume} style={{ fontSize: "var(--text-xs)", fontFamily: FG, borderRadius: "var(--radius-button)" }}>
            <Play className="w-3.5 h-3.5 mr-1" /> Resume
          </Button>
        )}

        {/* Speed chips */}
        <div className="flex items-center bg-secondary/60 rounded-[var(--radius)]" style={{ padding: "4px", gap: "4px" }}>
          {([1, 2, 4] as SimSpeed[]).map(s => (
            <button
              key={s}
              className="transition-colors"
              style={{
                padding: "4px var(--space-2)",
                borderRadius: "calc(var(--radius) - 2px)",
                fontSize: "var(--text-2xs)", fontWeight: 600, fontFamily: FG,
                backgroundColor: speed === s ? "var(--foreground)" : "transparent",
                color: speed === s ? "var(--background)" : "var(--muted-foreground)",
              }}
              onClick={() => setSpeed(s)}
            >
              {s}x
            </button>
          ))}
        </div>

        <div className="flex-1" />

        <Button variant="outline" size="sm" onClick={onRestart} style={{ fontSize: "var(--text-xs)", fontFamily: FG, borderRadius: "var(--radius-button)" }}>
          <RotateCcw className="w-3 h-3 mr-1" /> Restart
        </Button>
      </div>

      <Separator style={{ marginBottom: "var(--space-3)" }} />

      {/* CD Inventory */}
      <SectionLabel>Counter-Drone Assets</SectionLabel>
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)", marginBottom: "var(--space-3)" }}>
        {liveCDs.map(c => (
          <CDInventoryCard key={c.id} asset={c} onDeploy={() => onDeploy(c.id)} />
        ))}
      </div>

      <Separator style={{ marginBottom: "var(--space-3)" }} />

      {/* Drone Detection Details */}
      <Collapsible open={detectionOpen} onOpenChange={setDetectionOpen}>
        <CollapsibleTrigger asChild>
          <button className="w-full flex items-center justify-between" style={{ marginBottom: "var(--space-2)" }}>
            <SectionLabel>Drone Detection ({liveDrones.length})</SectionLabel>
            {detectionOpen ? <ChevronUp className="w-3.5 h-3.5" style={{ color: "var(--muted-foreground)" }} /> : <ChevronDown className="w-3.5 h-3.5" style={{ color: "var(--muted-foreground)" }} />}
          </button>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-1)", marginBottom: "var(--space-3)" }}>
            {liveDrones.map(d => (
              <DroneDetectionRow key={d.id} drone={d} />
            ))}
          </div>
        </CollapsibleContent>
      </Collapsible>

      <Separator style={{ marginBottom: "var(--space-3)" }} />

      {/* AI Suggestions */}
      <Collapsible open={aiOpen} onOpenChange={setAiOpen}>
        <CollapsibleTrigger asChild>
          <button className="w-full flex items-center justify-between" style={{ marginBottom: "var(--space-2)" }}>
            <div className="flex items-center" style={{ gap: "var(--space-1)" }}>
              <Sparkles className="w-3.5 h-3.5" style={{ color: "var(--primary)" }} />
              <SectionLabel>AI Suggestions</SectionLabel>
            </div>
            {aiOpen ? <ChevronUp className="w-3.5 h-3.5" style={{ color: "var(--muted-foreground)" }} /> : <ChevronDown className="w-3.5 h-3.5" style={{ color: "var(--muted-foreground)" }} />}
          </button>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
            {aiSuggestions.map(s => (
              <div key={s.id} className="rounded-[var(--radius-card)] border border-border" style={{ padding: "var(--space-3)" }}>
                <div className="flex items-center" style={{ gap: "var(--space-1)", marginBottom: "var(--space-1)" }}>
                  <Sparkles className="w-3 h-3" style={{ color: "var(--primary)" }} />
                  <span style={{ fontSize: "var(--text-2xs)", fontWeight: 600, fontFamily: FG, color: "var(--foreground)" }}>{s.assetType}</span>
                </div>
                <span style={{ fontSize: "var(--text-2xs)", fontFamily: FG, color: "var(--muted-foreground)", display: "block", marginBottom: "var(--space-1)" }}>
                  {s.placement}
                </span>
                <span style={{ fontSize: "var(--text-2xs)", fontFamily: FG, color: "var(--muted-foreground)", display: "block", marginBottom: "var(--space-2)", fontStyle: "italic" }}>
                  {s.reason}
                </span>
                <div className="flex items-center" style={{ gap: "var(--space-1)" }}>
                  <Button
                    size="sm"
                    className="bg-foreground text-background hover:bg-foreground/90 h-6"
                    style={{ fontSize: "var(--text-2xs)", fontFamily: FG, borderRadius: "var(--radius-button)", padding: "0 var(--space-2)" }}
                    onClick={() => onAcceptAI(s.id)}
                  >
                    Accept & Deploy
                  </Button>
                  <Button variant="outline" size="sm" className="h-6" style={{ fontSize: "var(--text-2xs)", fontFamily: FG, borderRadius: "var(--radius-button)", padding: "0 var(--space-2)" }}>
                    Reject
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}


// ======================================
// RESULTS PANEL
// ======================================
function ResultsPanel({
  results, onReplay, onModify, onExit,
}: {
  results: SimResults; onReplay: () => void; onModify: () => void; onExit: () => void;
}) {
  return (
    <div style={{ padding: "var(--space-3)" }}>
      <SectionLabel>Simulation Complete</SectionLabel>

      {/* Composite Score */}
      <div
        className="rounded-[var(--radius-card)] border-2 flex flex-col items-center justify-center"
        style={{
          padding: "var(--space-5)",
          marginBottom: "var(--space-4)",
          borderColor: results.compositeScore >= 70 ? "var(--chart-green)" : results.compositeScore >= 40 ? "var(--chart-amber)" : "var(--chart-red)",
          backgroundColor: results.compositeScore >= 70 ? "rgba(34,197,94,0.06)" : results.compositeScore >= 40 ? "rgba(245,158,11,0.06)" : "rgba(239,68,68,0.06)",
        }}
      >
        <span style={{ fontSize: "var(--text-2xs)", fontFamily: FG, color: "var(--muted-foreground)", fontWeight: 600 }}>COMPOSITE SCORE</span>
        <span style={{
          fontSize: "var(--text-3xl)", fontWeight: 700, fontFamily: FG,
          color: results.compositeScore >= 70 ? "var(--chart-green)" : results.compositeScore >= 40 ? "var(--chart-amber)" : "var(--chart-red)",
          lineHeight: 1.2,
        }}>
          {results.compositeScore}
        </span>
        <span style={{ fontSize: "var(--text-2xs)", color: "var(--muted-foreground)", fontFamily: FG, marginTop: "var(--space-1)" }}>
          / 100
        </span>
      </div>

      {/* Metric bars */}
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)", marginBottom: "var(--space-4)" }}>
        <ResultMetric label="Total Drones" value={String(results.totalDrones)} />
        <ResultMetric label="Detection Rate" value={`${results.detectionRate}%`} percent={results.detectionRate} color="var(--chart-cyan)" />
        <ResultMetric label="Neutralisation Rate" value={`${results.neutralisationRate}%`} percent={results.neutralisationRate} color="var(--chart-green)" />
        <ResultMetric label="Avg Neutralisation Time" value={`${results.avgNeutralisationTime}s`} />
        <ResultMetric label="Resource Efficiency" value={`${results.resourceEfficiency}%`} percent={results.resourceEfficiency} color="var(--chart-amber)" />
      </div>

      {/* Composite explanation */}
      <div className="rounded-[var(--radius)] border border-border" style={{ padding: "var(--space-2) var(--space-3)", marginBottom: "var(--space-4)" }}>
        <div className="flex items-center" style={{ gap: "var(--space-1)", marginBottom: "var(--space-1)" }}>
          <Info className="w-3 h-3" style={{ color: "var(--muted-foreground)" }} />
          <span style={{ fontSize: "var(--text-2xs)", fontWeight: 600, fontFamily: FG, color: "var(--muted-foreground)" }}>Score Breakdown</span>
        </div>
        <p style={{ fontSize: "var(--text-2xs)", fontFamily: FG, color: "var(--muted-foreground)", lineHeight: 1.4 }}>
          Weighted sum: Detection (30%) + Neutralisation (35%) + Resource Efficiency (20%) + Coverage Consistency (15%).
        </p>
      </div>

      {/* Actions */}
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
        <Button
          className="w-full bg-foreground text-background hover:bg-foreground/90"
          style={{ fontSize: "var(--text-xs)", fontFamily: FG, borderRadius: "var(--radius-button)" }}
          onClick={onReplay}
        >
          <RotateCcw className="w-3.5 h-3.5 mr-1" /> Replay
        </Button>
        <Button variant="outline" className="w-full" style={{ fontSize: "var(--text-xs)", fontFamily: FG, borderRadius: "var(--radius-button)" }} onClick={onModify}>
          Modify Setup
        </Button>
        <Button variant="outline" className="w-full" style={{ fontSize: "var(--text-xs)", fontFamily: FG, borderRadius: "var(--radius-button)" }} onClick={onExit}>
          Exit Simulator
        </Button>
      </div>
    </div>
  );
}


// ======================================
// SHARED MICRO-COMPONENTS
// ======================================

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <span style={{ fontSize: "var(--text-xs)", fontWeight: 600, fontFamily: FG, color: "var(--foreground)", display: "block", marginBottom: "var(--space-2)" }}>
      {children}
    </span>
  );
}

function StatChip({ label, value }: { label: string; value: string }) {
  return (
    <span
      className="rounded-[4px]"
      style={{
        padding: "0px var(--space-1)",
        fontSize: "var(--text-2xs)", fontFamily: FG,
        backgroundColor: "var(--secondary)",
        color: "var(--card-foreground)",
      }}
    >
      <span style={{ color: "var(--muted-foreground)" }}>{label}: </span>
      {value}
    </span>
  );
}

function QuantityStepper({ value, onMinus, onPlus, disabled }: { value: number; onMinus: () => void; onPlus: () => void; disabled?: boolean }) {
  return (
    <div className="flex items-center rounded-[var(--radius)] border border-border" style={{ height: "24px" }}>
      <button
        className="flex items-center justify-center hover:bg-secondary transition-colors"
        style={{ width: "24px", height: "100%", borderRight: "1px solid var(--border)" }}
        onClick={onMinus}
        disabled={value === 0}
      >
        <Minus className="w-3 h-3" style={{ color: value === 0 ? "var(--border)" : "var(--foreground)" }} />
      </button>
      <span style={{
        width: "28px", textAlign: "center",
        fontSize: "var(--text-xs)", fontWeight: 600, fontFamily: FG, color: "var(--foreground)",
      }}>
        {value}
      </span>
      <button
        className="flex items-center justify-center hover:bg-secondary transition-colors"
        style={{ width: "24px", height: "100%", borderLeft: "1px solid var(--border)" }}
        onClick={onPlus}
        disabled={disabled}
      >
        <Plus className="w-3 h-3" style={{ color: disabled ? "var(--border)" : "var(--foreground)" }} />
      </button>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ marginBottom: "var(--space-1)" }}>
      <span style={{ fontSize: "var(--text-2xs)", fontWeight: 600, fontFamily: FG, color: "var(--muted-foreground)" }}>{label}</span>
      <span style={{ fontSize: "var(--text-2xs)", fontFamily: FG, color: "var(--card-foreground)", display: "block" }}>{value}</span>
    </div>
  );
}

function HUDMetric({ label, value, color }: { label: string; value: string | number; color: string }) {
  return (
    <div className="flex flex-col items-center rounded-[var(--radius)] bg-secondary/50" style={{ padding: "var(--space-1) var(--space-2)" }}>
      <span style={{ fontSize: "var(--text-sm)", fontWeight: 700, fontFamily: FG, color, fontVariantNumeric: "tabular-nums", lineHeight: 1.2 }}>
        {value}
      </span>
      <span style={{ fontSize: "var(--text-2xs)", fontFamily: FG, color: "var(--muted-foreground)" }}>{label}</span>
    </div>
  );
}

function CDInventoryCard({ asset, onDeploy }: { asset: SimLiveCDAsset; onDeploy: () => void }) {
  const statusColors: Record<CDDeployStatus, string> = {
    Available: "var(--chart-green)",
    Deploying: "var(--chart-amber)",
    Active: "var(--chart-cyan)",
    Cooldown: "var(--chart-slate)",
  };
  const statusBg: Record<CDDeployStatus, string> = {
    Available: "color-mix(in srgb, var(--chart-green) 10%, transparent)",
    Deploying: "color-mix(in srgb, var(--chart-amber) 10%, transparent)",
    Active: "color-mix(in srgb, var(--chart-cyan) 10%, transparent)",
    Cooldown: "color-mix(in srgb, var(--chart-slate) 10%, transparent)",
  };

  return (
    <div className="rounded-[var(--radius)] border border-border" style={{ padding: "var(--space-2) var(--space-3)" }}>
      <div className="flex items-center" style={{ gap: "var(--space-2)", marginBottom: "var(--space-1)" }}>
        <Shield className="w-3 h-3" style={{ color: statusColors[asset.status] }} />
        <span style={{ fontSize: "var(--text-2xs)", fontWeight: 600, fontFamily: FG, color: "var(--foreground)", flex: 1 }}>{asset.name}</span>
        <span
          className="rounded-full"
          style={{
            fontSize: "var(--text-2xs)", fontFamily: FG, fontWeight: 600,
            padding: "0 var(--space-2)",
            backgroundColor: statusBg[asset.status],
            color: statusColors[asset.status],
          }}
        >
          {asset.status}
        </span>
      </div>
      <div className="flex items-center" style={{ gap: "var(--space-1)" }}>
        <span style={{ fontSize: "var(--text-2xs)", fontFamily: FG, color: "var(--muted-foreground)" }}>{asset.id} | {asset.fieldType}</span>
        <div className="flex-1" />
        {asset.status === "Available" && (
          <Button
            size="sm"
            className="h-5 bg-foreground text-background hover:bg-foreground/90"
            style={{ fontSize: "var(--text-2xs)", fontFamily: FG, borderRadius: "var(--radius-button)", padding: "0 var(--space-2)" }}
            onClick={onDeploy}
          >
            Deploy
          </Button>
        )}
        {(asset.status === "Deploying" || asset.status === "Active" || asset.status === "Cooldown") && (
          <span style={{ fontSize: "var(--text-2xs)", fontFamily: FG, color: statusColors[asset.status], fontVariantNumeric: "tabular-nums" }}>
            {asset.timer}s
          </span>
        )}
      </div>
    </div>
  );
}

function DroneDetectionRow({ drone }: { drone: SimLiveDrone }) {
  const stateColors: Record<DroneDetectionState, string> = {
    Unknown: "var(--chart-slate)",
    Detected: "var(--chart-amber)",
    Confirmed: "var(--chart-cyan)",
    Lost: "var(--chart-red)",
    Neutralized: "var(--chart-green)",
    Escaped: "var(--muted-foreground)",
  };
  const stateBg: Record<DroneDetectionState, string> = {
    Unknown: "rgba(148,163,184,0.1)",
    Detected: "rgba(245,158,11,0.1)",
    Confirmed: "rgba(6,182,212,0.1)",
    Lost: "rgba(239,68,68,0.1)",
    Neutralized: "rgba(34,197,94,0.1)",
    Escaped: "rgba(148,163,184,0.05)",
  };

  return (
    <div className="flex items-center rounded-[var(--radius)]" style={{ padding: "var(--space-1) var(--space-2)", gap: "var(--space-2)" }}>
      <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: stateColors[drone.detection], flexShrink: 0 }} />
      <span style={{ fontSize: "var(--text-2xs)", fontFamily: FG, color: "var(--foreground)", fontWeight: 500, flex: 1, minWidth: 0 }} className="truncate">{drone.id}</span>
      <span
        className="rounded-full shrink-0"
        style={{
          fontSize: "var(--text-2xs)", fontFamily: FG, fontWeight: 600,
          padding: "0px var(--space-1)",
          backgroundColor: stateBg[drone.detection],
          color: stateColors[drone.detection],
        }}
      >
        {drone.detection}
      </span>
      {/* Confidence meter */}
      <div className="shrink-0" style={{ width: "28px", height: "4px", borderRadius: "2px", backgroundColor: "var(--secondary)" }}>
        <div
          style={{
            width: `${Math.round(drone.confidence * 100)}%`,
            height: "100%",
            borderRadius: "2px",
            backgroundColor: stateColors[drone.detection],
            transition: "width 300ms ease",
          }}
        />
      </div>
      <span style={{ fontSize: "var(--text-2xs)", fontFamily: FG, color: "var(--muted-foreground)", fontVariantNumeric: "tabular-nums", width: "22px", textAlign: "right", flexShrink: 0 }}>
        {drone.confidence.toFixed(1)}
      </span>
    </div>
  );
}

function ResultMetric({ label, value, percent, color }: { label: string; value: string; percent?: number; color?: string }) {
  return (
    <div>
      <div className="flex items-center justify-between" style={{ marginBottom: "var(--space-1)" }}>
        <span style={{ fontSize: "var(--text-2xs)", fontFamily: FG, color: "var(--muted-foreground)" }}>{label}</span>
        <span style={{ fontSize: "var(--text-xs)", fontFamily: FG, fontWeight: 600, color: "var(--foreground)" }}>{value}</span>
      </div>
      {percent !== undefined && (
        <div style={{ height: "6px", borderRadius: "3px", backgroundColor: "var(--secondary)" }}>
          <div
            style={{
              height: "100%",
              width: `${percent}%`,
              borderRadius: "3px",
              backgroundColor: color || "var(--primary)",
              transition: "width 600ms ease",
            }}
          />
        </div>
      )}
    </div>
  );
}

// ======================================
// TACTICAL MINI-MAP
// ======================================
function SimTacticalMiniMap({ liveDrones, liveCDs }: { liveDrones: SimLiveDrone[]; liveCDs: SimLiveCDAsset[] }) {
  return (
    <div
      className="rounded-[var(--radius-card)] border border-border overflow-hidden"
      style={{
        marginBottom: "var(--space-3)",
        backgroundColor: "rgba(15,23,42,0.95)",
        position: "relative",
        height: 220,
      }}
    >
      <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet">
        {[20, 40, 60, 80].map(v => (
          <g key={v}>
            <line x1={v} y1="0" x2={v} y2="100" stroke="rgba(148,163,184,0.08)" strokeWidth="0.3" />
            <line x1="0" y1={v} x2="100" y2={v} stroke="rgba(148,163,184,0.08)" strokeWidth="0.3" />
          </g>
        ))}
        {liveCDs.map((cd) => {
          const rangeR = cd.fieldType === "Dome" ? 18 : cd.fieldType === "Cone" ? 14 : 10;
          const clr = cd.fieldType === "Dome" ? "rgba(6,182,212," : cd.fieldType === "Cone" ? "rgba(245,158,11," : "rgba(97,114,243,";
          const isActive = cd.status === "Active";
          return (
            <g key={cd.id}>
              {isActive && (
                <g>
                  <circle cx={cd.x} cy={cd.y} r={rangeR} fill={clr + "0.06)"} stroke={clr + "0.4)"} strokeWidth="0.4" strokeDasharray="2 1.5">
                    <animate attributeName="r" values={`${rangeR - 1};${rangeR + 1};${rangeR - 1}`} dur="3s" repeatCount="indefinite" />
                  </circle>
                  <circle cx={cd.x} cy={cd.y} r={rangeR * 0.6} fill="none" stroke={clr + "0.2)"} strokeWidth="0.25" strokeDasharray="1.5 2" />
                  {cd.fieldType === "Dome" && (
                    <circle cx={cd.x} cy={cd.y} r={rangeR * 0.3} fill={clr + "0.1)"} stroke={clr + "0.35)"} strokeWidth="0.3">
                      <animate attributeName="opacity" values="0.3;0.6;0.3" dur="2s" repeatCount="indefinite" />
                    </circle>
                  )}
                  {cd.fieldType === "Cone" && (
                    <path d={`M ${cd.x},${cd.y} L ${cd.x - rangeR * 0.5},${cd.y - rangeR} A ${rangeR * 0.6} ${rangeR * 0.6} 0 0 1 ${cd.x + rangeR * 0.5},${cd.y - rangeR} Z`} fill={clr + "0.08)"} stroke={clr + "0.3)"} strokeWidth="0.3" />
                  )}
                </g>
              )}
              <rect x={cd.x - 2} y={cd.y - 2} width="4" height="4" rx="0.5" fill={isActive ? clr + "0.9)" : "rgba(148,163,184,0.4)"} stroke={isActive ? clr + "1)" : "rgba(148,163,184,0.6)"} strokeWidth="0.4" />
              <text x={cd.x} y={cd.y + 5.5} fill="rgba(148,163,184,0.6)" fontSize="2.5" fontFamily="'Figtree', sans-serif" textAnchor="middle">{cd.id.replace("SIM-", "")}</text>
            </g>
          );
        })}
        {liveDrones.map(d => {
          if (d.detection === "Escaped") return null;
          const isN = d.detection === "Neutralized";
          const dc = isN ? "rgba(34,197,94," : d.detection === "Confirmed" ? "rgba(240,68,56," : d.detection === "Detected" ? "rgba(245,158,11," : "rgba(148,163,184,";
          const nearest = liveCDs.filter(c => c.status === "Active").reduce<{ cd: SimLiveCDAsset | null; dist: number }>((b, cd) => {
            const dist = Math.sqrt((d.x - cd.x) ** 2 + (d.y - cd.y) ** 2);
            return dist < b.dist ? { cd, dist } : b;
          }, { cd: null, dist: Infinity });
          const eng = nearest.cd;
          const rng = eng ? (eng.fieldType === "Dome" ? 18 : eng.fieldType === "Cone" ? 14 : 10) : 0;
          const inR = nearest.dist <= rng && eng;
          return (
            <g key={d.id}>
              {inR && eng && !isN && (
                <g>
                  <line x1={eng.x} y1={eng.y} x2={d.x} y2={d.y} stroke={dc + "0.5)"} strokeWidth="0.5" strokeDasharray="1.5 1">
                    <animate attributeName="stroke-dashoffset" values="0;-5" dur="0.4s" repeatCount="indefinite" />
                  </line>
                  <polygon points={`${eng.x},${eng.y} ${d.x + 1.5},${d.y + 1.5} ${d.x - 1.5},${d.y - 1.5}`} fill={dc + "0.06)"} stroke={dc + "0.2)"} strokeWidth="0.2" />
                </g>
              )}
              {isN && (
                <g>
                  <circle cx={d.x} cy={d.y} r="3" fill="none" stroke="rgba(34,197,94,0.5)" strokeWidth="0.4">
                    <animate attributeName="r" values="2;4;2" dur="1.5s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.6;0.15;0.6" dur="1.5s" repeatCount="indefinite" />
                  </circle>
                  <line x1={d.x - 1.5} y1={d.y - 1.5} x2={d.x + 1.5} y2={d.y + 1.5} stroke="rgba(34,197,94,0.7)" strokeWidth="0.4" />
                  <line x1={d.x + 1.5} y1={d.y - 1.5} x2={d.x - 1.5} y2={d.y + 1.5} stroke="rgba(34,197,94,0.7)" strokeWidth="0.4" />
                </g>
              )}
              {!isN && (
                <g>
                  <circle cx={d.x} cy={d.y} r="1.8" fill={dc + "0.85)"} stroke={dc + "1)"} strokeWidth="0.3" />
                  <line x1={d.x} y1={d.y} x2={d.x + Math.cos(d.heading * Math.PI / 180) * 3.5} y2={d.y + Math.sin(d.heading * Math.PI / 180) * 3.5} stroke={dc + "0.6)"} strokeWidth="0.3" />
                  {inR && (
                    <circle cx={d.x} cy={d.y} r="2.5" fill="none" stroke={dc + "0.6)"} strokeWidth="0.3">
                      <animate attributeName="r" values="2;4;2" dur="0.8s" repeatCount="indefinite" />
                      <animate attributeName="opacity" values="0.6;0;0.6" dur="0.8s" repeatCount="indefinite" />
                    </circle>
                  )}
                </g>
              )}
              <text x={d.x} y={d.y - 3} fill={dc + "0.8)"} fontSize="2" fontFamily="'Figtree', sans-serif" textAnchor="middle" fontWeight="600">{d.id.replace("SIM-", "")}</text>
            </g>
          );
        })}
      </svg>
      <div className="absolute flex items-center" style={{ bottom: 4, left: 4, gap: "var(--space-2)" }}>
        {[
          { c: "rgba(240,68,56,0.85)", l: "Hostile" },
          { c: "rgba(6,182,212,0.85)", l: "CD Active" },
          { c: "rgba(34,197,94,0.85)", l: "Neutralized" },
        ].map(item => (
          <div key={item.l} className="flex items-center" style={{ gap: 4 }}>
            <div style={{ width: 5, height: 5, borderRadius: "50%", backgroundColor: item.c }} />
            <span style={{ fontSize: 8, fontFamily: FG, color: "rgba(148,163,184,0.7)" }}>{item.l}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
