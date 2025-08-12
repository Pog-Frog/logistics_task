# ASSUMPTIONS.md
Hello! This document lists all the assumptions I'm making to complete the task. Writing these down helps make sure the program is predictable and handles tricky situations correctly, especially where the instructions are a bit open to interpretation.
1. Data Cleaning & Normalization (clean_orders.json)
* Order ID (orderId) Normalization:
    * The rule is to "strip non-alphanumerics at ends". I will assume this means characters in the middle of an ID, like the hyphen in ORD-001, should be kept.
    * Example: " Ord-001. " -> ORD-001
* City/Zone Normalization:
    * The task says "case/typo tolerant" but requires using zones.csv. To keep this simple and deterministic, I will lowercase the raw city/zone from the order and look it up in the zones.csv mapping.
    * If a city or zone from an order is not found in zones.csv, I will assume it's a new, unlisted zone and use the value as-is (after trimming whitespace). The program will not try to guess or fuzzy match it.
* Handling Bad Data in Fields:
    * paymentType: If the value isn't clearly COD or Prepaid, I will check if the lowercase string contains "cod". If it does, I'll normalize it to COD. Otherwise, I will default to Prepaid. This prevents errors from typos like "codd" or "pre-paid".
    * weight: If the weight is not a valid number (e.g., it's an empty string "" or text like "two"), the program will not crash. It will assume the weight is 0 to avoid breaking calculations.
    * deadline: If a deadline is missing, empty, or in a completely wrong format, it will be treated as non-existent. In planning, an order without a deadline will be considered the lowest priority for assignment.
* Merging Duplicate Orders (Address Heuristic):
    * The task asks for a "simple heuristic" for comparing addresses. This can be very complex, so I will use a very straightforward and predictable method:
        1. Take the address string.
        2. Convert it to lowercase.
        3. Remove all spaces and punctuation (like . and ,).
        4. If the resulting strings are identical, I will treat the addresses as the same.
    * Example: "6th of Oct., El-Montazah st 12" and "6thofoctelmontazahst12" would be considered a match after normalization.
    * If the normalized addresses do not match, I will follow the rule: keep the order with the earliest deadline and add a warning. If only one of the duplicates has a deadline, I will keep that one.
1. Planning Courier Assignments (plan.json)
* Order of Operations: The program will process orders one by one. To satisfy the "tighter deadline first" tie-breaker, I will sort all clean orders by their deadline before starting the assignment process.
* Capacity Check: A courier is considered to have enough capacity if their dailyCapacity is greater than or equal to their current assigned weight PLUS the weight of the new order being considered.
* Unassignable Orders: If, after checking all couriers, no single courier can satisfy all conditions for an order (zone, product type, COD, and capacity), the order will be placed in the "unassigned" list.
1. Reconciliation (reconciliation.json)
* Matching Log IDs: I will assume that orderIds in the log.csv file may also be messy. To correctly match them against the plan, I will apply the exact same normalization (trim, uppercase, strip end characters) to the IDs from the log file.
* Calculating Overloaded Couriers: The check for overloaded couriers will be based on the actual deliveries from log.csv, not the planned ones. I will sum the weights of all orders a courier actually delivered and compare that total to their dailyCapacity.
1. General Assumptions
* Determinism: To ensure the output is always the same, all lists of IDs (e.g., in misassigned, unexpected, etc.) and the capacityUsage list will be sorted alphabetically. No random functions will be used.
