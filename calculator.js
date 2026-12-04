"use strict";

const { assess, compare, strategyScenario, metrics, formatValue, externalBalance, compareExternalBalance } = globalThis.PitchFinance;
const byId = (id) => document.getElementById(id);
const form = byId("assessment");
const pitchFields = [...form.querySelectorAll("[data-pitch]")];
const commonFields = [...form.querySelectorAll("[data-common]")];
const strategyFields = [...form.querySelectorAll("[data-strategy]")];
const winProbability = form.querySelector("[data-repeat]");
const returnGroups = { budget: byId("budget-inputs"), hours: byId("hours-inputs") };
const returnFields = Object.values(returnGroups).flatMap((group) => [...group.querySelectorAll("[data-return]")]);
const baselineControls = [...pitchFields, ...returnFields, ...commonFields, winProbability];
const scenarioControls = new Map();
const ratings = ["Unknown or insufficient information", "Low", "Moderate", "High"];
const mobileResults = byId("mobile-results");
const draftKey = "mirel-agency-pitch-assessment-v1";
let assessmentRevision = 0;

const investmentKeys = ["teamHours", "personDays", "internalCost", "externalCosts", "pitchFee", "directCost", "netInvestment"];
const winKeys = ["totalRevenue", "duration", "monthlyContribution", "lifetimeContribution", "payback", "winOutcome"];
const repeatedKeys = ["winProbability", "pitchesPerWin", "costPerWin", "riskAdjustedPayback"];
const scenarioKeys = ["netInvestment", "teamHours", "personDays", "netExternal", "payback", "winOutcome", "lossOutcome"];
const externalLimitation = "This assumes no extra staffing expenditure and does not model when money is paid or received.";
const marginDisplay = new Intl.NumberFormat("en", { style: "percent", maximumFractionDigits: 1 });

const validationText = {
  number: "Enter a valid number.",
  choice: "Select one of the available options.",
  baselineHours: "Strategy hours must fit within the selected team's baseline hours.",
  range: "This value would push the calculation outside the supported numeric range.",
  strategyHours: "Hours saved must fit within the stated strategy hours. A percentage saving can be up to 100%.",
};

function node(tag, content, className) {
  const element = document.createElement(tag);
  if (content !== undefined) element.textContent = content;
  if (className) element.className = className;
  return element;
}

function setText(target, text) {
  if (target.textContent !== text) target.textContent = text;
}

function option(value, text) {
  return new Option(text, value);
}

function labelFor(control) {
  return control.labels[0].firstChild.textContent.trim();
}

function createField(container, label, control) {
  const field = node("div", undefined, "field");
  const caption = node("label", label);
  caption.htmlFor = control.id;
  field.append(caption, control);
  container.append(field);
  return field;
}

function setupFields() {
  for (const control of baselineControls) {
    const scenario = control.cloneNode(true);
    scenario.id = `scenario-${control.id}`;
    scenario.removeAttribute("aria-describedby");
    const field = createField(byId("scenario-fields"), labelFor(control), scenario);
    if (control.closest(".control")) {
      const wrapped = node("div", undefined, "control");
      wrapped.append(control.previousElementSibling.cloneNode(true));
      scenario.replaceWith(wrapped);
      wrapped.append(scenario);
    }
    const hint = node("small");
    hint.id = `baseline-hint-${control.id}`;
    field.append(hint);
    scenario.setAttribute("aria-describedby", hint.id);
    scenarioControls.set(control, { control: scenario, field, hint });
  }

  for (const select of form.querySelectorAll(".rating")) {
    select.append(...ratings.map((rating) => option(rating, rating)));
  }
}

function inputValue(control) {
  if (control.tagName === "SELECT") return control.value || undefined;
  if (control.validity.badInput) return NaN;
  if (control.value === "") return undefined;
  return control.dataset.percent === undefined ? control.valueAsNumber : control.valueAsNumber / 100;
}

