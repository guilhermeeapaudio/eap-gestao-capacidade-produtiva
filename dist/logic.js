(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.CapacityLogic = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const floorCapacity = (availableSeconds, loadSeconds) =>
    loadSeconds > 0 ? Math.floor(availableSeconds / loadSeconds) : Infinity;

  const percent = (capacity, demand) => demand > 0 ? (capacity / demand) * 100 : 0;

  function calculateScenario(product, scenario, defaultAvailableSeconds) {
    const opMap = Object.fromEntries(product.operations.map((op) => [op.id, op]));
    const posts = (scenario.assignments || []).map((assignment, index) => {
      const operations = (assignment.operationIds || []).map((id) => opMap[id]).filter(Boolean);
      const calculatedLoad = operations.reduce((sum, op) => sum + Number(op.seconds || 0), 0);
      const loadSeconds = assignment.loadOverride == null ? calculatedLoad : Number(assignment.loadOverride);
      const availableSeconds = Number(assignment.availableSeconds || defaultAvailableSeconds);
      return {
        ...assignment,
        index,
        operations,
        calculatedLoad,
        loadSeconds,
        availableSeconds,
        capacity: floorCapacity(availableSeconds, loadSeconds),
      };
    });

    const valid = posts.filter((post) => Number.isFinite(post.capacity));
    let capacity = 0;
    let bottleneck = null;
    if (valid.length) {
      if (scenario.parallel) {
        capacity = valid.reduce((sum, post) => sum + post.capacity, 0);
        bottleneck = { label: "Postos paralelos", capacity };
      } else {
        bottleneck = valid.reduce((min, post) => post.capacity < min.capacity ? post : min);
        capacity = bottleneck.capacity;
      }
    }
    const demand = Number(product.demand || 0);
    return {
      capacity,
      attendance: percent(capacity, demand),
      difference: capacity - demand,
      bottleneck,
      posts,
    };
  }

  function maxTimeForTarget(availableSeconds, demand) {
    return demand > 0 ? availableSeconds / demand : 0;
  }

  function dailyLoad(secondsPerUnit, quantity) {
    return Number(secondsPerUnit || 0) * Number(quantity || 0);
  }

  function formatDuration(totalSeconds) {
    const value = Math.max(0, Math.round(Number(totalSeconds || 0)));
    const hours = Math.floor(value / 3600);
    const minutes = Math.floor((value % 3600) / 60);
    const seconds = value % 60;
    return [hours, minutes, seconds].map((part) => String(part).padStart(2, "0")).join(":");
  }

  return { floorCapacity, percent, calculateScenario, maxTimeForTarget, dailyLoad, formatDuration };
});
