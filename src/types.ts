export interface Order {
  orderId: string;
  city: string;
  zoneHint: string;
  address: string;
  paymentType: 'COD' | 'Prepaid';
  productType: string;
  weight: number;
  deadline: Date | null;
  warnings?: string[];
}

export interface Courier {
  courierId: string;
  zonesCovered: string[];
  acceptsCOD: boolean;
  exclusions: string[];
  dailyCapacity: number;
  priority: number;
}

export interface ZoneMapping {
  [raw: string]: string;
}

export interface CleanedOrders {
  orders: Order[];
  warnings: { [orderId: string]: string[] };
}

export interface Assignment {
  orderId: string;
  courierId: string;
}

export interface UnassignedOrder {
  orderId: string;
  reason: string;
}

export interface CapacityUsage {
  courierId: string;
  totalWeight: number;
}

export interface Plan {
  assignments: Assignment[];
  unassigned: UnassignedOrder[];
  capacityUsage: CapacityUsage[];
}

export interface LogEntry {
  orderId: string;
  courierId: string;
  deliveredAt: Date;
}

export interface Reconciliation {
  missing: string[];
  unexpected: string[];
  duplicate: string[];
  late: string[];
  misassigned: string[];
  overloadedCouriers: string[];
}
