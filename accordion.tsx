import { useFilters } from "@/context/FilterContext";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Filter } from "lucide-react";

const FACTORIES = ["Factory A", "Factory B", "Factory C", "Factory D", "Factory E"];
const CATEGORIES = ["Engine Wiring Harness", "Body Wiring Harness", "Dashboard Harness", "Door Module Harness", "Transmission Harness", "ABS Sensor Harness", "Lighting Harness"];
const SHIFTS = ["Morning", "Evening", "Night"];

export function FilterBar() {
  const { filters, setFilter } = useFilters();

  return (
    <div className="h-14 bg-background/70 backdrop-blur-xl border-b border-border flex items-center px-6 shrink-0 sticky top-0 z-10 w-full gap-4">
      <div className="flex items-center gap-2 text-muted-foreground mr-4">
        <Filter className="w-4 h-4" />
        <span className="text-sm font-medium">Global Filters</span>
      </div>

      <div className="flex items-center gap-3">
        <Select value={filters.year} onValueChange={(val) => setFilter('year', val)}>
          <SelectTrigger className="w-[120px] h-8 bg-card border-border text-xs">
            <SelectValue placeholder="Year" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="All">All Years</SelectItem>
            <SelectItem value="2023">2023</SelectItem>
            <SelectItem value="2024">2024</SelectItem>
          </SelectContent>
        </Select>

        <Select 
          value={filters.factories.length === 0 ? "All" : filters.factories[0]} 
          onValueChange={(val) => setFilter('factories', val === "All" ? [] : [val])}
        >
          <SelectTrigger className="w-[160px] h-8 bg-card border-border text-xs">
            <SelectValue placeholder="Factory" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="All">All Factories</SelectItem>
            {FACTORIES.map(f => (
              <SelectItem key={f} value={f}>{f}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select 
          value={filters.categories.length === 0 ? "All" : filters.categories[0]} 
          onValueChange={(val) => setFilter('categories', val === "All" ? [] : [val])}
        >
          <SelectTrigger className="w-[200px] h-8 bg-card border-border text-xs">
            <SelectValue placeholder="Product Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="All">All Categories</SelectItem>
            {CATEGORIES.map(c => (
              <SelectItem key={c} value={c}>{c}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select 
          value={filters.shifts.length === 0 ? "All" : filters.shifts[0]} 
          onValueChange={(val) => setFilter('shifts', val === "All" ? [] : [val])}
        >
          <SelectTrigger className="w-[120px] h-8 bg-card border-border text-xs">
            <SelectValue placeholder="Shift" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="All">All Shifts</SelectItem>
            {SHIFTS.map(s => (
              <SelectItem key={s} value={s}>{s}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      
      <div className="ml-auto text-xs text-muted-foreground flex gap-2">
        <span>Active Filters:</span>
        <span className="font-medium text-foreground">
          {filters.year !== 'All' ? filters.year : ''} 
          {filters.factories.length ? ` • ${filters.factories[0]}` : ''}
          {filters.categories.length ? ` • ${filters.categories[0]}` : ''}
          {filters.shifts.length ? ` • ${filters.shifts[0]}` : ''}
          {filters.year === 'All' && !filters.factories.length && !filters.categories.length && !filters.shifts.length && 'None'}
        </span>
      </div>
    </div>
  );
}
