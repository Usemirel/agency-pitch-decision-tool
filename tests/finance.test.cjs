"use strict";

const assert = require("node:assert/strict");
const test = require("node:test");
const { execFileSync, spawnSync } = require("node:child_process");
const { resolve } = require("node:path");
const { readFileSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { assess, compare, strategyScenario, formatValue } =
  require("../skills/agency-pitch-decision/scripts/finance.js");
const { baseline, expected, strategy } = require("./reference.json");

const hours = {
  ...baseline, method: "hours", billableHours: 160, billingRate: 125, servicingRate: 100, servicingCosts: 0,
};

test("annual fee budget produces every reference result at full precision", () => {
  assert.deepEqual(assess(baseline), { values: expected, flags: [], issues: {}, individualComplete: true, referencePoints: {} });
});

test("monthly, annual and total contract amounts normalise to the same monthly revenue", () => {
  assert.deepEqual(assess({ ...baseline, period: "monthly", feeRevenue: 20000 }).values, expected);
  assert.deepEqual(assess({ ...baseline, period: "contract", feeRevenue: 480000 }).values, expected);
});

test("hours-and-rates method gives equivalent results and subtracts additional costs once", () => {
  assert.deepEqual(assess(hours).values, expected);
  const addedCost = assess({ ...hours, servicingCosts: 250 });
  assert.equal(addedCost.values.monthlyRevenue, 20000);
  assert.equal(addedCost.values.monthlyContribution, 3750);
});

test("missing and null inputs produce partial calculations, never implicit zeros", () => {
  const result = assess({ ...baseline, pitchFee: undefined, winProbability: null, feeRevenue: "" });
  assert.deepEqual(result.issues, { pitchFee: "missing", winProbability: "missing", feeRevenue: "missing" });
  assert.deepEqual(result.values, { teamHours: 104, personDays: 13, internalCost: 7200, externalCosts: 500, directCost: 7700, duration: 24 });
  assert.deepEqual(assess({ method: "hours" }).values, {});
  assert.equal(assess({ ...hours, servicingCosts: undefined }).values.monthlyContribution, undefined);
});

test("only total contract revenue needs a duration to calculate monthly revenue", () => {
  assert.equal(assess({ ...baseline, duration: null }).values.monthlyRevenue, 20000);
  assert.equal(assess({ ...baseline, period: "contract", duration: null }).values.monthlyRevenue, undefined);
});

test("nonnumeric, nonfinite and unrecognised inputs are rejected", () => {
  const result = assess({ ...baseline, seniorRate: "100", pitchFee: NaN, duration: Infinity, period: "weekly" });
  assert.deepEqual(result.issues, { seniorRate: "number", pitchFee: "number", duration: "number", period: "choice" });
  assert.equal(assess({ ...baseline, method: "invalid" }).issues.method, "choice");
});

test("negative expenses, hours, rates and revenue are invalid", () => {
  for (const field of ["seniorHours", "seniorRate", "otherHours", "otherRate", "externalCosts", "pitchFee", "feeRevenue"]) {
    assert.equal(assess({ ...baseline, [field]: -1 }).issues[field], "minimum", field);
  }
  for (const field of ["billableHours", "billingRate", "servicingRate", "servicingCosts"]) {
    assert.equal(assess({ ...hours, [field]: -1 }).issues[field], "minimum", field);
  }
  assert.equal(assess({ ...baseline, duration: 0 }).issues.duration, "minimum");
  assert.equal(assess({ ...baseline, margin: 1.1 }).issues.margin, "maximum");
});

test("zero pitch cost and zero pitch fee are recognised independently", () => {
  const noCost = assess({ ...baseline, seniorHours: 0, otherHours: 0, externalCosts: 0, pitchFee: 0 });
  assert.equal(noCost.values.directCost, 0);
  assert.equal(noCost.values.netInvestment, 0);
  assert.equal(noCost.values.costPerWin, 0);
  assert.equal(noCost.values.expectedContribution, 24000);
  assert.deepEqual(noCost.flags, ["noOutstandingInvestment"]);
  const noFee = assess({ ...baseline, pitchFee: 0 });
  assert.equal(noFee.values.netInvestment, 7700);
});

test("fees exceeding cost leave no outstanding investment, even with negative account contribution", () => {
  const result = assess({ ...baseline, pitchFee: 8000, margin: -0.02 });
  assert.equal(result.values.netInvestment, -300);
  assert.equal(result.values.costPerWin, -1200);
  assert.equal(result.values.monthlyContribution, -400);
  assert.equal(result.values.expectedContribution, -2100);
  assert.equal(result.values.payback, undefined);
  assert.equal(result.values.riskAdjustedPayback, undefined);
  assert.equal(result.values.breakEven, undefined);
  assert.deepEqual(result.flags, ["noOutstandingInvestment", "nonPositiveContribution"]);
});

test("zero and negative contributions cannot recover positive investment", () => {
  for (const inputs of [{ ...baseline, margin: 0 }, { ...baseline, margin: -2 }, { ...hours, servicingRate: 130 }]) {
    const result = assess(inputs);
    assert.deepEqual(result.issues, {});
    assert.ok(result.values.monthlyContribution <= 0);
    assert.equal(result.values.payback, undefined);
    assert.equal(result.values.riskAdjustedPayback, undefined);
    assert.equal(result.values.breakEven, undefined);
    assert.deepEqual(result.flags, ["nonPositiveContribution", "cannotRecover"]);
  }
});

test("very low nonzero probability retains full precision", () => {
  const result = assess({ ...baseline, winProbability: 1e-8 });
  assert.equal(result.values.costPerWin, 570000000000);
  assert.equal(result.values.riskAdjustedPayback, 142500000);
  assert.equal(result.values.expectedContribution, -5699.99904);
});

test("100% win probability equates both payback periods, zero is invalid", () => {
  const certain = assess({ ...baseline, winProbability: 1 });
  assert.equal(certain.values.costPerWin, 5700);
  assert.equal(certain.values.payback, certain.values.riskAdjustedPayback);
  assert.equal(certain.values.expectedContribution, 90300);
  const impossible = assess({ ...baseline, winProbability: 0 });
  assert.equal(impossible.issues.winProbability, "minimum");
  assert.equal(impossible.values.costPerWin, undefined);
  assert.equal(impossible.values.expectedContribution, undefined);
  assert.equal(impossible.values.payback, 1.425);
  assert.equal(assess({ ...baseline, winProbability: 1.01 }).issues.winProbability, "maximum");
});

test("short account duration flags both paybacks and break-even above 100%", () => {
  const result = assess({ ...baseline, duration: 1 });
  assert.equal(result.values.breakEven, 1.425);
  assert.deepEqual(result.flags, ["paybackBeyondDuration", "riskAdjustedBeyondDuration", "breakEvenAboveCertainWin"]);
  assert.deepEqual(assess({ ...baseline, duration: 2 }).flags, ["riskAdjustedBeyondDuration"]);
  assert.deepEqual(assess({ ...baseline, duration: 1.425, winProbability: 1 }).flags, []);
});

test("general scenario applies only explicit overrides and keeps the original baseline", () => {
  const immutable = Object.freeze({ ...baseline });
  const result = compare(immutable, { pitchFee: 2500 });
  assert.deepEqual(result.baseline.values, expected);
  assert.equal(result.revised.values.netInvestment, 5200);
  assert.equal(result.revised.values.monthlyContribution, 4000);
  assert.equal(result.differences.netInvestment, -500);
  assert.equal(result.differences.expectedContribution, 500);
  assert.equal(result.differences.monthlyContribution, 0);
  assert.equal(immutable.pitchFee, 2000);
});

test("scenario rejects unknown overrides and still reports invalid revised input", () => {
  const result = compare(baseline, { method: "hours", marginTypo: 0.25 });
  assert.deepEqual(result.issues, { changes: "unsupported" });
  assert.deepEqual(result.unsupported, ["method", "marginTypo"]);
  assert.equal(compare(baseline, { winProbability: 0 }).revised.issues.winProbability, "minimum");
});

test("strategy reference scenario recalculates acquisition metrics and leaves contract economics unchanged", () => {
  const result = strategyScenario(Object.freeze({ ...baseline }), strategy);
  assert.deepEqual(result.baseline.values, expected);
  assert.equal(result.hoursSaved, 6);
  assert.equal(result.grossSavings, 600);
  assert.equal(result.netSavings, 500);
  assert.deepEqual(result.revised.values, {
    ...expected, directCost: 7200, netInvestment: 5200, costPerWin: 20800, payback: 1.3,
    teamHours: 98, personDays: 12.25, internalCost: 6600, externalCosts: 600, netExternal: -1400, winOutcome: 90800, lossOutcome: -5200,
    riskAdjustedPayback: 5.2, expectedContribution: 18800, breakEven: 5200 / 96000,
  });
  assert.equal(result.differences.monthlyRevenue, 0);
  assert.equal(result.differences.lifetimeContribution, 0);
  assert.equal(result.differences.expectedContribution, 500);
});

test("strategy scenario caps preparation hours and inherits the relevant team rate", () => {
  assert.equal(strategyScenario(baseline, { ...strategy, strategyHours: 25 }).issues.strategyHours, "baselineHours");
  const otherTeam = strategyScenario(baseline, { ...strategy, team: "other", strategyHours: 80 });
  assert.equal(otherTeam.inheritedRate, 60);
  assert.equal(otherTeam.grossSavings, 2400);
  assert.equal(strategyScenario(baseline, { ...strategy, reduction: 1.01 }).issues.reduction, "strategyHours");
  assert.equal(strategyScenario(baseline, { ...strategy, reductionType: "hours", reduction: 12.01 }).issues.reduction, "strategyHours");
  assert.equal(strategyScenario(baseline, { ...strategy, reductionType: "hours", reduction: 12 }).hoursSaved, 12);
  assert.equal(strategyScenario(baseline, { ...strategy, additionalCosts: null }).issues.additionalCosts, "missing");
  assert.equal(strategyScenario({ ...baseline, seniorRate: null }, strategy).issues.baseline, "incomplete");
  assert.equal(strategyScenario({ ...baseline, duration: null }, strategy).revised.values.netInvestment, 5200);
});

test("strategy scenario can increase investment when extra costs outweigh savings", () => {
  const result = strategyScenario(baseline, { ...strategy, additionalCosts: 1000 });
  assert.equal(result.netSavings, -400);
  assert.equal(result.revised.values.netInvestment, 6100);
  assert.equal(result.differences.expectedContribution, -400);
});

test("currency symbols change display with no exchange conversion", () => {
  assert.equal(formatValue(5700, "money", "EUR"), "€5,700.00");
  assert.equal(formatValue(5700, "money", "GBP"), "£5,700.00");
  assert.equal(formatValue(5700, "money", "USD"), "$5,700.00");
  assert.equal(formatValue(500, "money", "EUR", { delta: true }), "+€500.00");
});

test("formatting rounds only the displayed values and distinguishes tiny nonzero results", () => {
  const result = assess({ ...baseline, pitchFee: 7700 - 0.000123 });
  const { netInvestment, breakEven } = result.values;
  assert.equal(netInvestment, 7700 - (7700 - 0.000123));
  assert.equal(breakEven, netInvestment / 96000);
  assert.equal(formatValue(netInvestment, "money"), "<€0.01");
  assert.equal(formatValue(expected.breakEven, "percent"), "5.9375%");
  assert.equal(formatValue(-0.00520833333, "points"), "-0.5208 pp");
  assert.equal(formatValue(undefined, "months"), "—");
  assert.notEqual(formatValue(1e-8, "percent"), "0%");
});

test("values beyond the supported numeric range produce an issue rather than infinity", () => {
  const result = assess({ ...baseline, seniorRate: Number.MAX_VALUE });
  assert.equal(result.values.directCost, undefined);
  assert.equal(result.issues.calculation, "range");
});

test("portable CLI produces matching results from outside the repository", () => {
  const script = resolve(__dirname, "../skills/agency-pitch-decision/scripts/assess.cjs");
  const run = (input) => JSON.parse(execFileSync(process.execPath, [script], { input: JSON.stringify(input), cwd: tmpdir() }));
  assert.deepEqual(run({ baseline }).values, expected);
  assert.equal(run({ baseline, strategy }).revised.values.expectedContribution, 18800);
  assert.equal(run({ baseline, changes: { pitchFee: 2500 } }).revised.values.netInvestment, 5200);
  assert.equal(run({ baseline: { ...baseline, pitchFee: null } }).issues.pitchFee, "missing");
  const invalid = spawnSync(process.execPath, [script], { input: '{"baseline":[]}' });
  assert.equal(invalid.status, 1);
});

test("the skill carries the same MIT notice for independent distribution", () => {
  const rootLicense = readFileSync(resolve(__dirname, "../LICENSE"), "utf8");
  const skillLicense = readFileSync(resolve(__dirname, "../skills/agency-pitch-decision/LICENSE"), "utf8");
  assert.equal(skillLicense, rootLicense);
});

test("AI acceptance cases B and E work through the bundled CLI with a pooled internal rate", () => {
  const script = resolve(__dirname, "../skills/agency-pitch-decision/scripts/assess.cjs");
  const baseline = {
    seniorHours: 600, seniorRate: 120, otherHours: 0, otherRate: 0,
    externalCosts: 0, pitchFee: 2000, method: "budget", feeRevenue: 300000,
    period: "contract", duration: 12, margin: .2, winProbability: .25,
  };
  const run = (input) => JSON.parse(execFileSync(process.execPath, [script], { input: JSON.stringify(input) }));
  const direct = run({ baseline });
  assert.equal(direct.individualComplete, true);
  assert.deepEqual(
    [direct.values.teamHours, direct.values.internalCost, direct.values.netInvestment, direct.values.netExternal,
      direct.values.monthlyContribution, direct.values.lifetimeContribution, direct.values.payback,
      direct.values.winOutcome, direct.values.lossOutcome],
    [600, 72000, 70000, -2000, 5000, 60000, 14, -10000, -70000],
  );
  assert.equal(direct.referencePoints.requiredPitchFee, 12000);
  assert.equal(direct.referencePoints.requiredTotalRevenue, 350000);
  const hoursToBreakEven = (direct.values.netInvestment - direct.values.lifetimeContribution) / baseline.seniorRate;
  assert.equal(Math.ceil(hoursToBreakEven), 84);
  assert.equal(run({ baseline, changes: { seniorHours: 600 - Math.ceil(hoursToBreakEven) } }).revised.values.winOutcome, 80);
  const scenario = run({ baseline, strategy: {
    team: "senior", strategyHours: 100, reductionType: "fraction", reduction: .5, additionalCosts: 500,
  } });
  assert.deepEqual(scenario.baseline, direct);
  assert.deepEqual(
    [scenario.hoursSaved, scenario.grossSavings, scenario.netSavings, scenario.revised.values.netInvestment,
      scenario.revised.values.netExternal, scenario.revised.values.winOutcome, scenario.revised.values.lossOutcome],
    [50, 6000, 5500, 64500, -1500, -4500, -64500],
  );
});
