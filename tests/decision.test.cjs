"use strict";

const assert = require("node:assert/strict");
const test = require("node:test");
const finance = require("../skills/agency-pitch-decision/scripts/finance.js");
const recommend = require("../recommendation.js");

const attractive = {
  seniorHours: 60, seniorRate: 110, otherHours: 180, otherRate: 65, externalCosts: 2500, pitchFee: 3000,
  winProbability: .25, method: "budget", feeRevenue: 300000, period: "annual", margin: .18, duration: 24,
};
const shortfall = {
  ...attractive, seniorHours: 100, otherHours: 240, externalCosts: 4000, pitchFee: 2000,
  feeRevenue: 120000, period: "contract", margin: .15, duration: 12,
};
const strategic = {
  priorities: ["Creative fame and recognition", "Improved agency positioning"], creative: "High", reputation: "High",
};
const low = { priorities: [], creative: "Low", reputation: "Low" };
const unknown = { ...low, reputation: "Unknown or insufficient information" };

function verifyValues(values, expected) {
  for (const [key, value] of Object.entries(expected)) assert.equal(values[key], value, key);
}

test("attractive pitch case separates the attractive direct outcome from repeated-pitch economics", () => {
  const result = finance.assess(attractive);
  verifyValues(result.values, {
    teamHours: 240, personDays: 30, internalCost: 18300, directCost: 20800, netInvestment: 17800, netExternal: -500,
    monthlyRevenue: 25000, totalRevenue: 600000, monthlyContribution: 4500, lifetimeContribution: 108000,
    winOutcome: 90200, lossOutcome: -17800, payback: 17800 / 4500,
    pitchesPerWin: 4, costPerWin: 71200, riskAdjustedPayback: 71200 / 4500,
  });
  assert.equal(finance.formatValue(result.values.payback, "months"), "4 mo");
  const decision = recommend(result, { ...strategic, reputation: "Moderate" });
  assert.equal(decision.kind, "worthwhile");
  assert.match(decision.strategic, /creative potential aligns/);
});

test("strategic shortfall case recognises a strategic trade-off and calculates independent negotiated targets", () => {
  const result = finance.assess(shortfall);
  verifyValues(result.values, {
    teamHours: 340, personDays: 42.5, internalCost: 26600, directCost: 30600,
    netInvestment: 28600, netExternal: 2000, monthlyRevenue: 10000, totalRevenue: 120000, monthlyContribution: 1500,
    lifetimeContribution: 18000, winOutcome: -10600, lossOutcome: -28600, payback: 28600 / 1500,
    pitchesPerWin: 4, costPerWin: 114400, riskAdjustedPayback: 114400 / 1500,
  });
  assert.equal(finance.formatValue(result.values.payback, "months"), "19.1 mo");
  assert.deepEqual(result.referencePoints, {
    maximumInvestment: 18000, requiredPitchFee: 12600, requiredDuration: 28600 / 1500,
    requiredTotalRevenue: 28600 / .15, requiredMonthlyRevenue: 28600 / .15 / 12, requiredMargin: 28600 / 120000,
  });
  assert.equal(recommend(result, strategic).kind, "strategic");
});

test("strategy preparation case inherits the rate, frees capacity and increases external spending", () => {
  const result = finance.strategyScenario(Object.freeze({ ...shortfall }), {
    team: "senior", strategyHours: 60, reductionType: "fraction", reduction: .5, additionalCosts: 200,
  });
  verifyValues(result, { inheritedRate: 110, hoursSaved: 30, personDaysSaved: 3.75, grossSavings: 3300, netSavings: 3100 });
  verifyValues(result.revised.values, {
    teamHours: 310, netInvestment: 25500, netExternal: 2200, payback: 17, winOutcome: -7500, lossOutcome: -25500,
    winProbability: .25, totalRevenue: 120000, lifetimeContribution: 18000, duration: 12,
  });
  assert.equal(result.baseline.values.netInvestment, 28600);
  assert.equal(recommend(result.revised, strategic).kind, "strategic");
});

test("direct recommendation works without odds and is invariant to repeated-pitch caution", () => {
  const noOdds = finance.assess({ ...attractive, winProbability: null });
  const difficultRepeat = finance.assess({ ...attractive, winProbability: .05 });
  assert.equal(noOdds.individualComplete, true);
  assert.equal(noOdds.values.pitchesPerWin, undefined);
  assert.equal(noOdds.values.winOutcome, 90200);
  assert.ok(difficultRepeat.flags.includes("riskAdjustedBeyondDuration"));
  assert.deepEqual(recommend(noOdds, strategic), recommend(difficultRepeat, strategic));
  assert.equal(finance.assess({ ...attractive, winProbability: 0 }).individualComplete, true);
});

