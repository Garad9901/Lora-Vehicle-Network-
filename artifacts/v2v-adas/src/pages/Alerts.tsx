import { useEffect, useState, useCallback } from "react";
import {
  generateInitialVehicles,
  updateVehicles,
  generateAlert,
  riskBadgeClass,
  riskColor,
  Vehicle,
  Alert,
} from "@/lib/simulation";
import { AlertTriangle, Bell, BellOff, Trash2 } from "lucide-react";

export default function Alerts() {
  const [vehicles, setVehicles] = useState<Vehicle[]>(generateInitialVehicles);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [paused, setPaused] = useState(false);
  const [filter, setFilter] = useState<string>("ALL");

  const update = useCallback(() => {
    if (paused) return;
    setVehicles(prev => {
      const next = updateVehicles(prev);
      const newAlert = generateAlert(next);
      if (newAlert) {
        setAlerts(a => [newAlert, ...a].slice(0, 50));
      }
      return next;
    });
  }, [paused]);

  useEffect(() => {
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [update]);

  const filtered = filter === "ALL"
    ? alerts
    : alerts.filter(a => a.severity === filter || a.type === filter);

  const counts = {
    CRITICAL: alerts.filter(a => a.severity === "CRITICAL").length,
    HIGH: alerts.filter(a => a.severity === "HIGH").length,
    MEDIUM: alerts.filter(a => a.severity === "MEDIUM").length,
  };

  const alertTypeIcons: Record<string, string> = {
    COLLISION_RISK: "COLLISION",
    OVERSPEED: "SPEED",
    HARD_BRAKE: "BRAKE",
    ANOMALY: "ANOMALY",
    CHAIN_RISK: "CHAIN",
  };

  return (
    <div className="p-6 space-y-4 h-full overflow-y-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground">Emergency Alerts</h1>
          <p className="text-muted-foreground text-sm">Real-time V2V mesh alert propagation across all nodes</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            data-testid="button-clear-alerts"
            onClick={() => setAlerts([])}
            className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground px-3 py-1.5 rounded-lg border border-border hover:bg-muted/50 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear
          </button>
          <button
            data-testid="button-pause-alerts"
            onClick={() => setPaused(p => !p)}
            className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border transition-colors ${paused ? "border-amber-400 text-amber-400 bg-amber-50 dark:bg-amber-900/20" : "border-border text-muted-foreground hover:text-foreground hover:bg-muted/50"}`}
          >
            {paused ? <BellOff className="w-3.5 h-3.5" /> : <Bell className="w-3.5 h-3.5" />}
            {paused ? "Paused" : "Live"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <SummaryCard label="Critical" count={counts.CRITICAL} color="text-red-500" bg="bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800/40" />
        <SummaryCard label="High" count={counts.HIGH} color="text-orange-500" bg="bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800/40" />
        <SummaryCard label="Medium" count={counts.MEDIUM} color="text-amber-500" bg="bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800/40" />
      </div>

      <div className="bg-card border border-border rounded-xl p-4">
        <div className="flex items-center gap-2 mb-4 flex-wrap">
          <span className="text-xs text-muted-foreground">Filter:</span>
          {["ALL", "CRITICAL", "HIGH", "MEDIUM", "COLLISION_RISK", "OVERSPEED", "HARD_BRAKE", "ANOMALY", "CHAIN_RISK"].map(f => (
            <button
              key={f}
              data-testid={`filter-${f.toLowerCase()}`}
              onClick={() => setFilter(f)}
              className={`text-xs px-2.5 py-1 rounded-full border transition-colors ${filter === f ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground hover:text-foreground hover:border-foreground/30"}`}
            >
              {f.replace(/_/g, " ")}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
            <AlertTriangle className="w-10 h-10 mb-3 opacity-20" />
            <p className="text-sm">No alerts matching this filter</p>
            <p className="text-xs mt-1 opacity-70">
              {paused ? "Alerts are paused" : "Monitoring active..."}
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map(alert => (
              <div
                key={alert.id}
                data-testid={`alert-row-${alert.id}`}
                className="flex items-start gap-3 p-3 rounded-lg border border-border hover:bg-muted/30 transition-colors"
              >
                <div className="shrink-0 mt-0.5">
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-[9px] font-bold"
                    style={{ backgroundColor: riskColor(alert.severity) }}
                  >
                    {alertTypeIcons[alert.type] || alert.type.slice(0, 4)}
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-foreground leading-snug">{alert.message}</p>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-[10px] text-muted-foreground font-mono">
                      {new Date(alert.timestamp).toLocaleTimeString()}
                    </span>
                    <span className="text-[10px] text-muted-foreground">{alert.type.replace(/_/g, " ")}</span>
                    <span className="text-[10px] font-mono text-muted-foreground">{alert.vehicleId}</span>
                  </div>
                </div>
                <span className={`shrink-0 text-[10px] px-2 py-0.5 rounded-full font-medium ${riskBadgeClass(alert.severity)}`}>
                  {alert.severity}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-card border border-border rounded-xl p-4">
        <h3 className="text-sm font-semibold text-foreground mb-3">Alert Types Explanation</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
          {[
            { type: "COLLISION RISK", desc: "Time-to-collision below safety threshold. LSTM model predicts imminent impact.", model: "LSTM / Gradient Boosting" },
            { type: "OVERSPEED", desc: "Vehicle exceeding safe speed for current traffic density and road conditions.", model: "Risk Scoring Engine" },
            { type: "HARD BRAKE", desc: "Sudden braking event detected via MPU6050 accelerometer.", model: "Driver Behavior Classifier" },
            { type: "ANOMALY", desc: "Isolation Forest flagged unusual behavior — possible fake node or malicious packet.", model: "Isolation Forest" },
            { type: "CHAIN RISK", desc: "Multi-vehicle pileup probability elevated based on cluster risk scores.", model: "Chain-Reaction AI" },
          ].map(({ type, desc, model }) => (
            <div key={type} className="p-3 rounded-lg bg-muted/30 border border-border">
              <div className="text-xs font-semibold text-foreground mb-1">{type}</div>
              <p className="text-[11px] text-muted-foreground leading-snug mb-2">{desc}</p>
              <div className="text-[10px] text-primary font-mono">{model}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function SummaryCard({ label, count, color, bg }: { label: string; count: number; color: string; bg: string }) {
  return (
    <div className={`rounded-xl p-4 border ${bg}`}>
      <div className={`text-2xl font-bold ${color}`}>{count}</div>
      <div className="text-xs text-muted-foreground mt-1">{label} Alerts</div>
    </div>
  );
}