function syncReturnMethod(method, active) {
  for (const [name, group] of Object.entries(returnGroups)) {
    group.hidden = name !== method;
    group.disabled = group.hidden;
  }
  for (const control of baselineControls) {
    const hidden = !active.includes(control);
    const scenario = scenarioControls.get(control);
    scenario.field.hidden = hidden;
    scenario.control.disabled = hidden;
  }
}

function showError(control, code) {
  const field = control.closest(".field");
  const id = `${control.id}-error`;
  let error = byId(id);
  const description = new Set((control.getAttribute("aria-describedby") || "").split(" ").filter(Boolean));
  if (!code || code === "missing") {
    error?.remove();
    control.removeAttribute("aria-invalid");
    description.delete(id);
  } else {
    const positive = ["winProbability", "duration"].includes(control.id.replace("scenario-", ""));
    const message = validationText[code] ??
      (code === "minimum" ? (positive ? "Enter a value greater than zero." : "Enter zero or a positive number.")
        : "Enter a percentage up to 100%.");
    if (!error) {
      error = node("small", undefined, "field-error");
      error.id = id;
      field.append(error);
    }
    setText(error, message);
    control.setAttribute("aria-invalid", "true");
    description.add(id);
  }
  if (description.size) control.setAttribute("aria-describedby", [...description].join(" "));
  else control.removeAttribute("aria-describedby");
}

function metricText(key, value, currency, delta = false) {
  const unit = delta && key === "winProbability" ? "points" : metrics[key][1];
  return formatValue(value, unit, currency, { delta });
}

function listOfPairs(pairs) {
  return pairs.map(([label, text]) => {
    const row = node("div");
    row.append(node("dt", label), node("dd", text));
    return row;
  });
}

function renderChart(result) {
  const chart = byId("payback-chart");
  const bars = [
    ["Account duration", result.values.duration],
    ["Time to recover pitch investment", result.values.payback],
  ];
  const scale = Math.max(0, ...bars.map(([, value]) => value ?? 0));
  if (!scale || bars.some(([, value]) => value === undefined)) {
    chart.replaceChildren(node("p", "A comparison appears when a payback period can be calculated.", "field-help"));
    return;
  }
  chart.replaceChildren(...bars.map(([label, value]) => {
    const row = node("div", undefined, "timeline-row");
    const caption = node("div", undefined, "timeline-label");
    caption.append(node("span", label), node("strong", formatValue(value, "months")));
    row.append(caption);
    if (value !== undefined) {
      const track = node("div", undefined, "timeline-track");
      track.setAttribute("aria-hidden", "true");
      const fill = node("span");
      fill.style.width = `${value / scale * 100}%`;
      track.append(fill);
      row.append(track);
    }
    return row;
  }));
}

function describeInput(control, value, currency) {
  if (control.tagName === "SELECT") return control.selectedOptions[0].textContent;
  let unit;
  if (control.dataset.percent !== undefined) unit = "percent";
  else if (control.closest(".control")) unit = "money";
  else if (control.id.endsWith("duration")) unit = "months";
  else unit = "hours";
  return formatValue(value, unit, currency);
}

function pairsFor(keys, result, currency) {
  return keys.map((key) => [metrics[key][0], metricText(key, result.values[key], currency)]);
}

function showPairs(id, pairs) {
  byId(id).replaceChildren(...listOfPairs(pairs));
}

function strategyInputs() {
  return {
    priorities: [...form.querySelectorAll("[name=priority]:checked")].map((control) => control.value),
    reasoning: byId("topPriority").value,
    creative: byId("creative").value,
    reputation: byId("reputation").value,
  };
}

function ratingWithReason(rating, id) {
  const reason = byId(id).value.trim();
  return reason ? `${rating}\n${reason}` : rating;
}