test("a longer fixed-total contract keeps total fees and contribution unchanged", () => {
  const result = finance.compare(shortfall, { duration: 24 });
  verifyValues(result.revised.values, { totalRevenue: 120000, monthlyRevenue: 5000,
    lifetimeContribution: 18000, monthlyContribution: 750, payback: 28600 / 750, winOutcome: -10600 });
  assert.equal(result.differences.totalRevenue, 0);
});

test("invalid or impossible financial targets are omitted or explicitly flagged", () => {
  const zeroMargin = finance.assess({ ...shortfall, margin: 0 });
  assert.equal(zeroMargin.referencePoints.requiredTotalRevenue, undefined);
  assert.equal(zeroMargin.referencePoints.requiredDuration, undefined);
  assert.equal(zeroMargin.referencePoints.requiredPitchFee, 30600);
  assert.equal(finance.assess({ ...shortfall, feeRevenue: 10000 }).referencePoints.marginImpossible, true);
  assert.equal(finance.assess({ ...shortfall, feeRevenue: 0 }).referencePoints.requiredMargin, undefined);
  const negative = finance.assess({ ...shortfall, margin: -.1 });
  assert.deepEqual(negative.referencePoints, { negativeContribution: true });
  assert.equal(recommend(negative, strategic).kind, "servicing");
});

test("hours-and-rates revenue target holds billable effort and servicing costs fixed", () => {
  const hours = { ...shortfall, method: "hours", billableHours: 100, billingRate: 100, servicingRate: 80, servicingCosts: 500 };
  const result = finance.assess(hours);
  assert.equal(result.referencePoints.requiredTotalRevenue, 130600);
  assert.equal(result.referencePoints.requiredMonthlyRevenue, 130600 / 12);
  assert.equal(result.referencePoints.requiredMargin, undefined);
  assert.equal(finance.assess({ ...hours, billableHours: 0 }).referencePoints.requiredTotalRevenue, undefined);
});

test("signed outcomes distinguish external surplus, full cost recovery and negative account contribution", () => {
  const balance = finance.assess({ ...shortfall, pitchFee: 30600 });
  verifyValues(balance.values, { netExternal: -26600, netInvestment: 0, lossOutcome: 0, winOutcome: 18000 });
  assert.equal(balance.values.payback, undefined);
  const surplus = finance.assess({ ...shortfall, pitchFee: 50000, margin: -.1 });
  verifyValues(surplus.values, { netInvestment: -19400, lossOutcome: 19400, winOutcome: 7400 });
  assert.equal(recommend(surplus, strategic).kind, "servicing");
});

test("rules distinguish unknown, low, marginal and incomplete cases", () => {
  const result = finance.assess(shortfall);
  assert.equal(recommend(result, unknown).kind, "unknown");
  assert.equal(recommend(result, low).kind, "reconsider");
  const narrow = finance.assess({ ...shortfall, margin: .24 });
  assert.equal(narrow.values.winOutcome, 200);
  assert.equal(recommend(narrow, low).kind, "marginal");
  assert.equal(recommend(finance.assess({ ...shortfall, otherRate: null }), strategic).kind, "incomplete");
});

test("explicit zero scenario input overrides the baseline and only changes related outputs", () => {
  const result = finance.compare(shortfall, { pitchFee: 0, externalCosts: 0 });
  verifyValues(result.revised.values, { pitchFee: 0, externalCosts: 0, netExternal: 0, netInvestment: 26600 });
  assert.equal(result.baseline.values.pitchFee, 2000);
  assert.equal(result.differences.lifetimeContribution, 0);
});

test("strategy scenario reports lower external surplus while preserving signed calculations", () => {
  const baseline = {
    ...attractive, seniorHours: 100, seniorRate: 150, otherHours: 100, otherRate: 100,
    externalCosts: 5000, pitchFee: 10000,
  };
  const strategy = { team: "senior", strategyHours: 100, reductionType: "fraction", reduction: .5 };
  const noCost = finance.strategyScenario(baseline, { ...strategy, additionalCosts: 0 });
  const software = finance.strategyScenario(baseline, { ...strategy, additionalCosts: 500 });
  verifyValues(noCost.baseline.values, { netInvestment: 20000, netExternal: -5000 });
  verifyValues(noCost, { grossSavings: 7500, netSavings: 7500 });
  verifyValues(noCost.revised.values, { netInvestment: 12500, netExternal: -5000 });
  verifyValues(software, { grossSavings: 7500, netSavings: 7000 });
  verifyValues(software.revised.values, { netInvestment: 13000, netExternal: -4500 });
  assert.equal(software.differences.netExternal, 500);
  assert.deepEqual(finance.compareExternalBalance(noCost.baseline.values.netExternal, noCost.revised.values.netExternal, "EUR"),
    ["External surplus after pitch fee", "€5,000.00", "€5,000.00", "No change"]);
  assert.deepEqual(finance.compareExternalBalance(software.baseline.values.netExternal, software.revised.values.netExternal, "EUR"),
    ["External surplus after pitch fee", "€5,000.00", "€4,500.00", "€500.00 lower surplus"]);
});

