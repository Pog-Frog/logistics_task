import { Plan, LogEntry, Reconciliation, Order, Courier } from './types';

function normalizeId(id: string): string {
    return id.trim().toUpperCase().replace(/^[^A-Z0-9]+|[^A-Z0-9]+$/g, '');
}

export function reconcile(plan: Plan, logs: LogEntry[], cleanedOrders: Order[], couriers: Courier[]): Reconciliation {
    const plannedOrderIds = new Set(plan.assignments.map(a => a.orderId));
    const loggedOrderIds = new Set<string>();
    const duplicateLogs = new Set<string>();
    const deliveredWeights: { [courierId: string]: number } = {};
    
    couriers.forEach(c => deliveredWeights[c.courierId] = 0);


    for (const log of logs) {
        const normalizedLogId = normalizeId(log.orderId);
        if (loggedOrderIds.has(normalizedLogId)) {
            duplicateLogs.add(normalizedLogId);
        }
        loggedOrderIds.add(normalizedLogId);
        
        const order = cleanedOrders.find(o => o.orderId === normalizedLogId);
        if(order && log.courierId){
             const courierId = log.courierId.trim();
             if(deliveredWeights[courierId] !== undefined){
                deliveredWeights[courierId] += order.weight;
             }
        }
    }

    const missing = plan.assignments
        .filter(a => !loggedOrderIds.has(a.orderId))
        .map(a => a.orderId);

    const allCleanedIds = new Set(cleanedOrders.map(o => o.orderId));
    const unexpected = [...loggedOrderIds].filter(id => !allCleanedIds.has(id));

    const late: string[] = [];
    const misassigned: string[] = [];

    for (const log of logs) {
        const normalizedLogId = normalizeId(log.orderId);
        const order = cleanedOrders.find(o => o.orderId === normalizedLogId);
        const assignment = plan.assignments.find(a => a.orderId === normalizedLogId);

        if (order && order.deadline && log.deliveredAt > order.deadline) {
            late.push(order.orderId);
        }

        if (assignment && log.courierId && assignment.courierId.toLowerCase() !== log.courierId.trim().toLowerCase()) {
            misassigned.push(assignment.orderId);
        }
    }
    
    const overloadedCouriers = Object.entries(deliveredWeights)
        .filter(([courierId, totalWeight]) => {
            const courier = couriers.find(c => c.courierId === courierId);
            return courier && totalWeight > courier.dailyCapacity;
        })
        .map(([courierId]) => courierId as string);


    return {
        missing: [...new Set(missing)].sort(),
        unexpected: [...new Set(unexpected)].sort(),
        duplicate: [...duplicateLogs].sort(),
        late: [...new Set(late)].sort(),
        misassigned: [...new Set(misassigned)].sort(),
        overloadedCouriers: [...new Set(overloadedCouriers)].sort(),
    };
}
