import { reconcile } from '../src/reconciler';
import { Plan, LogEntry, Order, Courier } from '../src/types';
import { assertDeepEqual } from './test_runner';

export function testReconciliation() {
    const plan: Plan = {
        assignments: [
            { orderId: "ORD-001", courierId: "Weevo" },
            { orderId: "ORD-002", courierId: "Weevo" }
        ],
        unassigned: [],
        capacityUsage: []
    };

    const logs: LogEntry[] = [
        { orderId: "Ord-001", courierId: "BOSTA", deliveredAt: new Date("2025-08-12T16:31:00Z") },
        { orderId: "ORD-002", courierId: "Weevo", deliveredAt: new Date("2025-08-12T17:10:00Z") },
        { orderId: "ORD-999", courierId: "Weevo", deliveredAt: new Date("2025-08-12T12:00:00Z") }
    ];

    const cleanedOrders: Order[] = [
        { orderId: "ORD-001", deadline: new Date("2025-08-12T16:30:00Z"), city: '', zoneHint: '', address: '', paymentType: 'COD', productType: 'fragile', weight: 2 },
        { orderId: "ORD-002", deadline: new Date("2025-08-12T18:00:00Z"), city: '', zoneHint: '', address: '', paymentType: 'Prepaid', productType: 'standard', weight: 3 }
    ];
    
    const couriers: Courier[] = [
        { courierId: "Bosta", dailyCapacity: 3, zonesCovered: [], acceptsCOD: true, exclusions: [], priority: 0 },
        { courierId: "Weevo", dailyCapacity: 4, zonesCovered: [], acceptsCOD: true, exclusions: [], priority: 0 }
    ];

    const result = reconcile(plan, logs, cleanedOrders, couriers);

    assertDeepEqual(result.late, ["ORD-001"], "ORD-001 should be late");
    assertDeepEqual(result.misassigned, ["ORD-001"], "ORD-001 should be misassigned");
    assertDeepEqual(result.unexpected, ["ORD-999"], "ORD-999 should be unexpected");
    assertDeepEqual(result.overloadedCouriers, [], "No couriers should be overloaded");
}
