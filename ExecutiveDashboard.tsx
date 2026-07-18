import { ProductionRow } from './generator';

export interface FilterState {
  year: 'All' | '2023' | '2024';
  factories: string[];
  categories: string[];
  shifts: string[];
}

export function filterData(data: ProductionRow[], filters: FilterState) {
  return data.filter(row => {
    if (filters.year !== 'All' && !row.ProductionDate.startsWith(filters.year)) return false;
    if (filters.factories.length > 0 && !filters.factories.includes(row.Factory)) return false;
    if (filters.categories.length > 0 && !filters.categories.includes(row.ProductCategory)) return false;
    if (filters.shifts.length > 0 && !filters.shifts.includes(row.Shift)) return false;
    return true;
  });
}

export function computeKPIs(data: ProductionRow[]) {
  let totalUnits = 0;
  let totalDefects = 0;
  let totalDowntime = 0;
  let totalRevenue = 0;
  let totalCost = 0;
  
  data.forEach(row => {
    totalUnits += row.UnitsProduced;
    totalDefects += row.DefectiveUnits;
    totalDowntime += row.Downtime_Minutes;
    totalRevenue += row.SalesValue;
    totalCost += row.ProductionCost;
  });

  const defectRate = totalUnits > 0 ? (totalDefects / totalUnits) * 100 : 0;
  const productionEfficiency = totalUnits > 0 ? ((totalUnits - totalDefects) / totalUnits) * 100 : 0;
  const totalShiftMinutes = data.length * 480;
  const machineUtil = totalShiftMinutes > 0 ? ((totalShiftMinutes - totalDowntime) / totalShiftMinutes) * 100 : 0;
  const profit = totalRevenue - totalCost;
  const profitMargin = totalRevenue > 0 ? (profit / totalRevenue) * 100 : 0;

  return {
    totalUnits,
    totalDefects,
    defectRate,
    productionEfficiency,
    machineUtil,
    totalRevenue,
    totalCost,
    profit,
    profitMargin,
    totalDowntime
  };
}

export function getMonthlyProductionTrend(data: ProductionRow[]) {
  const months: Record<string, number> = {};
  data.forEach(row => {
    const month = row.ProductionDate.substring(0, 7); // YYYY-MM
    months[month] = (months[month] || 0) + row.UnitsProduced;
  });
  return Object.keys(months).sort().map(k => ({ month: k, units: months[k] }));
}

export function getRevenueVsCost(data: ProductionRow[]) {
  const months: Record<string, { revenue: number, cost: number }> = {};
  data.forEach(row => {
    const month = row.ProductionDate.substring(0, 7);
    if (!months[month]) months[month] = { revenue: 0, cost: 0 };
    months[month].revenue += row.SalesValue;
    months[month].cost += row.ProductionCost;
  });
  return Object.keys(months).sort().map(k => ({
    month: k,
    revenue: months[k].revenue,
    cost: months[k].cost,
    profit: months[k].revenue - months[k].cost
  }));
}

export function getProductionByFactory(data: ProductionRow[]) {
  const factories: Record<string, number> = {};
  data.forEach(row => {
    factories[row.Factory] = (factories[row.Factory] || 0) + row.UnitsProduced;
  });
  return Object.keys(factories).sort().map(k => ({ factory: k, units: factories[k] }));
}

export function getProfitByCategory(data: ProductionRow[]) {
  const cats: Record<string, { rev: number, cost: number }> = {};
  data.forEach(row => {
    if (!cats[row.ProductCategory]) cats[row.ProductCategory] = { rev: 0, cost: 0 };
    cats[row.ProductCategory].rev += row.SalesValue;
    cats[row.ProductCategory].cost += row.ProductionCost;
  });
  return Object.keys(cats).sort().map(k => ({
    category: k,
    profit: cats[k].rev - cats[k].cost
  }));
}

export function getProductionByShift(data: ProductionRow[]) {
  const shifts: Record<string, number> = { "Morning": 0, "Evening": 0, "Night": 0 };
  data.forEach(row => {
    shifts[row.Shift] += row.UnitsProduced;
  });
  return Object.keys(shifts).map(k => ({ name: k, value: shifts[k] }));
}

export function getProductionByFactoryStacked(data: ProductionRow[]) {
  const factoryMap: Record<string, any> = {};
  data.forEach(row => {
    if (!factoryMap[row.Factory]) factoryMap[row.Factory] = { factory: row.Factory, Morning: 0, Evening: 0, Night: 0 };
    factoryMap[row.Factory][row.Shift] += row.UnitsProduced;
  });
  return Object.values(factoryMap);
}

export function getProductionByCategory(data: ProductionRow[]) {
  const cats: Record<string, number> = {};
  data.forEach(row => {
    cats[row.ProductCategory] = (cats[row.ProductCategory] || 0) + row.UnitsProduced;
  });
  return Object.keys(cats).sort((a,b) => cats[b] - cats[a]).map(k => ({ category: k, units: cats[k] }));
}

export function getTopOperators(data: ProductionRow[]) {
  const ops: Record<string, number> = {};
  data.forEach(row => {
    ops[row.OperatorID] = (ops[row.OperatorID] || 0) + row.UnitsProduced;
  });
  return Object.keys(ops).sort((a,b) => ops[b] - ops[a]).slice(0, 10).map(k => ({ operator: k, units: ops[k] }));
}