function paybackText(result, currency) {
  const { values, flags } = result;
  if (values.netInvestment <= 0) {
    return "The pitch fee covers the direct pitch costs. Assess the account’s contribution separately.";
  }
  if (flags.includes("cannotRecover")) return "At the estimated monthly contribution, the account cannot recover a positive pitch investment.";
  if (flags.includes("paybackBeyondDuration")) {
    return "Winning would leave part of the pitch investment unrecovered when the expected relationship ends.";
  }
  if (values.payback !== undefined && values.duration !== undefined) {
    const months = formatValue(values.payback, "months", currency).replace(" mo", " months");
    return `At the estimated contribution, the account would recover the pitch investment in about ${months}.`;
  }
  return "Enter the pitch costs and account assumptions to assess recovery.";
}

function lossText(outcome) {
  if (outcome > 0) return "The pitch fee exceeds the full cost of taking part, leaving an economic surplus even if you lose.";
  if (outcome === 0) return "Taking part breaks even if you lose. Any team hours still represent committed capacity.";
  return "";
}

function repeatedText(result) {
  if (result.issues.winProbability === "missing") return "Add an estimated win probability to calculate repeated-pitch economics.";
  if (result.issues.winProbability) return "Review the estimated win probability for this optional calculation.";
  if (result.values.pitchesPerWin === undefined ||
      (result.values.netInvestment !== undefined && result.values.costPerWin === undefined)) {
    return "The supplied win probability gives a result outside the supported numeric range.";
  }
  if (result.flags.includes("riskAdjustedBeyondDuration")) {
    return result.values.winOutcome > 0
      ? "Winning this account would recover its direct pitch investment. Repeatedly pursuing comparable pitches at these odds may still be unsustainable because the winning account would take longer than expected to recover the combined cost."
      : "The winning account would take longer than expected to recover the combined cost of comparable pitches.";
  }
  if (result.flags.includes("cannotRecover")) return "The estimated account contribution cannot recover the combined pitch investment.";
  if (result.flags.includes("noOutstandingInvestment")) return "The pitch fee covers direct costs in this model, so there is no combined net investment to recover.";
  return "";
}

function referencesFor(result, model, currency) {
  const points = result.referencePoints;
  const lines = [];
  if (points.negativeContribution) {
    return [["Underlying servicing economics", "Improve the fees or delivery costs first. The work itself is expected to consume contribution."]];
  }
  if (points.requiredDuration !== undefined) {
    const assumption = model.period === "contract"
      ? "also requires paid work beyond the fixed contract at the same monthly contribution"
      : "at the same ongoing monthly contribution";
    lines.push(["Required account duration", `${formatValue(points.requiredDuration, "months")} (${assumption})`]);
  }
  if (points.requiredTotalRevenue !== undefined) {
    const condition = model.method === "budget" ? "same margin and duration" : "same billable hours, servicing costs and duration";
    lines.push(["Required total agency fee revenue", `${formatValue(points.requiredTotalRevenue, "money", currency)} (${condition})`]);
    lines.push(["Equivalent monthly agency fee revenue", formatValue(points.requiredMonthlyRevenue, "money", currency)]);
  }
  if (points.marginImpossible) {
    lines.push(["Contribution margin", "A margin above 100% would be required at the same fees. Margin alone cannot close the gap."]);
  } else if (points.requiredMargin !== undefined) {
    lines.push(["Required contribution margin", `${marginDisplay.format(points.requiredMargin)} at the same total fees`]);
  }
  if (points.maximumInvestment !== undefined) {
    lines.push(["Maximum net pitch investment recoverable", formatValue(points.maximumInvestment, "money", currency)]);
    lines.push(["Required total pitch fee", `${formatValue(points.requiredPitchFee, "money", currency)} at the same pitch costs`]);
  }
  return lines;
}

