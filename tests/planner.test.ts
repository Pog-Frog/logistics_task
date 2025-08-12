import { planAssignments } from '../src/planner';
import { Order, Courier } from '../src/types';
import { assertDeepEqual } from './test_runner';

export function testCapacityAndExclusions() {
    const orders: Order[] = [
        { orderId: "A", city: "Giza", zoneHint: "Dokki", address: "x", paymentType: "COD", productType: "fragile", weight: 3, deadline: new Date() },
        { orderId: "B", city: "Giza", zoneHint: "Dokki", address: "x", paymentType: "COD", productType: "standard", weight: 2, deadline: new Date() },
        { orderId: "C", city: "Giza", zoneHint: "Dokki", address: "x", paymentType: "Prepaid", productType: "standard", weight: 6, deadline: new Date() }
    ];

    const couriers: Courier[] = [
        { courierId: "Bosta", zonesCovered: ["6th of October", "Giza"], acceptsCOD: true, exclusions: ["fragile"], dailyCapacity: 3, priority: 2 },
        { courierId: "Weevo", zonesCovered: ["6th of October", "Dokki", "Giza"], acceptsCOD: true, exclusions: [], dailyCapacity: 4, priority: 1 },
        { courierId: "SafeShip", zonesCovered: ["Dokki", "Giza"], acceptsCOD: false, exclusions: ["fragile"], dailyCapacity: 10, priority: 3 }
    ];

    const plan = planAssignments(orders, couriers);

    const assignments = plan.assignments.reduce((acc, a) => ({ ...acc, [a.orderId]: a.courierId }), {} as { [key: string]: string });

    assertDeepEqual(assignments['A'], 'Weevo', 'Order A should be assigned to Weevo');
    assertDeepEqual(assignments['B'], 'Bosta', 'Order B should be assigned to Bosta');
    assertDeepEqual(assignments['C'], 'SafeShip', 'Order C should be assigned to SafeShip');
}
