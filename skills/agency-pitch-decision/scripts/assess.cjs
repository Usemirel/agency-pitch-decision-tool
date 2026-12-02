"use strict";

const { readFileSync } = require("node:fs");
const { assess, compare, strategyScenario } = require("./finance.js");

try {
  const request = JSON.parse(readFileSync(0, "utf8"));
  if (!request || typeof request !== "object" || !request.baseline ||
      typeof request.baseline !== "object" || Array.isArray(request.baseline)) {
    throw new Error("Provide an object with a baseline input object.");
  }
  for (const key of ["changes", "strategy"]) {
    if (Object.hasOwn(request, key) &&
        (!request[key] || typeof request[key] !== "object" || Array.isArray(request[key]))) {
      throw new Error(`Provide ${key} as an object when used.`);
    }
  }
  if (request.changes && request.strategy) {
    throw new Error("Send changes and strategy as separate scenarios against the same baseline.");
  }
  const result = request.changes ? compare(request.baseline, request.changes)
    : request.strategy ? strategyScenario(request.baseline, request.strategy)
      : assess(request.baseline);
  process.stdout.write(JSON.stringify(result, null, 2) + "\n");
} catch (error) {
  process.stderr.write(error.message + "\n");
  process.exitCode = 1;
}