function renderBaseline(baseline, model, active, currency) {
  const strategy = strategyInputs();
  const recommendation = globalThis.recommendPitch(baseline, strategy);
  const recommendationLines = [recommendation.reason, recommendation.strategic, recommendation.next].filter(Boolean);
  const preview = byId("preview-recommendation");
  const content = [node("h3", recommendation.title), ...recommendationLines.map((line) => node("p", line))];
  if (preview.textContent !== content.map((item) => item.textContent).join("")) preview.replaceChildren(...content);
  const winOutcome = metricText("winOutcome", baseline.values.winOutcome, currency);
  const lossOutcome = metricText("lossOutcome", baseline.values.lossOutcome, currency);
  showPairs("preview-values", [["If you win", winOutcome], ["If you lose", lossOutcome]]);
  setText(byId("mobile-win"), winOutcome);
  setText(byId("mobile-lose"), lossOutcome);
  const issues = active.filter((control) => control !== winProbability && baseline.issues[control.id]);
  const missing = issues.filter((control) => baseline.issues[control.id] === "missing").map(labelFor);
  const invalid = issues.filter((control) => baseline.issues[control.id] !== "missing").map(labelFor);
  const progress = [];
  if (missing.length) progress.push(`Still needed: ${missing.join(", ")}.`);
  if (invalid.length) progress.push(`Review: ${invalid.join(", ")}.`);
  if (!baseline.individualComplete && !issues.length) progress.push("A result exceeds the supported numeric range. Review the inputs.");
  setText(byId("missing-note"), progress.join(" "));

  const investment = pairsFor(investmentKeys, baseline, currency);
  const win = pairsFor(winKeys, baseline, currency);
  const external = externalBalance(baseline.values.netExternal, currency);
  const loss = [...pairsFor(["lossOutcome", "teamHours", "personDays"], baseline, currency), external,
    ["Account revenue", formatValue(0, "money", currency)]];
  const repeated = pairsFor(repeatedKeys, baseline, currency);
  const strategic = [...recommendation.priorityDetails,
    ["Creative potential", ratingWithReason(strategy.creative, "creativeNote")],
    ["Reputational value", ratingWithReason(strategy.reputation, "reputationNote")]];
  const reference = referencesFor(baseline, model, currency);
  const assumptions = active.filter((control) => control !== winProbability).map((control) => {
    const issue = baseline.issues[control.id];
    const value = issue === "missing" ? "Unknown" : issue ? "Invalid input"
      : describeInput(control, model[control.id], currency);
    return [labelFor(control), value];
  });
  const lossNote = lossText(baseline.values.lossOutcome);
  const recovery = paybackText(baseline, currency);
  const repeatedNote = repeatedText(baseline);

  showPairs("investment-results", investment);
  showPairs("win-results", win);
  showPairs("loss-results", loss);
  setText(byId("strategy-summary-title"), recommendation.strategyHeading);
  showPairs("strategic-summary", strategic);
  showPairs("reference-results", reference);
  showPairs("repeated-results", repeated);
  showPairs("assumptions-list", assumptions);
  byId("financial-reference").hidden = reference.length === 0;
  byId("reference-intro").hidden = Boolean(baseline.referencePoints.negativeContribution);
  setText(byId("external-note"), externalLimitation);
  setText(byId("loss-note"), lossNote);
  setText(byId("payback-note"), recovery);
  setText(byId("repeated-note"), repeatedNote);
  renderChart(baseline);

  return { recommendation, progress, investment, win, loss, repeated, strategic, reference, assumptions,
    external, lossNote, recovery, repeatedNote, hasOdds: baseline.values.winProbability !== undefined };
}

function comparisonRows(result, keys, currency) {
  const { baseline, revised, differences } = result;
  return keys.map((key) => {
    if (key === "netExternal") return compareExternalBalance(baseline.values[key], revised.values[key], currency);
    return [metrics[key][0],
      metricText(key, baseline.values[key], currency),
      metricText(key, revised.values[key], currency),
      metricText(key, differences[key], currency, true)];
  });
}

function renderComparison(rows, caption) {
  const table = node("table", undefined, "comparison");
  table.append(node("caption", caption, "sr-only"));
  const head = table.createTHead().insertRow();
  for (const label of ["Measure", "Baseline", "Scenario", "Change"]) {
    const cell = node("th", label);
    cell.scope = "col";
    head.append(cell);
  }
  const body = table.createTBody();
  for (const [label, before, after, change] of rows) {
    const row = body.insertRow();
    const cell = node("th", label);
    cell.scope = "row";
    row.append(cell);
    for (const value of [before, after, change]) row.insertCell().textContent = value;
  }
  return table;
}