test("external balance labels surplus, spending, exact coverage and unavailable amounts", () => {
  assert.deepEqual(finance.externalBalance(-5000, "EUR"), ["External surplus after pitch fee", "€5,000.00"]);
  assert.deepEqual(finance.externalBalance(500, "GBP"), ["Net external expenditure", "£500.00"]);
  assert.deepEqual(finance.externalBalance(0, "EUR"), ["External balance after pitch fee", "Pitch fee covers external expenditure exactly"]);
  assert.deepEqual(finance.externalBalance(undefined, "EUR"), ["External balance after pitch fee", "—"]);
  assert.deepEqual(finance.compareExternalBalance(500, 300, "EUR"),
    ["Net external expenditure", "€500.00", "€300.00", "€200.00 lower expenditure"]);
  assert.deepEqual(finance.compareExternalBalance(500, 700, "EUR"),
    ["Net external expenditure", "€500.00", "€700.00", "€200.00 higher expenditure"]);
  assert.deepEqual(finance.compareExternalBalance(-500, -700, "EUR"),
    ["External surplus after pitch fee", "€500.00", "€700.00", "€200.00 higher surplus"]);
});

test("scenario comparison labels both ends of a crossing or exact coverage", () => {
  assert.deepEqual(finance.compareExternalBalance(-5000, 500, "EUR"),
    ["External balance after pitch fee", "€5,000.00 surplus", "€500.00 expenditure", "From surplus to expenditure"]);
  assert.deepEqual(finance.compareExternalBalance(500, -5000, "EUR"),
    ["External balance after pitch fee", "€500.00 expenditure", "€5,000.00 surplus", "From expenditure to surplus"]);
  assert.deepEqual(finance.compareExternalBalance(-5000, 0, "EUR"),
    ["External balance after pitch fee", "€5,000.00 surplus", "Pitch fee covers external expenditure exactly", "From surplus to exact coverage"]);
  assert.deepEqual(finance.compareExternalBalance(0, 500, "EUR"),
    ["External balance after pitch fee", "Pitch fee covers external expenditure exactly", "€500.00 expenditure", "From exact coverage to expenditure"]);
  assert.deepEqual(finance.compareExternalBalance(undefined, 500, "EUR"),
    ["External balance after pitch fee", "—", "€500.00 expenditure", "—"]);
});

test("priority wording follows the selection count and blank reasoning is omitted", () => {
  const individual = finance.assess(attractive);
  const none = recommend(individual, low);
  assert.deepEqual(none.priorityDetails, [["Agency priorities", "No priority specified"]]);
  assert.doesNotMatch(none.strategic, /primary priority/);

  const one = recommend(individual, { ...strategic, priorities: ["Creative fame and recognition"], reasoning: " \n  " });
  assert.deepEqual(one.priorityDetails, [["Primary priority", "Creative fame and recognition"]]);
  assert.match(one.strategic, /aligns with your primary priority of creative fame and recognition/);

  const financial = recommend(individual, { ...low, priorities: ["Profitable growth"] });
  assert.match(financial.strategic, /Your primary priority is profitable growth/);

  const many = recommend(individual, { ...strategic, reasoning: "  Win work we can show.  " });
  assert.deepEqual(many.priorityDetails, [
    ["Selected priorities", "Creative fame and recognition, Improved agency positioning"],
    ["Your reasoning", "Win work we can show."],
  ]);
  assert.doesNotMatch(many.strategic, /primary priority/);
});

test("the strategic heading reflects the assessed financial case and its strategic trade-off", () => {
  assert.equal(recommend(finance.assess(attractive), strategic).strategyHeading, "Strategic reasons to pitch");
  assert.equal(recommend(finance.assess(shortfall), strategic).strategyHeading, "Why we might pitch anyway");
  assert.equal(recommend(finance.assess(shortfall), low).strategyHeading, "Agency priorities and strategic potential");
  assert.equal(recommend(finance.assess({ ...shortfall, duration: null }), strategic).strategyHeading,
    "Agency priorities and strategic potential");
});
