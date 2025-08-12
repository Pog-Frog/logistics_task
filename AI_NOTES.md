# AI Usage Notes

This document outlines how I used an AI assistant (GitHub Copilot) to help build this project.

## Prompt 1: Project Scaffolding and Dependency Installation

**Prompt:**
> "ok here is the folder structure and what i have accomplished so for for a task that i have please scan the entire the hole code base and check if there are eny errors and any missing functionalities and any suggestions for improving the quality of the code, also use pnpm which i have installed on my system instead of npm" (followed by the full task description)

**What I Changed and Why:**
The AI immediately understood the request to use TypeScript and pnpm. It correctly initialized a `package.json` file and suggested installing relevant libraries like `fs-extra` for file system operations, `csv-parser` for reading CSV files, and `date-fns` for robust date parsing. It also set up a `tsconfig.json` file and the necessary development dependencies for TypeScript.

However, the initial `tsconfig.json` was a bit too basic. I had to modify it to include `"lib": ["es2017", "dom"]` and `"moduleResolution": "node"` to resolve some compilation errors related to modern JavaScript features (like `Object.entries`) and module resolution.

The AI also suggested installing `@types/csv-parser`, which does not exist in the npm registry. I had to manually remove this from the `package.json` file.

## Prompt 2: Generating Type Definitions

**Prompt:**
> create interfaces for the entities in `orders.json`, `couriers.json`, `zones.csv`, and `log.csv`. The interfaces should be strict and enforce the expected data types.
.

**What I Changed and Why:**
Copilot was excellent at autocompleting the interfaces. For example, once I typed `export interface Order {`, it suggested the correct fields and types based on the `orders.json` schema.

I made a few minor adjustments. For `paymentType`, I used a union type `'COD' | 'Prepaid'` to enforce the canonical values. For `deadline`, I specified the type as `Date | null` to account for parsing failures. I also added a `warnings?: string[]` field to the `Order` interface to hold any issues found during cleaning, which was a requirement.

## Prompt 3: Implementing the Reconciliation Logic

**Prompt:**
> fix the reconciler.ts, and fix the implementation for the logic to find missing, unexpected, and late orders.

**What I Changed and Why:**
The AI provided a very good starting point for the reconciliation logic. It correctly identified the need to use `Set` for efficient lookups of order IDs. It generated the logic for finding `missing` and `unexpected` orders.

However, the initial implementation for `misassigned` and `late` orders was slightly incorrect. It didn't properly handle the case where a courier ID in the log file might have different casing (e.g., "BOSTA" vs "Bosta"). I had to add `.toLowerCase()` and `.trim()` to ensure the comparison was case-insensitive and robust against whitespace.

For calculating `overloadedCouriers`, the AI's first attempt was to compare the *planned* weight against the capacity. The requirement was to use the *actual* delivered weight from the log. I had to correct the logic to sum the weights of the orders from the `log.csv` file for each courier and then compare that to their `dailyCapacity`.

## One Thing GPT Got Wrong That I Fixed

The most significant error was in the planning logic (`src/planner.ts`). The AI's initial implementation of the tie-breakers was incomplete. It correctly sorted by priority, but it did not correctly implement the "tightest deadline" and "lowest current assigned load" tie-breakers. The logic for sorting eligible couriers needed to be more complex. I had to rewrite the sort function for `eligibleCouriers` to correctly apply all the tie-breaker rules in the specified order. The AI also missed sorting the final output arrays alphabetically as required. I had to add `.sort()` calls to the `assignments`, `unassigned`, and `capacityUsage` arrays before returning the final plan.