function scenarioImplication(result) {
  const { differences, revised } = result;
  if (revised.values.lifetimeContribution < 0) return "The revised account would still consume contribution through delivery.";
  if (revised.values.winOutcome < 0 && result.baseline.values.winOutcome < 0 && differences.winOutcome > 0) {
    return "The change improves the case, but winning would still leave part of the pitch investment unrecovered.";
  }
  if (revised.values.winOutcome < 0) return "Winning would leave part of the pitch investment unrecovered under this scenario.";
  if (revised.values.winOutcome === 0) return "Winning would bring the revised pitch to economic break-even.";
  if (revised.values.winOutcome > 0 && result.baseline.values.winOutcome < 0) return "The change closes the previous shortfall if you win.";
  if (revised.values.winOutcome > 0) return "Winning would leave a positive economic outcome under these assumptions.";
  return "Complete the account and pitch assumptions to compare both outcomes.";
}

function renderScenario(kind, result, note, changes, currency) {
  setText(byId(`${kind}-status`), note);
  const target = byId(`${kind}-results`);
  if (!result?.revised) {
    target.replaceChildren();
    return undefined;
  }

  const efficiency = kind === "efficiency";
  const savings = efficiency ? [
    ["Team hours freed up", formatValue(result.hoursSaved, "hours")],
    ["Equivalent person-days freed up", formatValue(result.personDaysSaved, "days")],
    ["Net economic savings", formatValue(result.netSavings, "money", currency)],
  ] : [];
  const output = document.createDocumentFragment();
  if (efficiency) {
    const list = node("dl", undefined, "metric-list scenario-savings");
    list.append(...listOfPairs(savings));
    output.append(list, node("p",
      `Gross economic savings: ${formatValue(result.grossSavings, "money", currency)}. Freed capacity has economic value. Any effect on payroll or revenue depends on how the agency uses that capacity. Added costs increase external expenditure.`,
      "field-help"));
  }
  const rows = comparisonRows(result, scenarioKeys, currency);
  const implication = scenarioImplication(result);
  output.append(renderComparison(rows, "Individual pitch comparison"), node("p", implication, "scenario-implication"));
  let repeated = [];
  if (result.revised.values.winProbability !== undefined || result.baseline.values.winProbability !== undefined) {
    repeated = comparisonRows(result, repeatedKeys, currency);
    const details = node("details", undefined, "inline-details");
    details.open = target.querySelector("details")?.open ?? false;
    details.append(node("summary", "Repeated-pitch comparison"), renderComparison(repeated, "Repeated-pitch comparison"));
    const caution = repeatedText(result.revised);
    if (caution) details.append(node("p", caution, "field-help"));
    target.replaceChildren(output, details);
  } else {
    target.replaceChildren(output);
  }
  return { changes, savings, rows, implication, repeated, complete: result.revised.individualComplete };
}

function baselineHint(entry, control, model, baseline, currency) {
  const available = !baseline.issues[control.id];
  const value = available ? describeInput(control, model[control.id], currency) : "Unknown";
  setText(entry.hint, `Baseline: ${value}`);
  if (entry.control.tagName === "SELECT") setText(entry.control.options[0], available ? `Baseline · ${value}` : "Use baseline");
}

