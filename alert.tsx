import { Link, useLocation } from "wouter";
import { LayoutDashboard, Factory, ShieldCheck, Activity, Package, Lightbulb, FileText, Download } from "lucide-react";

const NAV_ITEMS = [
  { path: "/", label: "Executive", icon: LayoutDashboard },
  { path: "/production", label: "Production", icon: Factory },
  { path: "/quality", label: "Quality", icon: ShieldCheck },
  { path: "/machines", label: "Machines", icon: Activity },
  { path: "/inventory", label: "Inventory", icon: Package },
  { path: "/insights", label: "Insights", icon: Lightbulb },
  { path: "/docs", label: "Documentation", icon: FileText },
  { path: "/data", label: "Download Data", icon: Download },
];

export function Sidebar() {
  const [location] = useLocation();

  return (
    <div className="relative w-64 bg-sidebar/80 backdrop-blur-xl border-r border-sidebar-border h-screen flex flex-col shrink-0 overflow-y-auto">
      <div className="h-16 flex items-center px-6 border-b border-sidebar-border mb-4 shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-sidebar-primary rounded flex items-center justify-center">
            <span className="text-white font-bold text-lg">Y</span>
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-sidebar-foreground leading-tight tracking-tight">YuraTech</span>
            <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Manufacturing BI</span>
          </div>
        </div>
      </div>
      
      <div className="px-3 pb-4">
        <p className="px-3 text-xs font-semibold text-sidebar-foreground/50 uppercase tracking-wider mb-2">Dashboards</p>
        <nav className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.path;
            return (
              <Link key={item.path} href={item.path} className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${isActive ? 'bg-sidebar-accent text-sidebar-accent-foreground font-medium' : 'text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground'}`}>
                <Icon className="w-4 h-4" />
                <span className="text-sm">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto p-4 border-t border-sidebar-border">
        <div className="bg-card rounded-md p-3 border border-border">
          <p className="text-xs text-muted-foreground mb-1">Active User</p>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-primary text-xs font-medium">JD</div>
            <span className="text-sm font-medium">J. Doe</span>
          </div>
          <div className="text-[10px] text-muted-foreground mt-1">Sr. BI Analyst</div>
        </div>
      </div>
    </div>
  );
}
