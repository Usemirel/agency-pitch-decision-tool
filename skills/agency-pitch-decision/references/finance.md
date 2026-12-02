# Pitch finance reference

## Inputs

Use one currency throughout. The model performs no conversions. All hours, rates, fee revenue, pitch fees and costs must be finite and non-negative. Enter a known zero explicitly. Duration in months must be positive and may be fractional. A contribution margin of up to 100% is supported, including negative values. Estimated win probability is optional, above 0% and up to 100% when used. Calculations use decimal fractions (25% = 0.25).

Collect team hours, internal hourly costs, external pitch spending and the pitch fee. Use a team split when supplied. If the user supplies total hours and a blended internal rate, put those figures in one engine bucket (`seniorHours` and `seniorRate`) and use zeros for the unused bucket (`otherHours` and `otherRate`). This is input mapping. Present the group as the pooled team and use its blended rate for any scenario explicitly based on that rate. Team headcount does not multiply hours already given as a team total. Use internal cost rather than client billing rates for pitch effort. The model assumes the same pitch costs and fee whether the agency wins or loses.

For **Method A**, collect expected agency fee revenue, its period (monthly, annual or total expected contract), expected contribution margin and duration in months. Exclude pass-through media, production and other third-party spending from revenue.

For **Method B**, collect expected monthly billable hours, blended hourly billing rate, blended internal hourly servicing cost, additional monthly servicing costs (explicit zero when none) and duration. Include relevant non-billable time in the blended servicing rate or as a separate cost. Count each cost only once.

## Economics of this pitch

| Measure | Calculation |
| --- | --- |
| Team hours and person-days | Senior plus other team hours. Divide by 8 for person-days of combined capacity. |
| Internal team costs | Senior hours × senior internal hourly cost + other hours × other internal hourly cost |
| Total pitch cost | Internal team costs + external pitch expenditure |
| Net pitch investment | Total pitch cost − pitch fee |
| Net external expenditure | External expenditure − pitch fee |
| Monthly agency fee revenue, Method A | Fee revenue ÷ 1 (monthly), 12 (annual) or expected duration (total contract) |
| Monthly contribution, Method A | Monthly agency fee revenue × contribution margin |
| Monthly agency fee revenue, Method B | Monthly billable hours × blended hourly billing rate |
| Monthly contribution, Method B | Monthly billable hours × (blended hourly billing rate − blended internal hourly servicing cost) − additional monthly servicing costs |
| Total expected agency fee revenue and estimated contribution | Multiply the monthly estimate by duration. For a fixed total contract use the stated fees and multiply by the margin for total contribution. |
| Time to recover pitch investment | Net pitch investment ÷ monthly contribution |
| Estimated economic outcome if won | Total estimated account contribution − net pitch investment |
| Estimated economic outcome if lost | −Net pitch investment. Account revenue is zero. |

Account contribution is agency fee revenue after the costs included in the margin or in the hours-based model. Accounting profit may incorporate other expenses and different treatment of overhead. The model excludes cash timing, financing costs, discounting, taxes and opportunity costs.

Team capacity has economic value even when salaries are committed. A negative net external balance means the fee exceeds external spending. It assumes no additional staffing expenses and says nothing about when money arrives. A fee exceeding all pitch costs gives a positive outcome if lost. Show recovery periods only for positive net investment and positive monthly contribution. Where payback exceeds the account duration, flag that the relationship would end before recovery. When a pitch fee covers costs, assess the account's own contribution separately. A loss-making account merits scrutiny even if the pitch fee creates a positive combined outcome.

### Presenting the external balance

Use the signed value only for the calculations. Present a negative value as **External surplus after pitch fee** with the absolute amount. Present a positive value as **Net external expenditure** with the amount. For zero, say **The pitch fee covers external expenditure exactly**. Leave an unknown balance unavailable.

For scenarios, give the baseline, the revised amount and the direction in words. For example, “External surplus after pitch fee: €5,000 → €4,500 (€500 lower surplus).” When the balance changes from surplus to expenditure or vice versa, label both amounts, including any exact coverage. For example, “€5,000 surplus → €500 expenditure (from surplus to expenditure).” The bundled `finance.js` exports `externalBalance(value, currency)` and `compareExternalBalance(before, after, currency)` for the same English labels used by the browser. The arguments are the signed `values.netExternal` amounts and an ISO currency code.

## Economics of comparable pitches

Keep this optional and separate. With a valid win probability, calculate average pitches per account won as `1 ÷ probability`, combined investment per account won as `net investment ÷ probability`, and time to recover that combined cost as `combined investment ÷ monthly contribution` when both are positive. Comparable pitches assume similar account economics, costs, and win probabilities. The average includes unsuccessful pitches and gives no guarantee of attempts required. Flag if the combined cost takes longer than the expected account duration to recover, even if winning the individual pitch is economically worthwhile.

