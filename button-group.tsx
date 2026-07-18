import { ReactNode } from "react";

interface KPICardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: number;
  icon?: ReactNode;
  inverseTrend?: boolean; // if true, positive trend is bad (red), negative is good (green)
}

export function KPICard({ title, value, subtitle, trend, icon, inverseTrend = false }: KPICardProps) {
  const isPositive = trend && trend > 0;
  const isNegative = trend && trend < 0;
  
  let trendColor = "text-muted-foreground";
  if (isPositive) {
    trendColor = inverseTrend ? "text-destructive" : "text-[#10B981]";
  } else if (isNegative) {
    trendColor = inverseTrend ? "text-[#10B981]" : "text-destructive";
  }

  return (
    <div className="bg-card rounded-xl border border-border p-5 flex flex-col hover-elevate transition-all">
      <div className="flex justify-between items-start mb-2">
        <h3 className="text-sm font-medium text-muted-foreground">{title}</h3>
        {icon && <div className="text-muted-foreground/50">{icon}</div>}
      </div>
      <div className="mt-1 flex items-baseline gap-2">
        <span className="text-3xl font-bold tracking-tight text-foreground">{value}</span>
      </div>
      {(trend !== undefined || subtitle) && (
        <div className="mt-3 flex items-center text-xs">
          {trend !== undefined && (
            <span className={`font-medium mr-2 flex items-center ${trendColor}`}>
              {trend > 0 ? "↑" : trend < 0 ? "↓" : ""} {Math.abs(trend).toFixed(1)}%
            </span>
          )}
          {subtitle && <span className="text-muted-foreground">{subtitle}</span>}
        </div>
      )}
    </div>
  );
}
