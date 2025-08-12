import { Order, Courier, Plan, Assignment, UnassignedOrder, CapacityUsage } from './types';

export function planAssignments(orders: Order[], couriers: Courier[]): Plan {
    const assignments: Assignment[] = [];
    const unassigned: UnassignedOrder[] = [];
    
    const capacityUsage: { [courierId: string]: number } = {};
    couriers.forEach(c => capacityUsage[c.courierId] = 0);

    // Sort orders by deadline (tighter first)
    const sortedOrders = [...orders].sort((a, b) => {
        if (a.deadline && b.deadline) return a.deadline.getTime() - b.deadline.getTime();
        if (a.deadline) return -1;
        if (b.deadline) return 1;
        return 0;
    });

    for (const order of sortedOrders) {
        const eligibleCouriers = couriers.filter(courier => {
            const zoneMatch = courier.zonesCovered.includes(order.city) || courier.zonesCovered.includes(order.zoneHint);
            const codMatch = !order.paymentType.includes('COD') || courier.acceptsCOD;
            const exclusionMatch = !courier.exclusions.includes(order.productType);
            const capacityMatch = (capacityUsage[courier.courierId] + order.weight) <= courier.dailyCapacity;

            return zoneMatch && codMatch && exclusionMatch && capacityMatch;
        });

        if (eligibleCouriers.length === 0) {
            unassigned.push({ orderId: order.orderId, reason: "no_supported_courier_or_capacity" });
            continue;
        }

        // Apply tie-breakers
        eligibleCouriers.sort((a, b) => {
            // 1. Lower priority value
            if (a.priority !== b.priority) return a.priority - b.priority;
            // 2. Tighter deadline is handled by sorting orders
            // 3. Lowest current assigned load
            if (capacityUsage[a.courierId] !== capacityUsage[b.courierId]) {
                return capacityUsage[a.courierId] - capacityUsage[b.courierId];
            }
            // 4. Lexicographical courierId
            return a.courierId.localeCompare(b.courierId);
        });

        const assignedCourier = eligibleCouriers[0];
        assignments.push({ orderId: order.orderId, courierId: assignedCourier.courierId });
        capacityUsage[assignedCourier.courierId] += order.weight;
    }

    const finalCapacityUsage: CapacityUsage[] = Object.entries(capacityUsage)
        .map(([courierId, totalWeight]) => ({ courierId, totalWeight }))
        .sort((a, b) => a.courierId.localeCompare(b.courierId));

    return {
        assignments: assignments.sort((a, b) => a.orderId.localeCompare(b.orderId)),
        unassigned: unassigned.sort((a, b) => a.orderId.localeCompare(b.orderId)),
        capacityUsage: finalCapacityUsage,
    };
}
