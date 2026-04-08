import { useEffect, useState, useCallback } from "react";
import {
  generateInitialVehicles,
  updateVehicles,
  riskColor,
  Vehicle,
  RiskLevel,
} from "@/lib/simulation";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

interface Snapshot {
  time: string;
  avgRisk: number;
  critical: number;
  high: number;
  medium: number;
  safe: number;
  avgSpeed: number;
  avgTtc: number;
}

function makeSnapshot(vehicles: Vehicle[]): Snapshot {
  return {
    time: new Date().toLocaleTimeString(),
    avgRisk: Math.round(vehicles.reduce((s, v) => s + v.riskScore, 0) / vehicles.length),
    critical: vehicles.filter(v => v.riskLevel === "CRITICAL").length,
    high: vehicles.filter(v => v.riskLevel === "HIGH").length,
    medium: vehicles.filter(v => v.riskLevel === "MEDIUM").length,
    safe: vehicles.filter(v => v.riskLevel === "SAFE" || v.riskLevel === "LOW").length,
    avgSpeed: Math.round(vehicles.reduce((s, v) => s + v.speed, 0) / vehicles.length),
    avgTtc: parseFloat((vehicles.reduce((s, v) => s + v.ttc, 0) / vehicles.length).toFixed(2)),
  };
}

const RISK_COLORS: Record<RiskLevel, string> = {
  SAFE: "#22c55e",
  LOW: "#84cc16",
  MEDIUM: "#f59e0b",
  HIGH: "#f97316",
  CRITICAL: "#ef4444",
};

