export type RiskLevel = "SAFE" | "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
export type DriverBehavior = "Normal" | "Aggressive" | "Overspeed" | "Sudden Brake";
export type AnomalyType = "none" | "Fake Node" | "Suspicious Packet" | "Malicious Speed";

export interface Vehicle {
  id: string;
  name: string;
  x: number;
  y: number;
  speed: number;
  heading: number;
  acceleration: number;
  brakeIntensity: number;
  riskScore: number;
  riskLevel: RiskLevel;
  behavior: DriverBehavior;
  anomaly: AnomalyType;
  ttc: number;
  signalStrength: number;
  lastSeen: number;
  loraRange: number;
}

export interface Alert {
  id: string;
  vehicleId: string;
  type: string;
  message: string;
  severity: RiskLevel;
  timestamp: number;
}

export interface MeshLink {
  fromId: string;
  toId: string;
  quality: number;
  hopCount: number;
}

function randomBetween(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

function randomElement<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function riskScoreToLevel(score: number): RiskLevel {
  if (score < 20) return "SAFE";
  if (score < 40) return "LOW";
  if (score < 60) return "MEDIUM";
  if (score < 80) return "HIGH";
  return "CRITICAL";
}

const BEHAVIORS: DriverBehavior[] = ["Normal", "Normal", "Normal", "Aggressive", "Overspeed", "Sudden Brake"];
const ANOMALIES: AnomalyType[] = ["none", "none", "none", "none", "none", "Fake Node", "Suspicious Packet", "Malicious Speed"];

export function generateInitialVehicles(): Vehicle[] {
  const count = 8;
  const vehicles: Vehicle[] = [];
  for (let i = 0; i < count; i++) {
    const speed = randomBetween(20, 120);
    const brakeIntensity = Math.random() < 0.15 ? randomBetween(0.5, 1) : randomBetween(0, 0.3);
    const riskScore = Math.min(100, speed * 0.4 + brakeIntensity * 40 + randomBetween(0, 20));
    vehicles.push({
      id: `VEH-${String(i + 1).padStart(2, "0")}`,
      name: `Vehicle ${i + 1}`,
      x: randomBetween(80, 720),
      y: randomBetween(60, 420),
      speed,
      heading: randomBetween(0, 360),
      acceleration: randomBetween(-3, 3),
      brakeIntensity,
      riskScore,
      riskLevel: riskScoreToLevel(riskScore),
      behavior: randomElement(BEHAVIORS),
      anomaly: randomElement(ANOMALIES),
      ttc: randomBetween(1.5, 12),
      signalStrength: randomBetween(-90, -30),
      lastSeen: Date.now(),
      loraRange: randomBetween(100, 150),
    });
  }
  return vehicles;
}

export function updateVehicles(prev: Vehicle[]): Vehicle[] {
  return prev.map((v) => {
    const dx = Math.cos((v.heading * Math.PI) / 180) * (v.speed / 80);
    const dy = Math.sin((v.heading * Math.PI) / 180) * (v.speed / 80);
    let newX = v.x + dx + randomBetween(-0.5, 0.5);
    let newY = v.y + dy + randomBetween(-0.5, 0.5);
    let newHeading = v.heading + randomBetween(-3, 3);

    if (newX < 60) { newX = 60; newHeading = randomBetween(-30, 30); }
    if (newX > 740) { newX = 740; newHeading = randomBetween(150, 210); }
    if (newY < 40) { newY = 40; newHeading = randomBetween(60, 120); }
    if (newY > 440) { newY = 440; newHeading = randomBetween(240, 300); }

    const newSpeed = Math.max(5, Math.min(140, v.speed + randomBetween(-2, 2)));
    const newBrake = Math.max(0, Math.min(1, v.brakeIntensity + randomBetween(-0.05, 0.05)));
    const newRisk = Math.min(100, Math.max(0, v.riskScore + randomBetween(-3, 3)));

    return {
      ...v,
      x: newX,
      y: newY,
      heading: (newHeading + 360) % 360,
      speed: newSpeed,
      brakeIntensity: newBrake,
      riskScore: newRisk,
      riskLevel: riskScoreToLevel(newRisk),
      ttc: Math.max(0.5, Math.min(15, v.ttc + randomBetween(-0.3, 0.3))),
      signalStrength: Math.max(-100, Math.min(-20, v.signalStrength + randomBetween(-2, 2))),
      lastSeen: Date.now(),
    };
  });
}

export function computeMeshLinks(vehicles: Vehicle[]): MeshLink[] {
  const links: MeshLink[] = [];
  for (let i = 0; i < vehicles.length; i++) {
    for (let j = i + 1; j < vehicles.length; j++) {
      const a = vehicles[i];
      const b = vehicles[j];
      const dist = Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
      const rangeInPixels = 200;
      if (dist < rangeInPixels) {
        const quality = Math.max(0, 1 - dist / rangeInPixels);
        links.push({
          fromId: a.id,
          toId: b.id,
          quality,
          hopCount: 1,
        });
      }
    }
  }
  return links;
}

const ALERT_TEMPLATES = [
  { type: "COLLISION_RISK", template: (v: Vehicle) => `${v.id} — TTC ${v.ttc.toFixed(1)}s, close proximity detected` },
  { type: "OVERSPEED", template: (v: Vehicle) => `${v.id} traveling at ${v.speed.toFixed(0)} km/h` },
  { type: "HARD_BRAKE", template: (v: Vehicle) => `${v.id} sudden braking event (intensity ${(v.brakeIntensity * 100).toFixed(0)}%)` },
  { type: "ANOMALY", template: (v: Vehicle) => `${v.id} flagged: ${v.anomaly} detected by Isolation Forest` },
  { type: "CHAIN_RISK", template: (v: Vehicle) => `${v.id} chain-reaction risk elevated` },
];

export function generateAlert(vehicles: Vehicle[]): Alert | null {
  const at_risk = vehicles.filter(v => v.riskLevel === "HIGH" || v.riskLevel === "CRITICAL");
  if (at_risk.length === 0 || Math.random() > 0.4) return null;
  const vehicle = randomElement(at_risk);
  const template = randomElement(ALERT_TEMPLATES);
  const severity: RiskLevel = vehicle.riskLevel;
  return {
    id: `alert-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    vehicleId: vehicle.id,
    type: template.type,
    message: template.template(vehicle),
    severity,
    timestamp: Date.now(),
  };
}

export function riskColor(level: RiskLevel): string {
  switch (level) {
    case "SAFE": return "#22c55e";
    case "LOW": return "#84cc16";
    case "MEDIUM": return "#f59e0b";
    case "HIGH": return "#f97316";
    case "CRITICAL": return "#ef4444";
  }
}

export function riskBadgeClass(level: RiskLevel): string {
  switch (level) {
    case "SAFE": return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400";
    case "LOW": return "bg-lime-100 text-lime-800 dark:bg-lime-900/30 dark:text-lime-400";
    case "MEDIUM": return "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400";
    case "HIGH": return "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400";
    case "CRITICAL": return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400";
  }
}

export function behaviorBadgeClass(b: DriverBehavior): string {
  switch (b) {
    case "Normal": return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400";
    case "Aggressive": return "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400";
    case "Overspeed": return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400";
    case "Sudden Brake": return "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400";
  }
}
