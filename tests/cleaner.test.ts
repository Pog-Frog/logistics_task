import { cleanAndDeduplicateOrders } from '../src/cleaner';
import { ZoneMapping } from '../src/types';
import { assertDeepEqual } from './test_runner';

export function testNormalization() {
    const orders = [{
        "orderId": " Ord-001 ",
        "city": "6th of October",
        "zoneHint": "6 October- El Montazah",
        "address": "6 Oct El Montazh,, st. 12",
        "paymentType": "cod",
        "productType": "Fragile",
        "weight": "2",
        "deadline": "2025-08-12 16:30"
    }];
    const zoneMapping: ZoneMapping = { "6th of october": "6th of October" };

    const { orders: cleaned } = cleanAndDeduplicateOrders(orders, zoneMapping);

    assertDeepEqual(cleaned.length, 1, "Should have one order");
    const order = cleaned[0];
    assertDeepEqual(order.orderId, "ORD-001", "orderId should be normalized");
    assertDeepEqual(order.paymentType, "COD", "paymentType should be normalized");
    assertDeepEqual(order.productType, "fragile", "productType should be normalized");
    assertDeepEqual(order.weight, 2, "weight should be a number");
    assertDeepEqual(order.deadline instanceof Date, true, "deadline should be a Date object");
}

export function testDeduplication() {
    const orders = [
        {
            "orderId": "ord001",
            "city": "6 October",
            "zoneHint": "6 October-El Montazah",
            "address": "6th of Oct., El-Montazah st 12",
            "paymentType": "cod",
            "productType": "Fragile",
            "weight": "2",
            "deadline": "2025/08/12 16:30"
        },
        {
            "orderId": " Ord-001 ",
            "city": "6 October",
            "zoneHint": "6 October-El Montazah",
            "address": "different address",
            "paymentType": "cod",
            "productType": "Fragile",
            "weight": "2",
            "deadline": "2025/08/12 16:00" // Earlier deadline
        }
    ];
    const zoneMapping: ZoneMapping = {};
    const { orders: cleaned, warnings } = cleanAndDeduplicateOrders(orders, zoneMapping);

    assertDeepEqual(cleaned.length, 1, "Should merge duplicate orders");
    const order = cleaned[0];
    const expectedDeadline = new Date("2025-08-12T16:00:00");
    assertDeepEqual(order.deadline?.getTime(), expectedDeadline.getTime(), "Should keep the earliest deadline");

    assertDeepEqual(warnings['ORD-001']?.some(w => w.includes("Address mismatch")), true, "Should have address mismatch warning");
}