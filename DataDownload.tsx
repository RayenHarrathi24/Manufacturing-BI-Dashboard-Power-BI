import React, { createContext, useContext, useState, useMemo } from 'react';
import { globalDataset } from '../data/generator';

export interface FilterState {
  year: 'All' | '2023' | '2024';
  factories: string[];
  categories: string[];
  shifts: string[];
}

interface FilterContextType {
  filters: FilterState;
  setFilter: (key: keyof FilterState, value: any) => void;
  filteredData: typeof globalDataset;
}

const FilterContext = createContext<FilterContextType | undefined>(undefined);

export function FilterProvider({ children }: { children: React.ReactNode }) {
  const [filters, setFilters] = useState<FilterState>({
    year: 'All',
    factories: [],
    categories: [],
    shifts: [],
  });

  const setFilter = (key: keyof FilterState, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const filteredData = useMemo(() => {
    return globalDataset.filter(row => {
      if (filters.year !== 'All' && !row.ProductionDate.startsWith(filters.year)) return false;
      if (filters.factories.length > 0 && !filters.factories.includes(row.Factory)) return false;
      if (filters.categories.length > 0 && !filters.categories.includes(row.ProductCategory)) return false;
      if (filters.shifts.length > 0 && !filters.shifts.includes(row.Shift)) return false;
      return true;
    });
  }, [filters]);

  return (
    <FilterContext.Provider value={{ filters, setFilter, filteredData }}>
      {children}
    </FilterContext.Provider>
  );
}

export function useFilters() {
  const ctx = useContext(FilterContext);
  if (!ctx) throw new Error("useFilters must be used within FilterProvider");
  return ctx;
}
