import { useEffect, useState, useCallback } from "react";
import {
  generateInitialVehicles,
  updateVehicles,
  riskColor,
  riskBadgeClass,
  behaviorBadgeClass,
  Vehicle,
} from "@/lib/simulation";
import { Car, ChevronDown, ChevronUp } from "lucide-react";

export default function Vehicles() {
  const [vehicles, setVehicles] = useState<Vehicle[]>(generateInitialVehicles);
  const [selected, setSelected] = useState<string | null>(null);
  const [sortKey, setSortKey] = useState<keyof Vehicle>("riskScore");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const update = useCallback(() => {
    setVehicles(prev => updateVehicles(prev));
  }, []);

  useEffect(() => {
    const interval = setInterval(update, 1500);
    return () => clearInterval(interval);
  }, [update]);

  const sorted = [...vehicles].sort((a, b) => {
    const av = a[sortKey] as number | string;
    const bv = b[sortKey] as number | string;
    if (typeof av === "number" && typeof bv === "number") {
      return sortDir === "asc" ? av - bv : bv - av;
    }
    return sortDir === "asc"
      ? String(av).localeCompare(String(bv))
      : String(bv).localeCompare(String(av));
  });

  function toggleSort(key: keyof Vehicle) {
    if (sortKey === key) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortKey(key); setSortDir("desc"); }
  }

  const SortIcon = ({ k }: { k: keyof Vehicle }) => (
    sortKey === k
      ? sortDir === "desc" ? <ChevronDown className="w-3 h-3 ml-1 inline" /> : <ChevronUp className="w-3 h-3 ml-1 inline" />
      : null
  );

  const selVehicle = vehicles.find(v => v.id === selected);

  return (
    <div className="p-6 space-y-4 h-full overflow-y-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground">Vehicle Telemetry</h1>
          <p className="text-muted-foreground text-sm">Real-time sensor data from all nodes in the LoRa mesh</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Car className="w-4 h-4" />
          {vehicles.length} vehicles
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="xl:col-span-2 bg-card border border-border rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-muted/50">
                <tr className="text-muted-foreground">
                  {[
                    { key: "id", label: "ID" },
                    { key: "speed", label: "Speed" },
                    { key: "acceleration", label: "Accel" },
                    { key: "brakeIntensity", label: "Brake" },
                    { key: "riskScore", label: "Risk Score" },
                    { key: "ttc", label: "TTC" },
                    { key: "behavior", label: "Behavior" },
                    { key: "riskLevel", label: "Risk Level" },
                    { key: "signalStrength", label: "Signal" },
                  ].map(({ key, label }) => (
                    <th
                      key={key}
                      className="text-left py-3 px-3 font-medium cursor-pointer hover:text-foreground transition-colors"
                      onClick={() => toggleSort(key as keyof Vehicle)}
                    >
                      {label}<SortIcon k={key as keyof Vehicle} />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {sorted.map(v => (
                  <tr
                    key={v.id}
                    data-testid={`vehicle-table-row-${v.id}`}
                    onClick={() => setSelected(s => s === v.id ? null : v.id)}
                    className={`cursor-pointer transition-colors hover:bg-muted/40 ${selected === v.id ? "bg-accent/30" : ""}`}
                  >
                    <td className="py-2.5 px-3 font-mono font-bold text-foreground">{v.id}</td>
                    <td className="py-2.5 px-3 text-foreground">{v.speed.toFixed(0)} km/h</td>
                    <td className="py-2.5 px-3 text-foreground">{v.acceleration.toFixed(1)} m/s²</td>
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-1.5">
                        <div className="w-10 h-1 bg-muted rounded-full overflow-hidden">
                          <div className="h-full bg-red-400 rounded-full" style={{ width: `${v.brakeIntensity * 100}%` }} />
                        </div>
                        <span>{(v.brakeIntensity * 100).toFixed(0)}%</span>
                      </div>
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-2">
                        <div className="w-12 h-1.5 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{ width: `${v.riskScore}%`, backgroundColor: riskColor(v.riskLevel) }}
                          />
                        </div>
                        <span className="text-foreground">{Math.round(v.riskScore)}</span>
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-foreground">{v.ttc.toFixed(1)}s</td>
                    <td className="py-2.5 px-3">
                      <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-medium ${behaviorBadgeClass(v.behavior)}`}>
                        {v.behavior}
                      </span>
                    </td>
                    <td className="py-2.5 px-3">
                      <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-medium ${riskBadgeClass(v.riskLevel)}`}>
                        {v.riskLevel}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-mono text-muted-foreground">{v.signalStrength.toFixed(0)} dBm</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-card border border-border rounded-xl p-4">
          {selVehicle ? (
            <VehicleDetail vehicle={selVehicle} />
          ) : (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-foreground">Vehicle Inspector</h3>
              <p className="text-xs text-muted-foreground">Click any row to inspect detailed telemetry for that vehicle.</p>
              <div className="grid grid-cols-2 gap-2 mt-4">
                {vehicles.slice(0, 4).map(v => (
                  <button
                    key={v.id}
                    onClick={() => setSelected(v.id)}
                    className="p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors text-left"
                  >
                    <div className="flex items-center gap-1.5 mb-1">
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: riskColor(v.riskLevel) }} />
                      <span className="text-xs font-mono font-bold text-foreground">{v.id}</span>
                    </div>
                    <div className="text-[10px] text-muted-foreground">{v.speed.toFixed(0)} km/h</div>
                    <div className="text-[10px] text-muted-foreground">{v.riskLevel}</div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function VehicleDetail({ vehicle }: { vehicle: Vehicle }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-foreground">Telemetry — {vehicle.id}</h3>
        <div className="w-2.5 h-2.5 rounded-full animate-pulse" style={{ backgroundColor: riskColor(vehicle.riskLevel) }} />
      </div>

      <div className="space-y-2">
        <SectionHeader label="Motion" />
        <Row label="Speed" value={`${vehicle.speed.toFixed(1)} km/h`} />
        <Row label="Heading" value={`${vehicle.heading.toFixed(0)}°`} />
        <Row label="Acceleration" value={`${vehicle.acceleration.toFixed(2)} m/s²`} />
        <Row label="Brake Intensity" value={`${(vehicle.brakeIntensity * 100).toFixed(1)}%`} />

        <SectionHeader label="AI Risk Analysis" />
        <Row label="Risk Score" value={`${Math.round(vehicle.riskScore)}/100`} />
        <Row label="Risk Level" value={vehicle.riskLevel} highlight={riskColor(vehicle.riskLevel)} />
        <Row label="Time-to-Collision" value={`${vehicle.ttc.toFixed(2)} s`} />
        <Row label="Driver Behavior" value={vehicle.behavior} />

        <SectionHeader label="LoRa Radio" />
        <Row label="Signal Strength" value={`${vehicle.signalStrength.toFixed(0)} dBm`} />
        <Row label="LoRa Range" value={`${vehicle.loraRange.toFixed(0)} m`} />
        <Row label="Protocol" value="LoRa 868 MHz" />

        <SectionHeader label="Anomaly Detection" />
        <Row
          label="Status"
          value={vehicle.anomaly === "none" ? "Clean" : vehicle.anomaly}
          highlight={vehicle.anomaly === "none" ? "#22c55e" : "#ef4444"}
        />
        <Row label="Model" value="Isolation Forest" />
      </div>
    </div>
  );
}

function SectionHeader({ label }: { label: string }) {
  return (
    <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium pt-2 pb-0.5 border-b border-border">
      {label}
    </div>
  );
}

function Row({ label, value, highlight }: { label: string; value: string; highlight?: string }) {
  return (
    <div className="flex justify-between text-xs py-0.5">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-mono font-medium" style={{ color: highlight || "inherit" }}>{value}</span>
    </div>
  );
}