function updateScenarios(model, active, baseline, currency) {
  const changes = {};
  const labels = [];
  for (const baseControl of active) {
    const entry = scenarioControls.get(baseControl);
    baselineHint(entry, baseControl, model, baseline, currency);
    const value = inputValue(entry.control);
    if (value !== undefined) {
      changes[baseControl.id] = value;
      labels.push([labelFor(entry.control), describeInput(entry.control, value, currency)]);
    }
  }
  const general = Object.keys(changes).length ? compare(model, changes) : undefined;
  for (const baseControl of active) {
    const error = general?.revised.issues[baseControl.id];
    showError(scenarioControls.get(baseControl).control, Object.hasOwn(changes, baseControl.id) ? error : undefined);
  }
  const generalNote = !general ? "Enter a change to compare it with the baseline."
    : general.revised.individualComplete && !Object.keys(changes).some((key) => general.revised.issues[key])
      ? "Only the values you entered here have changed."
      : "Some figures are unavailable. Review missing or invalid scenario and baseline inputs.";

  const percentage = byId("reductionType").value === "fraction";
  const reduction = byId("reduction");
  reduction.toggleAttribute("data-percent", percentage);
  if (percentage) reduction.max = "100";
  else reduction.removeAttribute("max");
  setText(byId("reduction-label"), percentage ? "Assumed percentage saved (%)" : "Assumed hours saved");
  const strategy = Object.fromEntries(strategyFields.map((control) => [control.id, inputValue(control)]));
  const rateKey = `${strategy.team}Rate`;
  const rateKnown = strategy.team && !baseline.issues[rateKey];
  setText(byId("inherited-rate"), !strategy.team ? "Select a team to see its baseline rate."
    : rateKnown ? `${formatValue(model[rateKey], "money", currency)} per hour` : "Enter a valid hourly cost for this team in your baseline.");

  const efficiency = strategyScenario(model, strategy);
  for (const control of strategyFields) showError(control, efficiency.issues?.[control.id]);
  const efficiencyNote = efficiency.revised ? "Only the selected team’s preparation hours and the added external costs have changed."
    : efficiency.issues.baseline ? "Complete the baseline pitch costs to calculate the economic savings."
      : "Enter strategy hours, your assumed reduction and any added costs.";
  const strategyLabels = efficiency.revised
    ? [...strategyFields.map((control) => [labelFor(control), describeInput(control, strategy[control.id], currency)]),
      ["Inherited hourly cost", formatValue(efficiency.inheritedRate, "money", currency)]]
    : [];

  return [
    renderScenario("general", general, generalNote, labels, currency),
    renderScenario("efficiency", efficiency, efficiencyNote, strategyLabels, currency),
  ];
}

function update() {
  const method = form.querySelector("[name=method]:checked").value;
  const active = [...pitchFields, ...returnGroups[method].querySelectorAll("[data-return]"), ...commonFields, winProbability];
  syncReturnMethod(method, active);
  const model = Object.fromEntries(active.map((control) => [control.id, inputValue(control)]));
  model.method = method;
  const currency = byId("currency").value;
  const symbol = new Intl.NumberFormat("en", { style: "currency", currency }).formatToParts(0)
    .find((part) => part.type === "currency").value;
  for (const unit of form.querySelectorAll(".currency-unit")) setText(unit, symbol);

  const baseline = assess(model);
  for (const control of active) showError(control, baseline.issues[control.id]);
  const summary = renderBaseline(baseline, model, active, currency);
  const scenarios = updateScenarios(model, active, baseline, currency);
  return { summary, scenarios, currency, method };
}

