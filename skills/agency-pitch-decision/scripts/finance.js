/* Shared by calculator.html and the portable Node.js assessment script. */
(function (createEngine) {
  "use strict";
  if (typeof module === "object" && module.exports) {
    module.exports = createEngine();
  } else {
    globalThis.PitchFinance = createEngine();
  }
})(function () {
  "use strict";

  const pitchFields = {
    seniorHours: { min: 0 },
    seniorRate: { min: 0 },
    otherHours: { min: 0 },
    otherRate: { min: 0 },
    externalCosts: { min: 0 },
    pitchFee: { min: 0 },
    winProbability: { above: 0, max: 1 },
  };
  const returnFields = {
    budget: {
      feeRevenue: { min: 0 },
      period: { choices: ["monthly", "annual", "contract"] },
      margin: { max: 1 },
      duration: { above: 0 },
    },
    hours: {
      billableHours: { min: 0 },
      billingRate: { min: 0 },
      servicingRate: { min: 0 },
      servicingCosts: { min: 0 },
      duration: { above: 0 },
    },
  };
  const HOURS_PER_DAY = 8;
  const metrics = {
    teamHours: ["Total team hours", "hours"],
    personDays: ["Team capacity", "days"],
    internalCost: ["Internal team costs", "money"],
    externalCosts: ["External pitch expenditure", "money"],
    pitchFee: ["Pitch fee", "money"],
    directCost: ["Total pitch cost", "money"],
    netInvestment: ["Net pitch investment", "money"],
    netExternal: ["Net external expenditure after the pitch fee", "money"],
    monthlyRevenue: ["Estimated monthly agency fee revenue", "money"],
    totalRevenue: ["Expected total agency fee revenue", "money"],
    duration: ["Expected account duration", "months"],
    monthlyContribution: ["Estimated monthly contribution", "money"],
    lifetimeContribution: ["Total estimated account contribution", "money"],
    payback: ["Time to recover pitch investment", "months"],
    winOutcome: ["Estimated account contribution after pitch costs", "money"],
    lossOutcome: ["Economic outcome if lost", "money"],
    winProbability: ["Estimated win probability", "percent"],
    pitchesPerWin: ["Average pitches per account won", "number"],
    costPerWin: ["Combined pitch investment per account won", "money"],
    riskAdjustedPayback: ["Time to recover the cost of winning one account", "months"],
    expectedContribution: ["Probability-weighted expected financial contribution after pitch costs", "money"],
    breakEven: ["Financial break-even win probability", "percent"],
  };
  const strategyFields = {
    team: { choices: ["senior", "other"] },
    strategyHours: { min: 0 },
    reductionType: { choices: ["hours", "fraction"] },
    reduction: { min: 0 },
    additionalCosts: { min: 0 },
  };
  const monthFormat = new Intl.NumberFormat("en", { maximumFractionDigits: 1 });
  const amountFormat = new Intl.NumberFormat("en", { maximumFractionDigits: 3 });
  const percentFormat = new Intl.NumberFormat("en", { maximumFractionDigits: 4 });

  function validate(fields, input, issues) {
    for (const [field, rule] of Object.entries(fields)) {
      const value = input[field];
      if (value === undefined || value === null || value === "") {
        issues[field] = "missing";
      } else if (rule.choices) {
        if (!rule.choices.includes(value)) issues[field] = "choice";
      } else if (typeof value !== "number" || !Number.isFinite(value)) {
        issues[field] = "number";
      } else if ((rule.min !== undefined && value < rule.min) ||
                 (rule.above !== undefined && value <= rule.above)) {
        issues[field] = "minimum";
      } else if (rule.max !== undefined && value > rule.max) {
        issues[field] = "maximum";
      }
    }
  }

  function storeResult(values, issues, key, value) {
    if (Number.isFinite(value)) {
      values[key] = value === 0 ? 0 : value;
    } else {
      issues.calculation = "range";
    }
  }

  function greaterThan(value, limit) {
    return value - limit > Math.max(Math.abs(value), Math.abs(limit)) * Number.EPSILON * 4;
  }

  function flagsFor(values, duration) {
    const flags = [];
    if (values.netInvestment <= 0) flags.push("noOutstandingInvestment");
    if (values.monthlyContribution <= 0) flags.push("nonPositiveContribution");
    if (values.netInvestment > 0 && values.monthlyContribution <= 0) flags.push("cannotRecover");
    if (greaterThan(values.payback, duration)) flags.push("paybackBeyondDuration");
    if (greaterThan(values.riskAdjustedPayback, duration)) flags.push("riskAdjustedBeyondDuration");
    if (greaterThan(values.breakEven, 1)) flags.push("breakEvenAboveCertainWin");
    return flags;
  }

  function calculate(input = {}) {
    const issues = {};
    const values = {};
    const result = (key, value) => storeResult(values, issues, key, value);
    validate(pitchFields, input, issues);
    validate({ method: { choices: Object.keys(returnFields) } }, input, issues);
    if (!issues.method) validate(returnFields[input.method], input, issues);

    if (!issues.seniorHours && !issues.otherHours) {
      result("teamHours", input.seniorHours + input.otherHours);
      if (values.teamHours !== undefined) result("personDays", values.teamHours / HOURS_PER_DAY);
    }
    const labourFields = ["seniorHours", "seniorRate", "otherHours", "otherRate"];
    if (labourFields.every((field) => !issues[field])) {
      result("internalCost", input.seniorHours * input.seniorRate + input.otherHours * input.otherRate);
    }
    if (!issues.externalCosts) result("externalCosts", input.externalCosts);
    if (!issues.pitchFee) result("pitchFee", input.pitchFee);
    if (values.internalCost !== undefined && !issues.externalCosts) {
      result("directCost", values.internalCost + input.externalCosts);
    }
    if (!issues.externalCosts && !issues.pitchFee) result("netExternal", input.externalCosts - input.pitchFee);
    if (values.directCost !== undefined && !issues.pitchFee) {
      result("netInvestment", values.directCost - input.pitchFee);
      if (values.netInvestment !== undefined) result("lossOutcome", -values.netInvestment);
    }
    if (!issues.winProbability) {
      result("winProbability", input.winProbability);
      result("pitchesPerWin", 1 / input.winProbability);
      if (values.netInvestment !== undefined) result("costPerWin", values.netInvestment / input.winProbability);
    }

    if (input.method === "budget" && !issues.feeRevenue && !issues.period) {
      const divisor = { monthly: 1, annual: 12, contract: input.duration }[input.period];
      if (input.period !== "contract" || !issues.duration) {
        result("monthlyRevenue", input.feeRevenue / divisor);
      }
      if (values.monthlyRevenue !== undefined && !issues.margin) {
        result("monthlyContribution", values.monthlyRevenue * input.margin);
      }
    }

    if (input.method === "hours" && !issues.billableHours && !issues.billingRate) {
      result("monthlyRevenue", input.billableHours * input.billingRate);
      if (!issues.servicingRate && !issues.servicingCosts) {
        result("monthlyContribution",
          input.billableHours * (input.billingRate - input.servicingRate) - input.servicingCosts);
      }
    }

    if (!issues.duration && !issues.method) {
      result("duration", input.duration);
      const fixed = input.method === "budget" && input.period === "contract";
      if (values.monthlyRevenue !== undefined) {
        result("totalRevenue", fixed ? input.feeRevenue : values.monthlyRevenue * input.duration);
      }
      if (values.monthlyContribution !== undefined) {
        result("lifetimeContribution", fixed ? input.feeRevenue * input.margin : values.monthlyContribution * input.duration);
      }
    }
    if (values.lifetimeContribution !== undefined && values.netInvestment !== undefined) {
      result("winOutcome", values.lifetimeContribution - values.netInvestment);
    }
    if (values.netInvestment > 0 && values.monthlyContribution > 0) {
      result("payback", values.netInvestment / values.monthlyContribution);
      if (values.costPerWin !== undefined) {
        result("riskAdjustedPayback", values.costPerWin / values.monthlyContribution);
      }
    }
    if (values.netInvestment !== undefined && values.lifetimeContribution !== undefined && !issues.winProbability) {
      result("expectedContribution", input.winProbability * values.lifetimeContribution - values.netInvestment);
    }
    if (values.netInvestment > 0 && values.lifetimeContribution > 0) {
      result("breakEven", values.netInvestment / values.lifetimeContribution);
    }

    const individualComplete = [
      "teamHours", "netInvestment", "duration", "totalRevenue", "lifetimeContribution", "winOutcome",
    ].every((key) => values[key] !== undefined);
    return {
      values, issues, individualComplete,
      flags: flagsFor(values, values.duration),
      referencePoints: referencePoints(values, input),
    };
  }

  function referencePoints(values, input) {
    const { netInvestment, winOutcome, lifetimeContribution, totalRevenue, duration, monthlyRevenue, monthlyContribution } = values;
    if (!(netInvestment > 0 && winOutcome < 0)) return {};
    if (lifetimeContribution < 0) return { negativeContribution: true };
    const points = {};
    const add = (key, value) => {
      if (Number.isFinite(value)) points[key] = value;
    };
    add("maximumInvestment", lifetimeContribution);
    add("requiredPitchFee", values.directCost - lifetimeContribution);
    if (monthlyContribution > 0) add("requiredDuration", netInvestment / monthlyContribution);
    if (input.method === "budget") {
      if (input.margin > 0) add("requiredTotalRevenue", netInvestment / input.margin);
      if (totalRevenue > 0) {
        if (greaterThan(netInvestment, totalRevenue)) points.marginImpossible = true;
        else add("requiredMargin", Math.min(1, netInvestment / totalRevenue));
      }
    } else if (input.billableHours > 0) {
      const deliveryCost = input.billableHours * input.servicingRate + input.servicingCosts;
      add("requiredTotalRevenue", deliveryCost * duration + netInvestment);
    }
    if (points.requiredTotalRevenue !== undefined) {
      add("requiredMonthlyRevenue", points.requiredTotalRevenue / duration);
    }
    return points;
  }

  function assess(input) {
    return calculate(input);
  }

  function compare(input, changes = {}) {
    const baseline = assess(input);
    const allowed = { ...pitchFields, ...returnFields[input?.method] };
    const unsupported = Object.keys(changes).filter((key) => !Object.hasOwn(allowed, key));
    if (unsupported.length) {
      return { baseline, issues: { changes: "unsupported" }, unsupported };
    }
    const revised = assess({ ...input, ...changes });
    return { baseline, revised, differences: differences(baseline, revised) };
  }

  function differences(baseline, revised) {
    const delta = {};
    for (const key of Object.keys(metrics)) {
      const difference = revised.values[key] - baseline.values[key];
      if (Number.isFinite(difference)) delta[key] = difference;
    }
    return delta;
  }

  function strategyScenario(input, scenario = {}) {
    const baseline = assess(input);
    const issues = {};
    validate(strategyFields, scenario, issues);
    if (baseline.values.netInvestment === undefined) issues.baseline = "incomplete";
    if (Object.keys(issues).length) return { baseline, issues };

    const { team, strategyHours, reductionType, reduction, additionalCosts } = scenario;
    const hoursField = `${team}Hours`;
    const teamHours = input[hoursField];
    const inheritedRate = input[`${team}Rate`];
    const hoursSaved = reductionType === "fraction" ? strategyHours * reduction : reduction;
    if (strategyHours > teamHours) issues.strategyHours = "baselineHours";
    if (reductionType === "fraction" ? reduction > 1 : reduction > strategyHours) issues.reduction = "strategyHours";
    if (Object.keys(issues).length) return { baseline, issues };

    const grossSavings = hoursSaved * inheritedRate;
    const netSavings = grossSavings - additionalCosts;
    const revisedExternalCosts = input.externalCosts + additionalCosts;
    if (!Number.isFinite(revisedExternalCosts)) return { baseline, issues: { additionalCosts: "range" } };
    const revised = calculate({ ...input, [hoursField]: teamHours - hoursSaved, externalCosts: revisedExternalCosts });
    return {
      baseline, revised, inheritedRate, hoursSaved, personDaysSaved: hoursSaved / HOURS_PER_DAY,
      grossSavings, netSavings, differences: differences(baseline, revised),
    };
  }

  function formatValue(value, unit, currency = "EUR", { delta = false } = {}) {
    if (!Number.isFinite(value)) return "—";
    const sign = delta && value > 0 ? "+" : "";
    if (unit === "money") {
      const absolute = Math.abs(value);
      const tiny = absolute > 0 && absolute < 0.005;
      const money = new Intl.NumberFormat("en", {
        style: "currency", currency, currencyDisplay: "narrowSymbol",
        minimumFractionDigits: 2, maximumFractionDigits: 2,
      });
      return tiny ? `${value < 0 ? "−" : sign}<${money.format(0.01)}` : sign + money.format(value);
    }
    const isPercent = unit === "percent" || unit === "points";
    const amount = isPercent ? value * 100 : value;
    const suffix = { percent: "%", points: " pp", months: " mo", hours: " h", days: " person-days" }[unit] ?? "";
    if (!Number.isFinite(amount)) {
      const [digits, exponent] = value.toExponential(3).split("e");
      return `${sign}${digits}e+${Number(exponent) + 2}${suffix}`;
    }
    const formatter = isPercent ? percentFormat : unit === "months" ? monthFormat : amountFormat;
    const roundingThreshold = isPercent ? 0.00005 : unit === "months" ? 0.05 : 0.0005;
    const formatted = amount !== 0 && Math.abs(amount) < roundingThreshold ? amount.toExponential(3) : formatter.format(amount);
    return sign + formatted + suffix;
  }

  function externalBalance(value, currency) {
    if (!Number.isFinite(value)) return ["External balance after pitch fee", "—"];
    if (value === 0) return ["External balance after pitch fee", "Pitch fee covers external expenditure exactly"];
    const label = value < 0 ? "External surplus after pitch fee" : "Net external expenditure";
    return [label, formatValue(Math.abs(value), "money", currency)];
  }

  function compareExternalBalance(before, after, currency) {
    const [beforeLabel, beforeAmount] = externalBalance(before, currency);
    const [afterLabel, afterAmount] = externalBalance(after, currency);
    if (beforeLabel === afterLabel && Number.isFinite(before) && Number.isFinite(after)) {
      if (before === after) return [beforeLabel, beforeAmount, afterAmount, "No change"];
      const direction = Math.abs(after) > Math.abs(before) ? "higher" : "lower";
      const amount = formatValue(Math.abs(after - before), "money", currency);
      const measure = before < 0 ? "surplus" : "expenditure";
      return [beforeLabel, beforeAmount, afterAmount, `${amount} ${direction} ${measure}`];
    }

    const endpoint = (value, amount) => value < 0 ? `${amount} surplus` : value > 0 ? `${amount} expenditure` : amount;
    const state = (value) => value < 0 ? "surplus" : value > 0 ? "expenditure" : "exact coverage";
    const change = Number.isFinite(before) && Number.isFinite(after) ? `From ${state(before)} to ${state(after)}` : "—";
    return ["External balance after pitch fee", endpoint(before, beforeAmount), endpoint(after, afterAmount), change];
  }

  return { assess, compare, strategyScenario, metrics, formatValue, externalBalance, compareExternalBalance };
});
