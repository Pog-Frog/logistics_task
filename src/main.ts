import fs from 'fs-extra';
import path from 'path';
import { loadOrders, loadCouriers, loadZoneMapping, loadLog } from './dataLoader';
import { cleanAndDeduplicateOrders } from './cleaner';
import { planAssignments } from './planner';
import { reconcile } from './reconciler';
import { Order } from './types';

async function main() {
  const baseDir = path.join(__dirname, '..');
  const outputDir = path.join(baseDir, 'output');
  await fs.ensureDir(outputDir);

  // Load all data
  const rawOrders = await loadOrders(path.join(baseDir, 'orders.json'));
  const couriers = await loadCouriers(path.join(baseDir, 'couriers.json'));
  const zoneMapping = await loadZoneMapping(path.join(baseDir, 'zones.csv'));
  const logEntries = await loadLog(path.join(baseDir, 'log.csv'));

  // 1. Clean and deduplicate orders
  const { orders: cleanedOrders, warnings } = cleanAndDeduplicateOrders(rawOrders, zoneMapping);
  
  // Add warnings to the order objects for the output file
  const ordersForJson = cleanedOrders.map(order => {
      const orderWarnings = warnings[order.orderId];
      if (orderWarnings && orderWarnings.length > 0) {
          return { ...order, warnings: orderWarnings };
      }
      return order;
  });

  await fs.writeJson(path.join(outputDir, 'clean_orders.json'), ordersForJson, { spaces: 2 });


  // 2. Plan courier assignments
  const plan = planAssignments(cleanedOrders, couriers);
  await fs.writeJson(path.join(outputDir, 'plan.json'), plan, { spaces: 2 });

  // 3. Reconcile plan vs. log
  const reconciliation = reconcile(plan, logEntries, cleanedOrders, couriers);
  await fs.writeJson(path.join(outputDir, 'reconciliation.json'), reconciliation, { spaces: 2 });

  console.log('Processing complete. Output files generated in "output" directory:');
  console.log('- clean_orders.json');
  console.log('- plan.json');
  console.log('- reconciliation.json');
}

main().catch(error => {
  console.error('An error occurred:', error);
  process.exit(1);
});
