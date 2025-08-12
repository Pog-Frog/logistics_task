import { parse, isValid } from 'date-fns';
import { Order, ZoneMapping, CleanedOrders } from './types';

function normalizeOrderId(orderId: string): string {
    if (!orderId) return '';
    // First strip non-alphanumerics at ends
    let normalized = orderId.trim().toUpperCase().replace(/^[^A-Z0-9]+|[^A-Z0-9]+$/g, '');
    
    // Ensure consistent format: if it's just letters+numbers, add a hyphen before the number part
    // This handles cases like "ord001" -> "ORD-001"
    if (/^[A-Z]+[0-9]+$/.test(normalized)) {
        const match = normalized.match(/^([A-Z]+)([0-9]+)$/);
        if (match) {
            normalized = match[1] + '-' + match[2];
        }
    }
    
    return normalized;
}

function normalizeAddress(address: string): string {
    if (!address) return '';
    return address.toLowerCase().replace(/[\s.,-]/g, '');
}

function parseDeadline(deadline: string): Date | null {
    if (!deadline) return null;

    const formats = ["yyyy-MM-dd HH:mm", "yyyy/MM/dd HH:mm"];
    for (const format of formats) {
        const parsedDate = parse(deadline, format, new Date());
        if (isValid(parsedDate)) {
            return parsedDate;
        }
    }
    return null;
}

export function cleanAndDeduplicateOrders(orders: any[], zoneMapping: ZoneMapping): CleanedOrders {
    const cleanedOrdersMap = new Map<string, Order>();
    const warnings: { [orderId: string]: string[] } = {};

    for (const rawOrder of orders) {
        const normalizedId = normalizeOrderId(rawOrder.orderId);
        if (!normalizedId) continue;

        if (!warnings[normalizedId]) {
            warnings[normalizedId] = [];
        }

        const deadline = parseDeadline(rawOrder.deadline);
        if (!deadline) {
            warnings[normalizedId].push(`Invalid or missing deadline: ${rawOrder.deadline}`);
        }
        
        const currentOrder: Order = {
            orderId: normalizedId,
            city: zoneMapping[rawOrder.city?.toLowerCase()] || rawOrder.city,
            zoneHint: zoneMapping[rawOrder.zoneHint?.toLowerCase()] || rawOrder.zoneHint,
            address: rawOrder.address,
            paymentType: rawOrder.paymentType?.toLowerCase().includes('cod') ? 'COD' : 'Prepaid',
            productType: rawOrder.productType?.toLowerCase(),
            weight: Number(rawOrder.weight) || 0,
            deadline: deadline,
        };

        const existingOrder = cleanedOrdersMap.get(normalizedId);

        if (existingOrder) {

            // Case 1: The addresses DO NOT match. We must keep the *entire record* of the earliest order.
            if (normalizeAddress(existingOrder.address) !== normalizeAddress(currentOrder.address)) {
                warnings[normalizedId].push(`Address mismatch for duplicate order. Kept record with the earliest deadline.`);

                // If the new order is earlier than the one we have stored, replace the stored one completely.
                if (currentOrder.deadline && (!existingOrder.deadline || currentOrder.deadline < existingOrder.deadline)) {
                    cleanedOrdersMap.set(normalizedId, currentOrder);
                }
                // Otherwise, the existing order is earlier, so we do nothing and keep it.

            } else {
                // Case 2: The addresses match. We can safely merge the fields.
                const mergedOrder = { ...existingOrder };

                // Keep the earliest deadline
                if (currentOrder.deadline && (!existingOrder.deadline || currentOrder.deadline < existingOrder.deadline)) {
                    mergedOrder.deadline = currentOrder.deadline;
                }
                
                // Fill in any missing fields on the existing order from the current one.
                mergedOrder.city = existingOrder.city || currentOrder.city;
                mergedOrder.zoneHint = existingOrder.zoneHint || currentOrder.zoneHint;
                mergedOrder.address = existingOrder.address || currentOrder.address;
                mergedOrder.paymentType = existingOrder.paymentType || currentOrder.paymentType;
                mergedOrder.productType = existingOrder.productType || currentOrder.productType;
                mergedOrder.weight = existingOrder.weight > 0 ? existingOrder.weight : currentOrder.weight;
                
                cleanedOrdersMap.set(normalizedId, mergedOrder);
            }
        } else {
            // First time seeing this order ID, just add it.
            cleanedOrdersMap.set(normalizedId, currentOrder);
        }
    }

    const finalOrders = Array.from(cleanedOrdersMap.values());
    
    // Attach warnings to the final order objects
    for(const order of finalOrders) {
        if (warnings[order.orderId] && warnings[order.orderId].length > 0) {
            order.warnings = warnings[order.orderId];
        }
    }

    return { orders: finalOrders, warnings };
}