The engine also retains expected contribution across comparable opportunities as `(probability × total estimated account contribution) − net pitch investment` and financial break-even win probability as `net pitch investment ÷ total estimated account contribution` if both are positive. Use these only when the user asks for that analysis. They do not measure cash received or actual contribution on one pitch.

## Independent financial reference points

When a positive pitch investment would not be covered on a win, use applicable targets and state what stays constant.

| Target | Assumption and formula |
| --- | --- |
| Required account duration | Net investment ÷ monthly contribution when positive. A fixed-total contract needs additional paid work at the same monthly contribution. Extending fulfilment alone keeps total fees unchanged. |
| Required total fee revenue, Method A | Net investment ÷ positive contribution margin at the same margin and duration. Divide by duration for the monthly equivalent. |
| Required margin, Method A | Net investment ÷ positive total fee revenue at the same fees and duration. If above 100%, explain why margin alone cannot reach the target. |
| Required total fee revenue, Method B | Total delivery costs plus net investment, holding billable hours, delivery costs and duration constant. It becomes a rate discussion when billable hours are positive. |
| Maximum recoverable net pitch investment | Estimated total account contribution when non-negative. |
| Required total pitch fee | Total pitch cost − total account contribution, holding pitch costs and account contribution constant. |
| Reduction in pitch hours | Divide the shortfall (net pitch investment − total account contribution), plus any additional costs in the scenario, by the positive internal hourly cost of the hours being cut. Hold other inputs fixed. Round up if planning in whole hours. Omit the target when the available hours at that rate are insufficient to close the gap. |

Each target independently reaches or, when rounded up, just exceeds break-even. A positive contribution after pitch costs requires an improvement beyond exact break-even. Report the hours target as a mathematical requirement and state that operational feasibility depends on the work that can be removed while preserving pitch quality and scope. Skip undefined targets. With negative account contribution, first address fee or delivery economics instead of presenting a pitch fee as a cure for unprofitable servicing.

## Scenarios

Keep the baseline and compare only explicitly changed assumptions. Show revised team capacity, net pitch investment, net external expenditure, direct recovery and the signed win and loss outcomes. For savings in strategic preparation, select the baseline team and use strategy hours included in that team's effort. The hourly cost is inherited from that team. Limit the assumed reduction to available strategy hours, use eight hours per person-day, and deduct any added external costs from the hours saved × inherited rate. New software or external costs increase external expenditure. Freed capacity has economic value. Any effect on payroll or revenue depends on the agency’s circumstances. Hold pitch quality, scope, fee, odds and account economics constant.

## Run the bundled engine

Use Node.js 18 or newer. From the skill directory, send a JSON object to the script on standard input. Example fictional baseline without a win probability:

```sh
node scripts/assess.cjs <<'JSON'
{
  "baseline": {
    "seniorHours": 100, "seniorRate": 110, "otherHours": 240, "otherRate": 65,
    "externalCosts": 4000, "pitchFee": 2000, "method": "budget",
    "feeRevenue": 120000, "period": "contract", "margin": 0.15, "duration": 12
  },
  "strategy": {
    "team": "senior", "strategyHours": 60,
    "reductionType": "fraction", "reduction": 0.5, "additionalCosts": 200
  }
}
JSON
```

This case frees 30 hours or 3.75 person-days. Net economic pitch investment falls by €3,100 to €25,500. Net external spending rises from €2,000 to €2,200. Winning still leaves a €7,500 shortfall.

With `"method": "budget"`, supply `feeRevenue`, `period` (one of `monthly`, `annual`, `contract`) and `margin` as a fraction. With `"method": "hours"`, replace those three fields with `billableHours`, `billingRate`, `servicingRate` and `servicingCosts`. Supply `duration` in months with either method. Use JSON numbers and omit unknowns or send `null`. Optionally supply `winProbability` as a fraction.

For baseline results send only `baseline`. For a general scenario add `"changes"` containing only overrides such as `{"pitchFee": 5000}`. Keep the baseline revenue method for that comparison. For a preparation scenario add `"strategy"` as in the example, with `senior` or `other` and `hours` or `fraction`. Use a separate script request for each scenario.

Output includes `values`, `issues`, `flags` and `referencePoints`. `individualComplete` tracks readiness for the individual financial assessment even if `issues.winProbability` remains. Scenario output includes `baseline`, `revised` and `differences` when available. `payback` is the direct recovery time, `costPerWin` is the combined net investment, and `riskAdjustedPayback` is the time to recover that combined investment. Percentage fields use decimal fractions. Absent keys are unavailable. Inspect issues even when the script returns partial results. Round only when communicating results.
