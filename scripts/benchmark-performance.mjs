import { readFileSync } from "node:fs";
import { performance } from "node:perf_hooks";

const imported = JSON.parse(readFileSync(new URL("../src/nomus-import-v2.json", import.meta.url), "utf8"));
const data = imported.data || {};
const routes = data.routes || [];
const operations = data.operations || [];

function measure(run, rounds = 7) {
  const samples = [];
  for (let index = 0; index < rounds; index += 1) {
    const start = performance.now();
    run();
    samples.push(performance.now() - start);
  }
  samples.sort((a, b) => a - b);
  return Number(samples[Math.floor(samples.length / 2)].toFixed(4));
}

const oldRouteLookupMs = measure(() => {
  for (const route of routes) operations.filter(operation => operation.routeId === route.id);
});

const operationsByRoute = new Map();
for (const operation of operations) {
  const rows = operationsByRoute.get(operation.routeId) || [];
  rows.push(operation);
  operationsByRoute.set(operation.routeId, rows);
}
const indexedRouteLookupMs = measure(() => {
  for (const route of routes) operationsByRoute.get(route.id) || [];
});

const representativeState = {
  products: data.products,
  routes: data.routes,
  operations: data.operations,
  resources: data.resources,
  workCenters: data.workCenters,
  operators: data.operators,
  tickets: [],
  ticketNotifications: [],
};
const deepTicketProjectionMs = measure(() => JSON.parse(JSON.stringify(representativeState)), 5);
const shallowTicketProjectionMs = measure(() => ({ ...representativeState, tickets: [], ticketNotifications: [] }), 5);
const serializedBytes = Buffer.byteLength(JSON.stringify(representativeState));

console.log(JSON.stringify({
  dataset: {
    products: data.products?.length || 0,
    routes: routes.length,
    operations: operations.length,
    resources: data.resources?.length || 0,
    operators: data.operators?.length || 0,
    serializedMB: Number((serializedBytes / 1024 / 1024).toFixed(2)),
  },
  medianMs: {
    routeLookupBefore: oldRouteLookupMs,
    routeLookupAfter: indexedRouteLookupMs,
    ticketProjectionBefore: deepTicketProjectionMs,
    ticketProjectionAfter: shallowTicketProjectionMs,
  },
  improvement: {
    routeLookup: oldRouteLookupMs && indexedRouteLookupMs ? Number((oldRouteLookupMs / indexedRouteLookupMs).toFixed(1)) : null,
    ticketProjection: deepTicketProjectionMs ? Number((deepTicketProjectionMs / Math.max(shallowTicketProjectionMs, 0.0001)).toFixed(1)) : null,
  },
}, null, 2));
