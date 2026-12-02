# Mirel Agency Pitch Decision Tool methodology

Mirel built this framework to help creative agencies decide where to commit their teams. The assessment starts with two possible outcomes for a single pitch. It then considers agency priorities, creative potential and reputational value. The agency makes the final decision. [Mirel](https://usemirel.com)

## What the agency provides

Select relevant priorities, such as profitable growth, short-term financial stability, creative fame, stronger sector credentials, improved positioning, recruitment appeal or access to future business. A single selection is the primary priority. Multiple selections carry no assumed ranking. An explanation is optional and appears in the assessment only when supplied. Rate creative potential and reputational value separately as **Low**, **Moderate**, **High** or **Unknown or insufficient information**, with optional reasons.

Creative potential depends on the assignment, freedom to do ambitious work, the client's track record of buying it, visibility and portfolio value. Reputational value depends on credentials, positioning, sector access, credibility with prospects, recruitment appeal and permission to publicise the relationship. A prominent client can offer high credential value on a routine brief. The browser uses categories and selected priorities, and reproduces the agency's reasoning in its own words. The conversational skill can discuss context and uncertainty.

Enter the expected pitch hours and internal hourly costs for senior and other staff, external pitch spending and the pitch fee. Use internal cost rather than client billing rates to value team time. Enter zero explicitly where known. Use one currency throughout. EUR, GBP and USD in the browser change display formatting only. Inputs are estimates unless otherwise established.

For account economics use one method.

| Method | Inputs and treatment |
| --- | --- |
| Expected fee budget | Agency fee revenue for a month, year or entire contract, estimated contribution margin and duration in months. Exclude media, production and other pass-through spend. Monthly revenue is the stated amount divided by 1, 12 or contract duration respectively. Monthly contribution is that revenue multiplied by the margin. |
| Billable hours and rates | Monthly billable hours × blended billing rate gives monthly fee revenue. Monthly contribution is billable hours × (blended billing rate − blended internal servicing cost) − additional monthly servicing costs. Include non-billable servicing in the rate or separately and count costs once. Enter duration in months. |

Hours, fees, rates and costs must be finite and non-negative. Duration must be positive and can include part of a month. Margins can be negative and are capped at 100%. Contribution is agency fee revenue after the delivery costs you include. Accounting profit may incorporate other expenses and allocations.

## What happens if you win or lose?

| Measure | Calculation |
| --- | --- |
| Team hours and person-days | Senior plus other team hours. Divide by 8 for person-days of combined team capacity. |
| Internal team costs | Senior hours × senior internal hourly cost + other hours × their internal hourly cost |
| Total pitch cost | Internal team costs + external pitch expenditure |
| Net pitch investment | Total pitch cost − pitch fee |
| Net external expenditure | External expenditure − pitch fee |
| Total agency fee revenue and total account contribution | Multiply the monthly estimate by duration. For fixed-total contracts use the stated fees and multiply by the margin to obtain total contribution. |
| Time to recover pitch investment | Net pitch investment ÷ monthly contribution when both are positive |
| Outcome if won | Total estimated account contribution − net pitch investment |
| Outcome if lost | −Net pitch investment, with zero account revenue |

The same pitch costs and fee apply whether the agency wins or loses. The assessment shows one of three external positions after the fee: a surplus when the fee exceeds outside costs, net expenditure when costs exceed the fee, and exact coverage when they are equal. Scenario comparisons show whether the surplus or expenditure rises, falls or changes category. The balance assumes no additional staffing expenditure and does not model the timing of receipts. Salaries can already be committed and team capacity still has economic value. Whether the pitch displaces paid work depends on the agency.

If the fee covers all pitch costs there is no pitch investment to recover. The signed loss outcome can be zero or a surplus. Assess the account's own contribution separately. A zero or negative monthly contribution cannot recover a positive investment. If direct recovery takes longer than the expected account duration, the relationship would end before the pitch investment is recovered.

## The economics of comparable pitches

The individual win/lose assessment works without win probability. With a supplied estimate above 0% and up to 100%, use its decimal fraction for the following optional calculations.

- **Average pitches per account won** = 1 ÷ win probability.
- **Combined pitch investment per account won** = net pitch investment ÷ win probability.
- **Time to recover the cost of winning one account** = combined pitch investment ÷ monthly contribution, when both are positive.

These assume comparable economics and odds across pitches and include unsuccessful pitches. The average gives no guarantee of attempts required. The account receives its full agency fee revenue on a win. A worthwhile direct outcome can coexist with a warning that repeated pitches take too long to pay back.

For transparency, the engine also retains probability-weighted expected financial contribution as (win probability × total estimated account contribution) − net pitch investment. Financial break-even win probability is net pitch investment ÷ total estimated account contribution when both are positive. A result above 100% indicates a shortfall even on a win. Both figures are analytical measures for comparable opportunities.

## How the browser recommendation works

The browser uses transparent conditions and leaves the decision with the agency.

- When important pitch or account figures are missing, it shows available results and identifies what is needed.
- Negative contribution calls for reviewing account servicing economics, even if an unusually large pitch fee produces a surplus.
- A winning shortfall with high creative or reputational potential aligned to a selected priority supports considering a strategic investment. High creative potential aligns with creative fame. High reputational value aligns with sector credentials, positioning, recruitment or future new business. Unknown strategic potential calls for clarification. A shortfall with assessed ratings and no aligned high upside calls for reconsidering participation.
- A break-even outcome or a surplus that would be consumed by losing one month's equivalent of contribution leaves little room for error. This sensitivity check uses the agency's own contribution and makes no assumption that one less calendar month reduces fees on a fixed-total contract.
- With further financial headroom the tool highlights the positive winning outcome, explains the contribution of the fee where relevant, and asks the agency to check resource availability and assumptions. The result cannot establish affordability.

The model does not include receipt timing, financing costs, discounting, taxes or opportunity costs. These can matter independently of the model's positive or negative outcome.

## What would need to change?

When a positive pitch investment would not be recovered on a win, the tool uses the applicable financial reference points below. Each holds its other inputs constant and gives an independent route to break-even.

- **Duration** = net pitch investment ÷ positive monthly contribution. A fixed-total contract would need additional paid work at the same monthly contribution. Simply stretching delivery leaves total contract value and contribution unchanged.
- **Agency fee revenue** = net investment ÷ positive margin at the same margin and duration. Divide the resulting total by account duration for the monthly equivalent. Under the hours-and-rates method, the equivalent target is delivery costs plus net investment, with billable hours, servicing costs and duration held constant.
- **Contribution margin** = net pitch investment ÷ positive total agency fee revenue at the same fees and duration. A target above 100% is impossible at those fees.
- **Maximum recoverable net pitch investment** = non-negative estimated total account contribution.
- **Required total pitch fee** = total pitch cost − total account contribution, holding those costs and contribution constant.

Undefined targets are omitted. An account with negative contribution needs better underlying delivery economics.

## Scenario modelling

The baseline stays visible. Change only the selected inputs and compare team capacity, net investment, external expenditure, direct recovery and the outcomes on a win and a loss. For strategic preparation, choose the team, specify the hours already included in its baseline, enter a hypothetical reduction in hours or as a percentage, and include new software or external costs. The selected team's hourly cost carries over automatically.

Gross economic savings equal freed hours × the inherited rate. Net economic savings deduct new external spending. Eight freed hours make one person-day of released capacity. New spending increases net external expenditure. Real payroll savings or revenue depend on what the agency can do with the time. This scenario uses the agency's assumptions and holds pitch quality, scope, fee, odds and account economics constant.

## Worked example

A fictional agency spends 100 senior hours at €110 and 240 other hours at €65, or 340 hours and 42.5 person-days. Internal costs are €26,600, external costs €4,000 and the pitch fee €2,000. Net pitch investment is €28,600 and net external expenditure is €2,000.

A fixed-total contract of €120,000 at 15% contribution over 12 months yields €1,500 monthly and €18,000 total contribution. Winning leaves a €10,600 shortfall and losing costs €28,600 in economic terms, with zero account revenue. It would take 19.1 months of paid work at the same contribution to recover the investment. Other ways to reach break-even include about €190,667 at the same margin, a margin of about 23.8% at the same fees, or a €12,600 pitch fee at the same pitch costs. At optional 25% win odds, four comparable pitches (on average) imply €114,400 in combined net investment and about 76.3 months to recover it.

If 60 of the senior hours cover strategy, an assumed 50% reduction frees 30 hours or 3.75 person-days. At the inherited €110 rate, gross economic savings are €3,300, or €3,100 after €200 in new costs. Net investment falls to €25,500 and net external expenditure rises to €2,200. Winning still leaves €7,500 unrecovered. The agency would have to weigh aligned strategic upside and available capacity before deciding.
