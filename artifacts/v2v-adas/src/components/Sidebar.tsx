import { Link, useLocation } from "wouter";
import {
  Radio,
  LayoutDashboard,
  AlertTriangle,
  Car,
  Shield,
  Activity,
  Sun,
  Moon,
  Wifi,
} from "lucide-react";
import { useTheme } from "./ThemeProvider";

const navItems = [
  { path: "/", label: "Dashboard", icon: LayoutDashboard },
  { path: "/mesh", label: "LoRa Mesh", icon: Wifi },
  { path: "/vehicles", label: "Vehicles", icon: Car },
  { path: "/alerts", label: "Alerts", icon: AlertTriangle },
  { path: "/anomaly", label: "Anomaly Detection", icon: Shield },
  { path: "/analytics", label: "Analytics", icon: Activity },
];

export default function Sidebar() {
  const [location] = useLocation();
  const { theme, toggleTheme } = useTheme();

  return (
    <aside className="w-[220px] shrink-0 flex flex-col h-screen bg-sidebar border-r border-sidebar-border">
      <div className="flex items-center gap-2.5 px-5 py-5 border-b border-sidebar-border">
        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shrink-0">
          <Radio className="w-4 h-4 text-white" />
        </div>
        <div>
          <div className="text-sidebar-foreground font-semibold text-sm leading-tight">V2V ADAS</div>
          <div className="text-sidebar-foreground/50 text-xs">LoRa Mesh Network</div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        <div className="text-sidebar-foreground/40 text-[10px] uppercase tracking-widest font-medium px-2 pb-2">
          Navigation
        </div>
        {navItems.map(({ path, label, icon: Icon }) => {
          const active = location === path;
          return (
            <Link
              key={path}
              href={path}
              data-testid={`nav-${label.toLowerCase().replace(/\s+/g, "-")}`}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors cursor-pointer ${
                active
                  ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                  : "text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent/50"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="px-3 pb-5 border-t border-sidebar-border pt-4 space-y-3">
        <div className="flex items-center gap-2 px-3 py-2">
          <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          <span className="text-sidebar-foreground/60 text-xs">Mesh Active</span>
        </div>
        <button
          data-testid="button-theme-toggle"
          onClick={toggleTheme}
          className="flex items-center gap-2 w-full px-3 py-2 rounded-lg text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent/50 text-sm transition-colors"
        >
          {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          {theme === "dark" ? "Light Mode" : "Dark Mode"}
        </button>
      </div>
    </aside>
  );
}
