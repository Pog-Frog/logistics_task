import fs from 'fs-extra';
import csv from 'csv-parser';
import { parse } from 'date-fns';
import { Order, Courier, ZoneMapping, LogEntry } from './types';

export async function loadOrders(filePath: string): Promise<any[]> {
  return fs.readJson(filePath);
}

export async function loadCouriers(filePath: string): Promise<Courier[]> {
  return fs.readJson(filePath);
}

export async function loadZoneMapping(filePath: string): Promise<ZoneMapping> {
  const mapping: ZoneMapping = {};
  return new Promise((resolve, reject) => {
    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (row) => {
        mapping[row.raw.toLowerCase()] = row.canonical;
      })
      .on('end', () => resolve(mapping))
      .on('error', (error) => reject(error));
  });
}

export async function loadLog(filePath: string): Promise<LogEntry[]> {
    const entries: LogEntry[] = [];
    return new Promise((resolve, reject) => {
        fs.createReadStream(filePath)
            .pipe(csv({ headers: ['orderId', 'courierId', 'deliveredAt'] }))
            .on('data', (row) => {
                entries.push({
                    orderId: row.orderId,
                    courierId: row.courierId,
                    deliveredAt: parse(row.deliveredAt, "yyyy-MM-dd HH:mm", new Date()),
                });
            })
            .on('end', () => resolve(entries))
            .on('error', (error) => reject(error));
    });
}
