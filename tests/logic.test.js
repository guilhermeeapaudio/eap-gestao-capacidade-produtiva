const assert = require("node:assert/strict");
const L = require("../dist/logic.js");

const available = 30_480;
const product = {
  demand: 400,
  operations: [
    { id: "clean", seconds: 23 },
    { id: "individual", seconds: 14 },
    { id: "film", seconds: 26 },
    { id: "master", seconds: 78 },
    { id: "strap", seconds: 54 },
  ],
};

const scenarioA = { assignments: [{ label: "Posto único", operationIds: ["clean", "individual", "film", "master", "strap"] }] };
const scenarioB = { assignments: [
  { label: "Master", operationIds: ["master"] },
  { label: "Demais", operationIds: ["clean", "individual", "film", "strap"] },
] };
const scenarioC = { assignments: [
  { label: "Master", operationIds: ["master"] },
  { label: "Arqueação + limpeza", operationIds: ["strap", "clean"] },
  { label: "Filme + individual", operationIds: ["film", "individual"] },
] };

const a = L.calculateScenario(product, scenarioA, available);
assert.equal(a.posts[0].loadSeconds, 195);
assert.equal(a.capacity, 156);
assert.equal(a.difference, -244);
assert.equal(Math.round(a.attendance), 39);

const b = L.calculateScenario(product, scenarioB, available);
assert.equal(b.capacity, 260);
assert.equal(b.difference, -140);
assert.equal(Math.round(b.attendance), 65);

const c = L.calculateScenario(product, scenarioC, available);
assert.equal(c.capacity, 390);
assert.equal(c.difference, -10);
assert.equal(c.attendance, 97.5);

assert.equal(L.floorCapacity(available, 25), 1219);
assert.equal(L.floorCapacity(available, 19), 1604);
assert.equal(L.floorCapacity(available, 42), 725);
assert.equal(L.floorCapacity(available, 21), 1451);
assert.equal(L.floorCapacity(available, 49), 622);

const parallel = L.calculateScenario({ demand: 1500, operations: [{ id: "kit", seconds: 21 }] }, {
  parallel: true,
  assignments: [{ label: "P1", operationIds: ["kit"] }, { label: "P2", operationIds: ["kit"] }],
}, available);
assert.equal(parallel.capacity, 2902);

assert.equal(L.maxTimeForTarget(available, 400), 76.2);
assert.equal(L.dailyLoad(21, 1500), 31500);
assert.equal(L.formatDuration(31500), "08:45:00");

console.log("OK: cálculos de referência e regras de capacidade validados.");
