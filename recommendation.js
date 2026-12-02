/* Deterministic browser guidance. Financial formulas live in the shared engine. */
(function (createRecommendation) {
  "use strict";
  if (typeof module === "object" && module.exports) {
    module.exports = createRecommendation;
  } else {
    globalThis.recommendPitch = createRecommendation;
  }
})(function recommendPitch(individual, strategy) {
  const { values, individualComplete } = individual;
  const { priorities, creative, reputation } = strategy;
  const creativeFit = creative === "High" && priorities.includes("Creative fame and recognition");
  const reputationFit = reputation === "High" && priorities.some((priority) => [
    "Stronger sector credentials", "Improved agency positioning", "Recruitment appeal",
    "Future new business opportunities",
  ].includes(priority));
  const unknown = [creative, reputation].includes("Unknown or insufficient information");
  const primary = priorities.length === 1 ? priorities[0] : "";
  const priorityDetails = primary ? [["Primary priority", primary]]
    : priorities.length ? [["Selected priorities", priorities.join(", ")]]
      : [["Agency priorities", "No priority specified"]];
  const reasoning = strategy.reasoning?.trim();
  if (reasoning) priorityDetails.push(["Your reasoning", reasoning]);
  const alignment = primary ? `your primary priority of ${primary.toLowerCase()}` : "your selected priorities";
  const fit = creativeFit && reputationFit ? "Both high ratings align with your selected priorities."
    : creativeFit ? `The high creative potential aligns with ${alignment}.`
      : reputationFit ? `The high reputational value aligns with ${alignment}.` : "";
  const capacity = values.internalCost > 0 && values.internalCost > values.netExternal
    ? "Most of the economic investment is team time. Check available capacity and what the pitch would displace."
    : "Check the team capacity and external spending you can commit.";
  const result = (kind, title, reason, next, strategic = fit) => {
    const strategyHeading = kind === "strategic" ? "Why we might pitch anyway"
      : individualComplete && values.winOutcome > 0 && values.lifetimeContribution >= 0 ? "Strategic reasons to pitch"
        : "Agency priorities and strategic potential";
    const primaryNote = primary && (!fit || strategic !== fit) ? `Your primary priority is ${primary.toLowerCase()}.` : "";
    return { kind, title, reason, strategic: [strategic, primaryNote].filter(Boolean).join(" "), priorityDetails, strategyHeading, next };
  };

  if (!individualComplete) {
    return result("incomplete", "Complete the financial picture",
      "The known figures are shown below. The available inputs leave the outcome of winning uncertain.",
      "Fill in the missing pitch or account figures before committing.");
  }

  if (values.lifetimeContribution < 0) {
    return result("servicing", "Review the cost of servicing the account",
      "Under your assumptions, the work would cost more to deliver than it contributes, even before you consider the pitch.",
      "Revisit the fee and delivery costs. A pitch fee surplus can improve participation economics while the account itself still generates negative contribution.");
  }

  if (values.winOutcome < 0) {
    const reason = "Under your current assumptions, even a win would leave part of the pitch investment unrecovered.";
    if (fit) {
      return result("strategic", "Only pitch for strategic reasons", reason,
        `Treat participation as a strategic investment and agree how much the agency is willing to commit. ${capacity}`);
    }
    if (unknown) {
      return result("unknown", "Clarify the strategic case before pitching", reason,
        "Check whether the unknown creative or reputational potential could support a priority. Otherwise, consider renegotiating the pitch or declining.",
        "The strategic case is still incomplete.");
    }
    return result("reconsider", "Reconsider participating", reason,
      "Consider declining or renegotiating with the client before committing resources.",
      "The current ratings and priorities show no high creative or reputational reason to offset the shortfall.");
  }

  // Test how much contribution the case could lose before it falls below break-even.
  const oneMonthContribution = values.monthlyContribution;
  if (values.winOutcome === 0 || (values.netInvestment > 0 && values.winOutcome <= oneMonthContribution)) {
    const reason = values.winOutcome === 0
      ? "The estimated economic outcome if you win is break-even under your current assumptions."
      : "Under your assumptions, losing one month’s equivalent of contribution would consume the financial headroom.";
    return result("marginal", "The financial case leaves little room for error", reason,
      "Test lower fees, higher servicing costs or a smaller pitch commitment before deciding.");
  }

  const reason = values.netInvestment > 0
    ? "Under your current assumptions, the account would recover its pitch investment within the expected relationship."
    : values.lifetimeContribution > 0
      ? "Under your current assumptions, the pitch fee covers the pitch costs and the account would contribute positively."
      : "Under your current assumptions, the pitch fee leaves a surplus and the account is expected to contribute zero.";
  const title = values.lifetimeContribution > 0 ? "Winning looks financially worthwhile" : "The pitch fee creates the financial upside";
  return result("worthwhile", title, reason, `${capacity} Check that the assumptions are reliable before committing.`);
});
