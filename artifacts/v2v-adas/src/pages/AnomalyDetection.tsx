import { useEffect, useState, useCallback } from "react";
import {
  generateInitialVehicles,
  updateVehicles,
  riskColor,
  Vehicle,
  AnomalyType,
} from "@/lib/simulation";
import { Shield, ShieldCheck, ShieldAlert } from "lucide-react";

function anomalyBg(a: AnomalyType) {
  if (a === "none") return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400";
  if (a === "Fake Node") return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400";
  if (a === "Suspicious Packet") return "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400";
  return "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400";
}

export default function AnomalyDetection() {
  const [vehicles, setVehicles] = useState<Vehicle[]>(generateInitialVehicles);
  const [history, setHistory] = useState<{ ts: number; id: string; anomaly: AnomalyType; score: number }[]>([]);

  const update = useCallback(() => {
    setVehicles(prev => {
      const next = updateVehicles(prev);
      const flagged = next.filter(v => v.anomaly !== "none");
      if (flagged.length > 0) {
        setHistory(h => [
          ...flagged.map(v => ({ ts: Date.now(), id: v.id, anomaly: v.anomaly, score: v.riskScore })),
          ...h,
        ].slice(0, 40));
      }
      return next;
    });
  }, []);

  useEffect(() => {
    const interval = setInterval(update, 1800);
    return () => clearInterval(interval);
  }, [update]);

  const anomalous = vehicles.filter(v => v.anomaly !== "none");
  const clean = vehicles.filter(v => v.anomaly === "none");

  const typeCounts: Record<AnomalyType, number> = {
    "none": clean.length,
    "Fake Node": vehicles.filter(v => v.anomaly === "Fake Node").length,
    "Suspicious Packet": vehicles.filter(v => v.anomaly === "Suspicious Packet").length,
    "Malicious Speed": vehicles.filter(v => v.anomaly === "Malicious Speed").length,
  };

  return (
    <div className="p-6 space-y-4 h-full overflow-y-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground">Anomaly Detection</h1>
          <p className="text-muted-foreground text-sm">Cyber-secure V2V — Isolation Forest AI model monitoring all mesh nodes</p>
        </div>
        <div className={`flex items-center gap-2 text-sm px-3 py-1.5 rounded-lg border ${anomalous.length > 0 ? "border-red-400 text-red-500 bg-red-50 dark:bg-red-900/20" : "border-green-400 text-green-500 bg-green-50 dark:bg-green-900/20"}`}>
          {anomalous.length > 0 ? <ShieldAlert className="w-4 h-4" /> : <ShieldCheck className="w-4 h-4" />}
          {anomalous.length > 0 ? `${anomalous.length} threat(s) detected` : "Network Secure"}
        </div>
      </div>

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
        <TypeCard label="Clean Nodes" count={typeCounts["none"]} color="text-green-500" bg="bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-900/40" />
        <TypeCard label="Fake Nodes" count={typeCounts["Fake Node"]} color="text-red-500" bg="bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-900/40" />
        <TypeCard label="Suspicious Packets" count={typeCounts["Suspicious Packet"]} color="text-orange-500" bg="bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-900/40" />
        <TypeCard label="Malicious Speed" count={typeCounts["Malicious Speed"]} color="text-purple-500" bg="bg-purple-50 dark:bg-purple-900/20 border-purple-200 dark:border-purple-900/40" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <div className="bg-card border border-border rounded-xl p-4">
          <h3 className="text-sm font-semibold text-foreground mb-3">Node Anomaly Status</h3>
          <div className="space-y-2">
            {vehicles.map(v => (
              <div
                key={v.id}
                data-testid={`anomaly-node-${v.id}`}
                className="flex items-center gap-3 py-2.5 px-3 rounded-lg border border-border hover:bg-muted/30 transition-colors"
              >
                <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                  style={{ backgroundColor: riskColor(v.riskLevel) + "22" }}>
                  {v.anomaly === "none"
                    ? <ShieldCheck className="w-4 h-4 text-green-500" />
                    : <ShieldAlert className="w-4 h-4 text-red-500" />
                  }
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-foreground">{v.id}</span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${anomalyBg(v.anomaly)}`}>
                      {v.anomaly === "none" ? "Clean" : v.anomaly}
                    </span>
                  </div>
                  <div className="text-[10px] text-muted-foreground mt-0.5">
                    Speed: {v.speed.toFixed(0)} km/h · Risk: {Math.round(v.riskScore)}/100 · Signal: {v.signalStrength.toFixed(0)} dBm
                  </div>
                </div>
                <div className="text-xs font-mono text-muted-foreground">
                  {v.anomaly !== "none" ? "⚠ FLAGGED" : "✓ OK"}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-card border border-border rounded-xl p-4">
            <h3 className="text-sm font-semibold text-foreground mb-3">Isolation Forest Model</h3>
            <p className="text-xs text-muted-foreground mb-4 leading-relaxed">
              The Isolation Forest algorithm detects anomalies by randomly partitioning data. Anomalous
              vehicle nodes are isolated faster since they occupy sparse regions in the feature space.
            </p>
            <div className="space-y-3">
              {[
                { label: "Feature: Speed Pattern", pct: 82 },
                { label: "Feature: Signal Consistency", pct: 71 },
                { label: "Feature: Packet Frequency", pct: 65 },
                { label: "Feature: Position Continuity", pct: 58 },
              ].map(({ label, pct }) => (
                <div key={label}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-muted-foreground">{label}</span>
                    <span className="text-foreground font-mono">{pct}%</span>
                  </div>
                  <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                    <div className="h-full bg-primary rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-card border border-border rounded-xl p-4">
            <h3 className="text-sm font-semibold text-foreground mb-3">Detection History</h3>
            {history.length === 0 ? (
              <div className="text-xs text-muted-foreground text-center py-6">No anomalies detected yet</div>
            ) : (
              <div className="space-y-1.5 max-h-48 overflow-y-auto">
                {history.map((h, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs">
                    <span className="text-muted-foreground font-mono text-[10px]">{new Date(h.ts).toLocaleTimeString()}</span>
                    <span className="font-mono font-bold text-foreground">{h.id}</span>
                    <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${anomalyBg(h.anomaly)}`}>{h.anomaly}</span>
                    <span className="ml-auto text-muted-foreground">Risk {Math.round(h.score)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl p-4">
        <h3 className="text-sm font-semibold text-foreground mb-3">Anomaly Types &amp; Threat Model</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            {
              type: "Fake Node",
              icon: <Shield className="w-4 h-4 text-red-500" />,
              desc: "Rogue vehicle injecting false position/speed data into the mesh. Detected via device fingerprinting and data consistency checks.",
              mitig: "Automatic node blacklisting"
            },
            {
              type: "Suspicious Packet",
              icon: <Shield className="w-4 h-4 text-orange-500" />,
              desc: "Malformed or unexpectedly structured LoRa data packets that deviate from expected schema frequency and timing patterns.",
              mitig: "Packet signature validation"
            },
            {
              type: "Malicious Speed",
              icon: <Shield className="w-4 h-4 text-purple-500" />,
              desc: "Physically impossible speed transitions broadcast by a compromised node to trigger false emergency propagation.",
              mitig: "Physics-based anomaly filter"
            },
          ].map(({ type, icon, desc, mitig }) => (
            <div key={type} className="p-3 rounded-lg bg-muted/30 border border-border space-y-2">
              <div className="flex items-center gap-2">
                {icon}
                <span className="text-xs font-semibold text-foreground">{type}</span>
              </div>
              <p className="text-[11px] text-muted-foreground leading-snug">{desc}</p>
              <div className="text-[10px] font-mono text-primary">Mitigation: {mitig}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function TypeCard({ label, count, color, bg }: { label: string; count: number; color: string; bg: string }) {
  return (
    <div className={`rounded-xl p-4 border ${bg}`}>
      <div className={`text-2xl font-bold ${color}`}>{count}</div>
      <div className="text-xs text-muted-foreground mt-1">{label}</div>
    </div>
  );
}