function copyText(assessment) {
  const { summary, scenarios, currency, method } = assessment;
  const { recommendation } = summary;
  const linesFor = (pairs) => pairs.map(([label, value]) => `- ${label}: ${value.replaceAll("\n", "\n  ")}`);
  const comparison = (rows) => rows.map(([label, before, after, delta]) => `- ${label}: ${before} → ${after} (${delta})`);
  const lines = [
    "Should we pitch?", recommendation.title, recommendation.reason, recommendation.strategic, "",
    "What we are investing", ...linesFor(summary.investment),
    ...linesFor([summary.external]),
    "Person-days use an eight-hour day and represent combined team capacity.", "",
    "If we win", ...linesFor(summary.win), summary.recovery, "",
    "If we lose", ...linesFor(summary.loss), summary.lossNote, externalLimitation, "",
    recommendation.strategyHeading, ...linesFor(summary.strategic), "",
    "Before committing", recommendation.next, ...summary.progress,
  ];
  if (summary.reference.length) {
    lines.push("Each reference point is an independent change.", ...linesFor(summary.reference));
  }

  const finishedScenarios = scenarios.some((scenario) => scenario?.complete);
  const titles = ["Changed pitch or account assumptions", "Strategic preparation efficiency"];
  if (finishedScenarios) {
    lines.push("", "Scenario comparison");
    scenarios.forEach((scenario, index) => {
      if (!scenario?.complete) return;
      lines.push(titles[index], ...linesFor(scenario.changes), ...linesFor(scenario.savings),
        ...comparison(scenario.rows), scenario.implication);
      if (index === 1) lines.push("Assumes unchanged pitch quality, scope and win probability. Freed capacity does not automatically reduce payroll or generate revenue.");
    });
  }

  if (summary.hasOdds || scenarios.some((scenario) => scenario?.complete && scenario.repeated.length)) {
    lines.push("", "Repeated-pitch economics",
      "These estimates assume comparable pitches and include the investment in unsuccessful pitches.");
    if (summary.hasOdds) lines.push(...linesFor(summary.repeated), summary.repeatedNote);
    scenarios.forEach((scenario, index) => {
      if (!scenario?.complete || !scenario.repeated.length) return;
      const changed = scenario.repeated.filter(([, before, after]) => before !== after);
      if (changed.length) {
        const changes = changed.map(([label, before, after]) => `${label}: ${before} → ${after}`);
        lines.push(`${titles[index]} · ${changes.join(" · ")}`);
      }
    });
  }

  lines.push("", "Assumptions and limitations",
    `Assumptions supplied in ${currency}. Revenue estimated using ${method === "budget" ? "an expected fee budget" : "billable hours and rates"}.`,
    "Pitch costs and the pitch fee apply on a win or a loss. Figures exclude cash timing, financing costs, discounting, taxes and opportunity costs. Account contribution depends on the costs included and may differ from accounting profit.",
    "", byId("responsibility-title").textContent, ...[...byId("disclaimer").children].map((p) => p.textContent),
    "", "Assessment generated using the Mirel Agency Pitch Decision Tool.", "https://usemirel.com");
  return lines.join("\n").replace(/\n{3,}/g, "\n\n");
}

async function copyAssessment() {
  const text = copyText(update());
  const revision = assessmentRevision;
  const status = byId("copy-status");
  const fallback = byId("copy-fallback");
  const copy = byId("copy-text");
  status.hidden = false;
  try {
    await navigator.clipboard.writeText(text);
    if (revision !== assessmentRevision) return;
    fallback.hidden = true;
    setText(status, "Decision paper copied.");
  } catch {
    if (revision !== assessmentRevision) return;
    copy.value = text;
    fallback.hidden = false;
    copy.focus();
    copy.select();
    setText(status, "Decision paper selected. Use your device’s Copy command.");
  }
}

function restoreDraft(controls, priorities) {
  try {
    const draft = JSON.parse(sessionStorage.getItem(draftKey));
    if (!draft?.fields || !Array.isArray(draft.priorities)) return;
    for (const control of controls) {
      const value = draft.fields[control.id];
      if (control.type === "radio") control.checked = value === true;
      else if (typeof value === "string" &&
        (control.tagName !== "SELECT" || [...control.options].some((option) => option.value === value))) {
        control.value = value;
      }
    }
    if (!form.querySelector("[name=method]:checked")) form.querySelector("[name=method]").checked = true;
    for (const control of priorities) control.checked = draft.priorities.includes(control.value);
  } catch {
    // Session storage can be disabled or unavailable for local files.
  }
}

