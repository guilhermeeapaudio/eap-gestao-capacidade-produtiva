import { readFileSync, writeFileSync } from "node:fs";

const file = new URL("../src/nomus-import-v2.json", import.meta.url);
const bundle = JSON.parse(readFileSync(file, "utf8"));
const operationsByRoute = new Map();
const activeWorkCenters = new Set(bundle.data.workCenters.map(center => center.id));
let operationsWithoutActiveWorkCenter = 0;

for (const operation of bundle.data.operations) {
  if (operation.workCenterId && !activeWorkCenters.has(operation.workCenterId)) {
    operation.workCenterId = null;
    operationsWithoutActiveWorkCenter += 1;
  }
  if (!operationsByRoute.has(operation.routeId)) operationsByRoute.set(operation.routeId, []);
  operationsByRoute.get(operation.routeId).push(operation);
}

bundle.stats.operationsWithoutActiveWorkCenter = operationsWithoutActiveWorkCenter;

for (const route of bundle.data.routes) {
  const operations = operationsByRoute.get(route.id) || [];
  operations.forEach((operation, index) => {
    if (operation.id !== "nomus-operation-NaN") return;
    const routeSource = String(route.sourceId || route.id).replace(/[^a-zA-Z0-9_-]/g, "-");
    const sequence = String(operation.sequence || index + 1).replace(/[^a-zA-Z0-9_-]/g, "-");
    operation.id = `nomus-operation-${routeSource}-${sequence}-${index + 1}`;
    operation.sourceId = `${routeSource}:${sequence}:${index + 1}`;
  });
  route.operationIds = operations.map(operation => operation.id);
}

writeFileSync(file, JSON.stringify(bundle, null, 2));
console.log("IDs ausentes das operações foram reconstruídos de forma estável por roteiro e sequência.");
