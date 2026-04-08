import { useEffect, useState, useCallback, useRef } from "react";
import {
  generateInitialVehicles,
  updateVehicles,
  computeMeshLinks,
  riskColor,
  Vehicle,
  MeshLink,
} from "@/lib/simulation";
import { Radio, Wifi } from "lucide-react";

export default function MeshMap() {
  const [vehicles, setVehicles] = useState<Vehicle[]>(generateInitialVehicles);
  const [links, setLinks] = useState<MeshLink[]>([]);
  const [selected, setSelected] = useState<Vehicle | null>(null);
  const [tick, setTick] = useState(0);
  const animRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const update = useCallback(() => {
    setVehicles(prev => {
      const next = updateVehicles(prev);
      setLinks(computeMeshLinks(next));
      setSelected(sel => sel ? next.find(v => v.id === sel.id) || null : null);
      return next;
    });
    setTick(t => t + 1);
  }, []);

  useEffect(() => {
    animRef.current = setInterval(update, 800);
    return () => { if (animRef.current) clearInterval(animRef.current); };
  }, [update]);

  return (
    <div className="p-6 space-y-4 h-full overflow-y-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground">LoRa Mesh Network</h1>
          <p className="text-muted-foreground text-sm">
            Self-healing, decentralized V2V communication · 100–150m range
          </p>
        </div>
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <Wifi className="w-3.5 h-3.5" />
            {links.length} active links
          </div>
          <div className="flex items-center gap-1.5">
            <Radio className="w-3.5 h-3.5" />
            {vehicles.length} nodes
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="xl:col-span-2 bg-card border border-border rounded-xl overflow-hidden" style={{ height: 500 }}>
          <svg width="100%" height="100%" viewBox="0 0 800 500" preserveAspectRatio="xMidYMid meet">
            <defs>
              <radialGradient id="bg-grad" cx="50%" cy="50%" r="70%">
                <stop offset="0%" stopColor="hsl(220 20% 12%)" stopOpacity="1" />
                <stop offset="100%" stopColor="hsl(220 20% 8%)" stopOpacity="1" />
              </radialGradient>
              <filter id="glow">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
              </filter>
            </defs>
            <rect width="800" height="500" fill="url(#bg-grad)" />

            {Array.from({ length: 20 }, (_, i) => (
              <line
                key={`grid-v-${i}`}
                x1={i * 42} y1={0} x2={i * 42} y2={500}
                stroke="rgba(100,120,160,0.06)" strokeWidth="1"
              />
            ))}
            {Array.from({ length: 13 }, (_, i) => (
              <line
                key={`grid-h-${i}`}
                x1={0} y1={i * 42} x2={800} y2={i * 42}
                stroke="rgba(100,120,160,0.06)" strokeWidth="1"
              />
            ))}

            {links.map(link => {
              const from = vehicles.find(v => v.id === link.fromId);
              const to = vehicles.find(v => v.id === link.toId);
              if (!from || !to) return null;
              return (
                <line
                  key={`${link.fromId}-${link.toId}`}
                  x1={from.x} y1={from.y}
                  x2={to.x} y2={to.y}
                  stroke={`rgba(99,179,237,${link.quality * 0.5})`}
                  strokeWidth={link.quality * 2 + 0.5}
                  strokeDasharray={link.quality > 0.6 ? undefined : "4 4"}
                />
              );
            })}

            {vehicles.map(v => {
              const color = riskColor(v.riskLevel);
              const isSel = selected?.id === v.id;
              const isCritical = v.riskLevel === "CRITICAL";
              return (
                <g key={v.id} onClick={() => setSelected(s => s?.id === v.id ? null : v)} style={{ cursor: "pointer" }}>
                  {isCritical && (
                    <>
                      <circle cx={v.x} cy={v.y} r={16} fill="none" stroke={color} strokeWidth={1.5} opacity={0.3 + (tick % 3) * 0.15} />
                      <circle cx={v.x} cy={v.y} r={26} fill="none" stroke={color} strokeWidth={0.7} opacity={0.15 + (tick % 5) * 0.05} />
                    </>
                  )}
                  {isSel && (
                    <circle cx={v.x} cy={v.y} r={22} fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth={2} strokeDasharray="4 3" />
                  )}
                  <circle cx={v.x} cy={v.y} r={10} fill={color} opacity={0.15} filter="url(#glow)" />
                  <circle cx={v.x} cy={v.y} r={8} fill={color} opacity={0.9} />
                  <text x={v.x} y={v.y + 4} textAnchor="middle" fill="white" fontSize="8" fontWeight="bold" fontFamily="monospace">
                    {v.id.split("-")[1]}
                  </text>
                  <text x={v.x} y={v.y + 22} textAnchor="middle" fill={color} fontSize="9" fontWeight="500">
                    {v.id}
                  </text>
                </g>
              );
            })}

            <g>
              <rect x={8} y={8} width={130} height={74} rx={6} fill="rgba(0,0,0,0.5)" />
              <text x={18} y={26} fill="rgba(180,200,220,0.9)" fontSize="10" fontWeight="600">LEGEND</text>
              {(["SAFE", "MEDIUM", "HIGH", "CRITICAL"] as const).map((level, i) => (
                <g key={level}>
                  <circle cx={22} cy={42 + i * 13} r={5} fill={riskColor(level)} />
                  <text x={32} y={46 + i * 13} fill="rgba(180,200,220,0.8)" fontSize="9">{level}</text>
                </g>
              ))}
            </g>
          </svg>
        </div>

        <div className="bg-card border border-border rounded-xl p-4 space-y-4">
          <h3 className="text-sm font-semibold text-foreground">
            {selected ? `Node Details — ${selected.id}` : "Click a node to inspect"}
          </h3>
          {selected ? (
            <NodeDetails vehicle={selected} links={links} vehicles={vehicles} />
          ) : (
            <div className="space-y-3">
              <p className="text-xs text-muted-foreground">Select any vehicle node on the mesh map for detailed telemetry and link information.</p>
              <div className="border border-border rounded-lg p-3 space-y-2">
                <div className="text-xs font-medium text-foreground">Network Summary</div>
                <InfoRow label="Total Nodes" value={`${vehicles.length}`} />
                <InfoRow label="Active Links" value={`${links.length}`} />
                <InfoRow label="Avg Signal" value={`${Math.round(vehicles.reduce((s,v)=>s+v.signalStrength,0)/vehicles.length)} dBm`} />
                <InfoRow label="Protocol" value="LoRa 868/915 MHz" />
                <InfoRow label="Topology" value="Mesh (self-healing)" />
                <InfoRow label="Max Range" value="100–150 m" />
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl p-4">
        <h3 className="text-sm font-semibold text-foreground mb-3">Active Mesh Links</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="text-muted-foreground border-b border-border">
                <th className="text-left py-2 pr-4 font-medium">From</th>
                <th className="text-left py-2 pr-4 font-medium">To</th>
                <th className="text-left py-2 pr-4 font-medium">Signal Quality</th>
                <th className="text-left py-2 pr-4 font-medium">Hops</th>
                <th className="text-left py-2 pr-4 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {links.map(link => (
                <tr key={`${link.fromId}-${link.toId}`} className="text-foreground" data-testid={`link-row-${link.fromId}-${link.toId}`}>
                  <td className="py-2 pr-4 font-mono">{link.fromId}</td>
                  <td className="py-2 pr-4 font-mono">{link.toId}</td>
                  <td className="py-2 pr-4">
                    <div className="flex items-center gap-2">
                      <div className="w-20 h-1.5 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${link.quality * 100}%`, backgroundColor: link.quality > 0.6 ? "#22c55e" : link.quality > 0.3 ? "#f59e0b" : "#ef4444" }}
                        />
                      </div>
                      <span>{Math.round(link.quality * 100)}%</span>
                    </div>
                  </td>
                  <td className="py-2 pr-4">{link.hopCount}</td>
                  <td className="py-2 pr-4">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${link.quality > 0.5 ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" : "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400"}`}>
                      {link.quality > 0.5 ? "Strong" : "Weak"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {links.length === 0 && (
            <div className="text-center py-8 text-muted-foreground text-sm">No active links</div>
          )}
        </div>
      </div>
    </div>
  );
}

function NodeDetails({ vehicle, links, vehicles }: { vehicle: Vehicle; links: MeshLink[]; vehicles: Vehicle[] }) {
  const myLinks = links.filter(l => l.fromId === vehicle.id || l.toId === vehicle.id);
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: riskColor(vehicle.riskLevel) }} />
        <span className="text-xs font-mono font-bold text-foreground">{vehicle.id}</span>
        <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ml-auto ${vehicle.riskLevel === "SAFE" ? "bg-green-100 text-green-700" : vehicle.riskLevel === "CRITICAL" ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-700"}`}>
          {vehicle.riskLevel}
        </span>
      </div>
      <div className="border border-border rounded-lg p-3 space-y-1.5">
        <InfoRow label="Speed" value={`${vehicle.speed.toFixed(1)} km/h`} />
        <InfoRow label="Heading" value={`${vehicle.heading.toFixed(0)}°`} />
        <InfoRow label="TTC" value={`${vehicle.ttc.toFixed(1)} s`} />
        <InfoRow label="Risk Score" value={`${Math.round(vehicle.riskScore)} / 100`} />
        <InfoRow label="Behavior" value={vehicle.behavior} />
        <InfoRow label="Signal" value={`${vehicle.signalStrength.toFixed(0)} dBm`} />
        <InfoRow label="LoRa Range" value={`${vehicle.loraRange.toFixed(0)} m`} />
        <InfoRow label="Anomaly" value={vehicle.anomaly === "none" ? "Clear" : vehicle.anomaly} />
      </div>
      <div className="text-xs font-medium text-foreground">Peer Links ({myLinks.length})</div>
      {myLinks.map(link => {
        const peerId = link.fromId === vehicle.id ? link.toId : link.fromId;
        const peer = vehicles.find(v => v.id === peerId);
        return (
          <div key={`${link.fromId}-${link.toId}`} className="flex items-center gap-2 py-1.5 border-b border-border last:border-0">
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: peer ? riskColor(peer.riskLevel) : "#888" }} />
            <span className="text-xs font-mono text-foreground">{peerId}</span>
            <span className="text-xs text-muted-foreground ml-auto">{Math.round(link.quality * 100)}%</span>
          </div>
        );
      })}
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-xs">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-foreground font-medium font-mono">{value}</span>
    </div>
  );
}
