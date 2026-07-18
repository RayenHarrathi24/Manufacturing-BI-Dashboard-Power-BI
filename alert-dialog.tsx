import { ReactNode } from "react";
import { Sidebar } from "./Sidebar";
import { FilterBar } from "./FilterBar";
import { DashboardBackground } from "./DashboardBackground";

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex h-screen w-full text-foreground overflow-hidden">
      <DashboardBackground />
      <Sidebar />
      <div className="relative flex-1 flex flex-col min-w-0">
        <FilterBar />
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