export default function Analytics() {
  const [vehicles, setVehicles] = useState<Vehicle[]>(generateInitialVehicles);
  const [history, setHistory] = useState<Snapshot[]>([makeSnapshot(generateInitialVehicles())]);

  const update = useCallback(() => {
    setVehicles(prev => {
      const next = updateVehicles(prev);
      setHistory(h => [...h, makeSnapshot(next)].slice(-30));
      return next;
    });
  }, []);

  useEffect(() => {
    const interval = setInterval(update, 2000);
    return () => clearInterval(interval);
  }, [update]);

  const behaviorCounts = ["Normal", "Aggressive", "Overspeed", "Sudden Brake"].map(b => ({
    name: b,
    count: vehicles.filter(v => v.behavior === b).length,
  }));

  const riskDist = (["SAFE", "LOW", "MEDIUM", "HIGH", "CRITICAL"] as RiskLevel[]).map(r => ({
    name: r,
    value: vehicles.filter(v => v.riskLevel === r).length,
    color: RISK_COLORS[r],
  }));

  return (
    <div className="p-6 space-y-6 h-full overflow-y-auto">
      <div>
        <h1 className="text-xl font-bold text-foreground">Analytics</h1>
        <p className="text-muted-foreground text-sm">Historical risk trends and AI model performance metrics</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <div className="bg-card border border-border rounded-xl p-4">
          <h3 className="text-sm font-semibold text-foreground mb-4">Average Risk Score Over Time</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={history} margin={{ top: 0, right: 10, bottom: 0, left: -10 }}>
              <defs>
                <linearGradient id="riskGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(120,140,160,0.12)" />
              <XAxis dataKey="time" tick={{ fontSize: 9, fill: "var(--color-muted-foreground)" }} interval="preserveStartEnd" />
              <YAxis domain={[0, 100]} tick={{ fontSize: 9, fill: "var(--color-muted-foreground)" }} />
              <Tooltip
                contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 11 }}
                labelStyle={{ color: "hsl(var(--foreground))" }}
              />
              <Area type="monotone" dataKey="avgRisk" stroke="#ef4444" fill="url(#riskGrad)" strokeWidth={2} dot={false} name="Avg Risk" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-card border border-border rounded-xl p-4">
          <h3 className="text-sm font-semibold text-foreground mb-4">Average Speed &amp; TTC Over Time</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={history} margin={{ top: 0, right: 10, bottom: 0, left: -10 }}>
              <defs>
                <linearGradient id="speedGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="ttcGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(120,140,160,0.12)" />
              <XAxis dataKey="time" tick={{ fontSize: 9, fill: "var(--color-muted-foreground)" }} interval="preserveStartEnd" />
              <YAxis tick={{ fontSize: 9, fill: "var(--color-muted-foreground)" }} />
              <Tooltip
                contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 11 }}
                labelStyle={{ color: "hsl(var(--foreground))" }}
              />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Area type="monotone" dataKey="avgSpeed" stroke="#3b82f6" fill="url(#speedGrad)" strokeWidth={2} dot={false} name="Avg Speed (km/h)" />
              <Area type="monotone" dataKey="avgTtc" stroke="#22c55e" fill="url(#ttcGrad)" strokeWidth={2} dot={false} name="Avg TTC (s)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-card border border-border rounded-xl p-4">
          <h3 className="text-sm font-semibold text-foreground mb-4">Driver Behavior Distribution</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={behaviorCounts} margin={{ top: 0, right: 10, bottom: 0, left: -10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(120,140,160,0.12)" />
              <XAxis dataKey="name" tick={{ fontSize: 9, fill: "var(--color-muted-foreground)" }} />
              <YAxis tick={{ fontSize: 9, fill: "var(--color-muted-foreground)" }} />
              <Tooltip
                contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 11 }}
                labelStyle={{ color: "hsl(var(--foreground))" }}
              />
              <Bar dataKey="count" radius={[4, 4, 0, 0]} name="Vehicles">
                {behaviorCounts.map((_, i) => (
                  <Cell key={i} fill={["#3b82f6", "#f97316", "#ef4444", "#a855f7"][i]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-card border border-border rounded-xl p-4">
          <h3 className="text-sm font-semibold text-foreground mb-4">Risk Level Distribution</h3>
          <div className="flex items-center gap-4">
            <ResponsiveContainer width="50%" height={180}>
              <PieChart>
                <Pie
                  data={riskDist}
                  cx="50%" cy="50%"
                  innerRadius={45} outerRadius={75}
                  dataKey="value"
                  strokeWidth={0}
                >
                  {riskDist.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 11 }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-2 flex-1">
              {riskDist.map(({ name, value, color }) => (
                <div key={name} className="flex items-center gap-2 text-xs">
                  <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: color }} />
                  <span className="text-muted-foreground flex-1">{name}</span>
                  <span className="text-foreground font-mono font-bold">{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl p-4">
        <h3 className="text-sm font-semibold text-foreground mb-4">Risk Count Breakdown Over Time</h3>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={history} margin={{ top: 0, right: 10, bottom: 0, left: -10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(120,140,160,0.12)" />
            <XAxis dataKey="time" tick={{ fontSize: 9, fill: "var(--color-muted-foreground)" }} interval="preserveStartEnd" />
            <YAxis tick={{ fontSize: 9, fill: "var(--color-muted-foreground)" }} />
            <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 11 }} />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            <Area type="monotone" dataKey="critical" stackId="1" stroke="#ef4444" fill="#ef444440" name="Critical" dot={false} />
            <Area type="monotone" dataKey="high" stackId="1" stroke="#f97316" fill="#f9731640" name="High" dot={false} />
            <Area type="monotone" dataKey="medium" stackId="1" stroke="#f59e0b" fill="#f59e0b40" name="Medium" dot={false} />
            <Area type="monotone" dataKey="safe" stackId="1" stroke="#22c55e" fill="#22c55e40" name="Safe/Low" dot={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-card border border-border rounded-xl p-4">
        <h3 className="text-sm font-semibold text-foreground mb-3">AI Module Performance</h3>
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
          {[
            { model: "LSTM Collision Predictor", acc: "94.2%", latency: "8ms", tech: "TensorFlow Lite" },
            { model: "Risk Scoring Engine", acc: "91.7%", latency: "3ms", tech: "Gradient Boosting" },
            { model: "Driver Classifier", acc: "88.9%", latency: "5ms", tech: "Random Forest" },
            { model: "Anomaly Detector", acc: "96.1%", latency: "12ms", tech: "Isolation Forest" },
          ].map(({ model, acc, latency, tech }) => (
            <div key={model} className="p-3 rounded-lg bg-muted/30 border border-border">
              <div className="text-xs font-semibold text-foreground leading-snug mb-2">{model}</div>
              <div className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-muted-foreground">Accuracy</span>
                  <span className="text-green-500 font-mono font-bold">{acc}</span>
                </div>
                <div className="flex justify-between text-[11px]">
                  <span className="text-muted-foreground">Latency</span>
                  <span className="text-foreground font-mono">{latency}</span>
                </div>
                <div className="flex justify-between text-[11px]">
                  <span className="text-muted-foreground">Stack</span>
                  <span className="text-primary font-mono text-[10px]">{tech}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
