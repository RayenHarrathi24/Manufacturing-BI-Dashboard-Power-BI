export function mulberry32(a: number) {
  return function () {
    let t = (a += 0x6D2B79F5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const random = mulberry32(424242);

export function randomInt(min: number, max: number) {
  return Math.floor(random() * (max - min + 1)) + min;
}

export function randomItem<T>(arr: T[]): T {
  return arr[Math.floor(random() * arr.length)];
}

export function randomNormal(mean: number, stdDev: number) {
  let u = 0, v = 0;
  while (u === 0) u = random();
  while (v === 0) v = random();
  let num = Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
  num = num / 10.0 + 0.5;
  if (num > 1 || num < 0) return randomNormal(mean, stdDev);
  num *= stdDev * 2;
  return mean - stdDev + num;
}

export interface ProductionRow {
  id: string;
  ProductionDate: string;
  Factory: string;
  ProductionLine: string;
  Shift: string;
  OperatorID: string;
  ProductCategory: string;
  ProductCode: string;
  UnitsProduced: number;
  DefectiveUnits: number;
  Downtime_Minutes: number;
  MachineID: string;
  MachineStatus: string;
  MaintenanceType: string;
  ProductionCost: number;
  SalesValue: number;
  InventoryLevel: number;
  CustomerOrders: number;
  DeliveryStatus: string;
  Supplier: string;
  Country: string;
  Region: string;
}

const FACTORIES = [
  { id: 'Factory A', country: 'Mexico', region: 'Americas', lines: ['L1', 'L2', 'L3', 'L4'] },
  { id: 'Factory B', country: 'Slovakia', region: 'Europe', lines: ['L1', 'L2', 'L3', 'L4', 'L5'] },
  { id: 'Factory C', country: 'Poland', region: 'Europe', lines: ['L1', 'L2', 'L3'] },
  { id: 'Factory D', country: 'India', region: 'Asia', lines: ['L1', 'L2', 'L3', 'L4', 'L5', 'L6'] },
  { id: 'Factory E', country: 'Mexico', region: 'Americas', lines: ['L1', 'L2'] },
];

const CATEGORIES = [
  { name: 'Engine Wiring Harness', prefix: 'YTC-EW', costMin: 25, costMax: 45, margin: 1.15, supplier: 'Sumitomo Electric' },
  { name: 'Body Wiring Harness', prefix: 'YTC-BW', costMin: 20, costMax: 35, margin: 1.20, supplier: 'Yazaki Corp' },
  { name: 'Dashboard Harness', prefix: 'YTC-DH', costMin: 18, costMax: 30, margin: 1.18, supplier: 'Delphi Technologies' },
  { name: 'Door Module Harness', prefix: 'YTC-DM', costMin: 15, costMax: 25, margin: 1.22, supplier: 'TE Connectivity' },
  { name: 'Transmission Harness', prefix: 'YTC-TH', costMin: 22, costMax: 40, margin: 1.16, supplier: 'Amphenol' },
  { name: 'ABS Sensor Harness', prefix: 'YTC-AH', costMin: 12, costMax: 20, margin: 1.25, supplier: 'Molex' },
  { name: 'Lighting Harness', prefix: 'YTC-LH', costMin: 14, costMax: 22, margin: 1.35, supplier: 'Leoni AG' },
];

const SHIFTS = [
  { name: 'Morning', prob: 0.4 },
  { name: 'Evening', prob: 0.35 },
  { name: 'Night', prob: 0.25 },
];

const DELIVERY_STATUSES = [
  { name: 'On Time', prob: 0.72 },
  { name: 'Late', prob: 0.18 },
  { name: 'Pending', prob: 0.10 },
];

function pickWeighted<T extends { prob: number }>(items: T[]): T {
  let r = random();
  for (const item of items) {
    if (r < item.prob) return item;
    r -= item.prob;
  }
  return items[items.length - 1];
}

export function generateData(numRows = 1000): ProductionRow[] {
  const rows: ProductionRow[] = [];
  
  const startDate = new Date(2023, 0, 1).getTime();
  const endDate = new Date(2024, 11, 31).getTime();
  
  for (let i = 0; i < numRows; i++) {
    const time = startDate + random() * (endDate - startDate);
    const d = new Date(time);
    const dateStr = d.toISOString().split('T')[0];
    
    // Day of week for insights (Mondays have dip, Fridays spike in downtime)
    const dayOfWeek = d.getDay(); 

    const factory = randomItem(FACTORIES);
    const category = randomItem(CATEGORIES);
    const shift = pickWeighted(SHIFTS);
    
    const prodCode = `${category.prefix}-${String(randomInt(1, 42)).padStart(3, '0')}`;
    const opId = `OP-${randomInt(1001, 1150)}`;
    const line = randomItem(factory.lines);
    const machineId = `M-${String(randomInt(1, 50)).padStart(3, '0')}`;
    
    // Units produced
    let meanUnits = 300;
    if (dayOfWeek === 1) meanUnits *= 0.95; // Monday dip
    if (category.name === 'Engine Wiring Harness') meanUnits *= 1.2;
    let units = Math.floor(randomNormal(meanUnits, 40));
    if (units < 80) units = 80;
    if (units > 450) units = 450;
    
    // Defects
    let defectProb = 0.031; // Baseline
    if (factory.id === 'Factory B') defectProb = 0.072; // Crisis insight
    if (shift.name === 'Night') defectProb *= 1.41; // Night shift gap insight
    if (category.supplier === 'TE Connectivity') defectProb *= 0.69; // Partnership value insight
    
    let defects = 0;
    for (let u = 0; u < units; u++) {
      if (random() < defectProb) defects++;
    }

    // Downtime
    let downtime = 0;
    let downtimeProb = 0.05;
    if (machineId === 'M-023') downtimeProb = 0.40; // Chronic downtime insight
    if (factory.id === 'Factory C' && dayOfWeek === 5 && shift.name === 'Evening') downtimeProb = 0.60; // Wroclaw Friday spike
    
    if (random() < downtimeProb) {
      downtime = randomInt(15, 240);
    }
    
    let machineStatus = 'Running';
    let maintType = 'None';
    
    if (downtime > 0) {
      if (category.supplier === 'Leoni AG' && random() < 0.23) {
        machineStatus = 'Breakdown';
        maintType = 'Emergency';
      } else if (random() < 0.3) {
        machineStatus = 'Breakdown';
        maintType = 'Emergency';
      } else if (random() < 0.6) {
        machineStatus = 'Maintenance';
        maintType = 'Preventive';
        downtime = Math.min(downtime, 45); // PM is shorter
      } else {
        machineStatus = 'Maintenance';
        maintType = 'Corrective';
      }
    }
    
    // Cost & Sales
    const unitCost = randomNormal((category.costMin + category.costMax) / 2, 2);
    const totalCost = unitCost * units;
    const totalSales = totalCost * category.margin;
    
    // Inventory
    let invLevel = randomInt(50, 2000);
    if (factory.id === 'Factory D') invLevel = randomInt(1000, 3500); // Inventory buildup insight
    
    // Orders
    let orders = randomInt(100, 800);
    if (category.name === 'ABS Sensor Harness' && d.getFullYear() === 2024) {
      orders = Math.floor(orders * 1.44); // EV transition growth insight
    }
    
    const delivery = pickWeighted(DELIVERY_STATUSES);
    
    rows.push({
      id: `ROW-${i}`,
      ProductionDate: dateStr,
      Factory: factory.id,
      ProductionLine: line,
      Shift: shift.name,
      OperatorID: opId,
      ProductCategory: category.name,
      ProductCode: prodCode,
      UnitsProduced: units,
      DefectiveUnits: defects,
      Downtime_Minutes: downtime,
      MachineID: machineId,
      MachineStatus: machineStatus,
      MaintenanceType: maintType,
      ProductionCost: totalCost,
      SalesValue: totalSales,
      InventoryLevel: invLevel,
      CustomerOrders: orders,
      DeliveryStatus: delivery.name,
      Supplier: category.supplier,
      Country: factory.country,
      Region: factory.region,
    });
  }
  
  // Sort by date
  rows.sort((a, b) => a.ProductionDate.localeCompare(b.ProductionDate));
  return rows;
}

// Generate the 10k dataset once and cache it
export const globalDataset = generateData(10000);
