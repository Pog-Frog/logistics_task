# AI-Assisted Logistics Cleanup & Reconciliation

This program cleans and normalizes messy order data, plans courier assignments based on a set of constraints, and reconciles the plan against an actual delivery log.

## How to Run

### Prerequisites
- Node.js
- pnpm (or npm)

### Installation
1. Clone the repository.
2. Install the dependencies using pnpm:
   ```bash
   pnpm install
   ```
   OR

   ```bash
   npm install
   ```

### Running the Program
To run the program, execute the following command in the root directory of the project:
```bash
pnpm start
```
This will execute the main script (`src/main.ts`) which reads the input files (`orders.json`, `couriers.json`, `zones.csv`, `log.csv`) from the root directory and generates the following output files `output` directory which it will create if it does not exist:
- `clean_orders.json`
- `plan.json`
- `reconciliation.json`

## Testing

The project includes a comprehensive test suite to ensure all functionality works correctly. To run the tests, use:

```bash
pnpm test
```

This will execute all test files in the `tests/` directory:
- **cleaner.test.ts** - Tests data cleaning and deduplication logic
- **planner.test.ts** - Tests courier assignment planning with constraints
- **reconciler.test.ts** - Tests plan vs. actual delivery reconciliation

All tests should pass, validating:
- Order ID normalization and deduplication
- Address-based duplicate detection with warnings
- Courier assignment with proper constraint handling
- Tie-breaking rules for courier selection
- Reconciliation of planned vs. actual deliveries

## Assumptions
Please refer to the `ASSUMPTIONS.md` file for a detailed list of assumptions made during the development of this program.