export function getDefectRateByFactory(data: ProductionRow[]) {
  const f: Record<string, { units: number, defects: number }> = {};
  data.forEach(row => {
    if (!f[row.Factory]) f[row.Factory] = { units: 0, defects: 0 };
    f[row.Factory].units += row.UnitsProduced;
    f[row.Factory].defects += row.DefectiveUnits;
  });
  return Object.keys(f).map(k => ({
    factory: k,
    defectRate: (f[k].defects / f[k].units) * 100
  })).sort((a,b) => b.defectRate - a.defectRate);
}

export function getDefectRateByProduct(data: ProductionRow[]) {
  const p: Record<string, { units: number, defects: number }> = {};
  data.forEach(row => {
    if (!p[row.ProductCategory]) p[row.ProductCategory] = { units: 0, defects: 0 };
    p[row.ProductCategory].units += row.UnitsProduced;
    p[row.ProductCategory].defects += row.DefectiveUnits;
  });
  return Object.keys(p).map(k => ({
    product: k,
    defectRate: (p[k].defects / p[k].units) * 100
  })).sort((a,b) => b.defectRate - a.defectRate);
}

export function getTopDefectiveProducts(data: ProductionRow[]) {
  const p: Record<string, number> = {};
  data.forEach(row => {
    if(row.DefectiveUnits > 0) {
      p[row.ProductCode] = (p[row.ProductCode] || 0) + row.DefectiveUnits;
    }
  });
  return Object.keys(p).sort((a,b) => p[b] - p[a]).slice(0, 10).map(k => ({ code: k, defects: p[k] }));
}

export function getQualityTrend(data: ProductionRow[]) {
  const months: Record<string, { units: number, defects: number }> = {};
  data.forEach(row => {
    const month = row.ProductionDate.substring(0, 7);
    if (!months[month]) months[month] = { units: 0, defects: 0 };
    months[month].units += row.UnitsProduced;
    months[month].defects += row.DefectiveUnits;
  });
  return Object.keys(months).sort().map(k => ({ 
    month: k, 
    rate: (months[k].defects / months[k].units) * 100 
  }));
}

export function getParetoDefects(data: ProductionRow[]) {
  const cats: Record<string, number> = {};
  let totalDefects = 0;
  data.forEach(row => {
    cats[row.ProductCategory] = (cats[row.ProductCategory] || 0) + row.DefectiveUnits;
    totalDefects += row.DefectiveUnits;
  });
  
  const sorted = Object.keys(cats).map(k => ({ category: k, defects: cats[k] })).sort((a,b) => b.defects - a.defects);
  
  let cumulative = 0;
  return sorted.map(item => {
    cumulative += item.defects;
    return {
      ...item,
      cumulativePercent: totalDefects > 0 ? (cumulative / totalDefects) * 100 : 0
    };
  });
}

export function getMachineDowntime(data: ProductionRow[]) {
  const m: Record<string, number> = {};
  data.forEach(row => {
    m[row.MachineID] = (m[row.MachineID] || 0) + row.Downtime_Minutes;
  });
  return Object.keys(m).sort((a,b) => m[b] - m[a]).slice(0, 15).map(k => ({ machine: k, downtime: m[k] }));
}

export function getMaintenanceCostByType(data: ProductionRow[]) {
  const t: Record<string, number> = { "Preventive": 0, "Corrective": 0, "Emergency": 0, "None": 0 };
  data.forEach(row => {
    t[row.MaintenanceType]++;
  });
  return Object.keys(t).filter(k => k !== "None").map(k => ({ name: k, count: t[k] }));
}

export function getMachineStatusTable(data: ProductionRow[]) {
  const m: Record<string, { totalDowntime: number, events: number, factory: string }> = {};
  data.forEach(row => {
    if (!m[row.MachineID]) m[row.MachineID] = { totalDowntime: 0, events: 0, factory: row.Factory };
    if (row.Downtime_Minutes > 0) {
      m[row.MachineID].totalDowntime += row.Downtime_Minutes;
      m[row.MachineID].events++;
    }
  });
  
  return Object.keys(m).map(k => ({
    id: k,
    factory: m[k].factory,
    downtime: m[k].totalDowntime,
    events: m[k].events,
    status: m[k].totalDowntime > 5000 ? "Critical" : m[k].totalDowntime > 2000 ? "Warning" : "Healthy"
  })).sort((a,b) => b.downtime - a.downtime);
}

export function getInventoryByProduct(data: ProductionRow[]) {
  const inv: Record<string, number> = {};
  data.forEach(row => {
    if (!inv[row.ProductCategory] || row.InventoryLevel > inv[row.ProductCategory]) {
      inv[row.ProductCategory] = row.InventoryLevel;
    }
  });
  return Object.keys(inv).map(k => ({ category: k, level: inv[k] }));
}

export function getDeliveryStatus(data: ProductionRow[]) {
  const stat: Record<string, number> = { "On Time": 0, "Late": 0, "Pending": 0 };
  data.forEach(row => {
    stat[row.DeliveryStatus]++;
  });
  return Object.keys(stat).map(k => ({ name: k, value: stat[k] }));
}

export function getSupplierPerformance(data: ProductionRow[]) {
  const sup: Record<string, { units: number, defects: number }> = {};
  data.forEach(row => {
    if (!sup[row.Supplier]) sup[row.Supplier] = { units: 0, defects: 0 };
    sup[row.Supplier].units += row.UnitsProduced;
    sup[row.Supplier].defects += row.DefectiveUnits;
  });
  return Object.keys(sup).map(k => ({
    supplier: k,
    defectRate: (sup[k].defects / sup[k].units) * 100
  })).sort((a,b) => a.defectRate - b.defectRate);
}
