import { useEffect, useState, useCallback } from "react";
import {
  generateInitialVehicles,
  updateVehicles,
  computeMeshLinks,
  generateAlert,
  riskColor,
  riskBadgeClass,
  behaviorBadgeClass,
  Vehicle,
  Alert,
  MeshLink,
} from "@/lib/simulation";
import { AlertTriangle, Car, Radio, Zap, Shield, TrendingDown } from "lucide-react";

export default function Dashboard() {
  const [vehicles, setVehicles] = useState<Vehicle[]>(generateInitialVehicles);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [links, setLinks] = useState<MeshLink[]>([]);
  const [tick, setTick] = useState(0);

  const update = useCallback(() => {
    setVehicles(prev => {
      const next = updateVehicles(prev);
      setLinks(computeMeshLinks(next));
      setAlerts(prevAlerts => {
        const newAlert = generateAlert(next);
        if (!newAlert) return prevAlerts.slice(0, 15);
        return [newAlert, ...prevAlerts].slice(0, 15);
      });
      return next;
    });
    setTick(t => t + 1);
  }, []);

  useEffect(() => {
    const interval = setInterval(update, 1200);
    return () => clearInterval(interval);
  }, [update]);

  const critical = vehicles.filter(v => v.riskLevel === "CRITICAL").length;
  const high = vehicles.filter(v => v.riskLevel === "HIGH").length;
  const avgRisk = Math.round(vehicles.reduce((s, v) => s + v.riskScore, 0) / vehicles.length);
  const activeLinks = links.length;
  const anomalies = vehicles.filter(v => v.anomaly !== "none").length;

  return (
    <div className="p-6 space-y-6 overflow-y-auto h-full">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground">Mission Control</h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            AI-Driven Cooperative V2V ADAS — LoRa Mesh Network
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground bg-card border border-border rounded-lg px-3 py-1.5">
          <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
          Live · Update #{tick}
        </div>
      </div>

      <div className="grid grid-cols-2 xl:grid-cols-3 gap-4">
        <StatCard
          label="Active Vehicles"
          value={vehicles.length}
          icon={<Car className="w-4 h-4" />}
          color="text-blue-500"
          sub={`${activeLinks} mesh links`}
        />
        <StatCard
          label="Critical Alerts"
          value={critical + high}
          icon={<AlertTriangle className="w-4 h-4" />}
          color={critical > 0 ? "text-red-500" : "text-orange-400"}
          sub={`${critical} critical / ${high} high`}
          blink={critical > 0}
        />
        <StatCard
          label="Avg Risk Score"
          value={`${avgRisk}/100`}
          icon={<Zap className="w-4 h-4" />}
          color={avgRisk > 60 ? "text-red-500" : avgRisk > 40 ? "text-amber-400" : "text-green-500"}
          sub="Dynamic risk scoring"
        />
        <StatCard
          label="Mesh Links"
          value={activeLinks}
          icon={<Radio className="w-4 h-4" />}
          color="text-purple-500"
          sub="LoRa 100–150m range"
        />
        <StatCard
          label="Anomalies"
          value={anomalies}
          icon={<Shield className="w-4 h-4" />}
          color={anomalies > 0 ? "text-amber-400" : "text-green-500"}
          sub="Isolation Forest AI"
        />
        <StatCard
          label="Min TTC"
          value={`${Math.min(...vehicles.map(v => v.ttc)).toFixed(1)}s`}
          icon={<TrendingDown className="w-4 h-4" />}
          color={Math.min(...vehicles.map(v => v.ttc)) < 3 ? "text-red-500" : "text-blue-400"}
          sub="Time-to-collision"
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-foreground">Vehicle Risk Status</h2>
            <span className="text-xs text-muted-foreground">Real-time</span>
          </div>
          <div className="space-y-2">
            {vehicles.map(v => (
              <div
                key={v.id}
                data-testid={`vehicle-row-${v.id}`}
                className="flex items-center gap-3 py-2 px-3 rounded-lg hover:bg-muted/50 transition-colors"
              >
                <div
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: riskColor(v.riskLevel) }}
                />
                <span className="text-sm font-mono text-foreground w-16 shrink-0">{v.id}</span>
                <div className="flex-1 min-w-0">
                  <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${v.riskScore}%`,
                        backgroundColor: riskColor(v.riskLevel),
                      }}
                    />
                  </div>
                </div>
                <span className="text-xs text-muted-foreground w-10 text-right">{Math.round(v.riskScore)}</span>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${riskBadgeClass(v.riskLevel)}`}>
                  {v.riskLevel}
                </span>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${behaviorBadgeClass(v.behavior)}`}>
                  {v.behavior}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-foreground">Emergency Alert Feed</h2>
            <span className="text-xs text-muted-foreground">{alerts.length} events</span>
          </div>
          {alerts.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-32 text-muted-foreground">
              <Shield className="w-8 h-8 mb-2 opacity-30" />
              <p className="text-sm">All clear — no active alerts</p>
            </div>
          ) : (
            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {alerts.map(alert => (
                <div
                  key={alert.id}
                  data-testid={`alert-item-${alert.id}`}
                  className="flex items-start gap-2 py-2 px-3 rounded-lg bg-muted/30"
                >
                  <div
                    className="w-2 h-2 rounded-full shrink-0 mt-1.5"
                    style={{ backgroundColor: riskColor(alert.severity) }}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-foreground leading-snug">{alert.message}</p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">
                      {new Date(alert.timestamp).toLocaleTimeString()} · {alert.type.replace(/_/g, " ")}
                    </p>
                  </div>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium shrink-0 ${riskBadgeClass(alert.severity)}`}>
                    {alert.severity}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon,
  color,
  sub,
  blink = false,
}: {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
  sub?: string;
  blink?: boolean;
}) {
  return (
    <div data-testid={`stat-${label.toLowerCase().replace(/\s+/g, "-")}`} className="bg-card border border-border rounded-xl p-4">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-muted-foreground font-medium">{label}</span>
        <span className={color}>{icon}</span>
      </div>
      <div className={`text-2xl font-bold text-foreground ${blink ? "animate-pulse" : ""}`}>{value}</div>
      {sub && <div className="text-xs text-muted-foreground mt-1">{sub}</div>}
    </div>
  );
}