function setupMobileResults() {
  // The website sizes its same-origin frame to the full calculator height.
  const frame = window.frameElement;
  const host = frame ? window.parent : window;
  const viewport = host.visualViewport;
  const header = frame && host.document.querySelector(".site-header");
  const narrow = matchMedia("(max-width: 820px)");
  let pending = false;

  function position() {
    pending = false;
    mobileResults.hidden = !narrow.matches;
    if (!narrow.matches) return;
    const viewportTop = viewport?.offsetTop ?? 0;
    const viewportBottom = viewportTop + (viewport?.height ?? host.innerHeight);
    if (!frame) {
      mobileResults.style.bottom = `${Math.max(0, document.documentElement.clientHeight - viewportBottom)}px`;
      return;
    }
    const bounds = frame.getBoundingClientRect();
    const top = Math.max(bounds.top, viewportTop, header?.getBoundingClientRect().bottom ?? 0);
    const bottom = Math.min(bounds.bottom, viewportBottom);
    const height = mobileResults.offsetHeight;
    mobileResults.hidden = bottom - top < height;
    mobileResults.style.top = `${bottom - bounds.top + window.scrollY - height}px`;
  }

  function schedulePosition() {
    if (pending) return;
    pending = true;
    host.requestAnimationFrame(position);
  }

  host.addEventListener("scroll", schedulePosition, { passive: true });
  host.addEventListener("resize", schedulePosition);
  viewport?.addEventListener("resize", schedulePosition);
  viewport?.addEventListener("scroll", schedulePosition);
  narrow.addEventListener("change", schedulePosition);
  if (frame) {
    mobileResults.classList.add("mobile-results-embedded");
    window.addEventListener("scroll", schedulePosition, { passive: true });
    const resize = new ResizeObserver(schedulePosition);
    resize.observe(frame);
  }
  mobileResults.addEventListener("click", (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const summary = byId("summary");
    summary.focus({ preventScroll: true });
    summary.scrollIntoView();
    if (header) {
      const covered = header.getBoundingClientRect().bottom -
        frame.getBoundingClientRect().top - summary.getBoundingClientRect().top;
      if (covered > 0) host.scrollBy(0, -covered - 16);
    }
  });
  position();
}

function zeroIfBlank(control) {
  if (inputValue(control) === undefined) control.value = "0";
}

setupFields();
const draftControls = [...form.querySelectorAll("input[id], select[id], textarea[id]:not([readonly])")];
const priorities = [...form.querySelectorAll("[name=priority]")];
restoreDraft(draftControls, priorities);
update();
setupMobileResults();

function clearCopy() {
  assessmentRevision++;
  byId("copy-status").hidden = true;
  byId("copy-fallback").hidden = true;
  byId("copy-text").value = "";
}

function assessmentChanged() {
  clearCopy();
  setText(byId("clear-status"), "");
  update();
  try {
    const fields = Object.fromEntries(draftControls.map((control) => [
      control.id, control.type === "radio" ? control.checked : control.value,
    ]));
    sessionStorage.setItem(draftKey, JSON.stringify({
      fields, priorities: priorities.filter((control) => control.checked).map((control) => control.value),
    }));
  } catch {
    // The calculator still works without reload recovery.
  }
}

form.addEventListener("input", (event) => {
  if (event.target === byId("copy-text")) return;
  if (event.target === byId("reductionType")) byId("reduction").value = "";
  assessmentChanged();
});
form.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (button?.dataset.zero) {
    zeroIfBlank(byId(button.dataset.zero));
  } else if (button?.id === "zero-other-team") {
    const hours = byId("otherHours");
    zeroIfBlank(hours);
    if (hours.valueAsNumber === 0) zeroIfBlank(byId("otherRate"));
  } else {
    return;
  }
  assessmentChanged();
});
byId("clear-assessment").addEventListener("click", () => {
  form.reset();
  for (const details of form.querySelectorAll("details[open]")) details.open = false;
  clearCopy();
  try {
    sessionStorage.removeItem(draftKey);
  } catch {
    // Clearing the form also works without session storage.
  }
  update();
  setText(byId("clear-status"), "Assessment cleared.");
});
form.addEventListener("submit", (event) => event.preventDefault());
byId("copy-summary").addEventListener("click", copyAssessment);
