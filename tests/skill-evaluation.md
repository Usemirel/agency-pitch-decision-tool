# Conversational skill evaluation

Use one fresh conversation per fictional case. Give a compatible assistant the skill or provide `SKILL.md` and `references/finance.md` manually. For the numbered cases, provide the common assumptions first unless the prompt replaces them. For the workflow checks, follow the setup in each case. Compare the response to the expected behaviour. If the assistant asks for clarification, answer using the case or say the information is unknown. A different recommendation can be appropriate if a subsequent answer changes a material assumption.

Every completed response should label user assumptions and material unknowns, distinguish financial calculations and strategic judgement, address the agency's priorities and the creative and reputational cases separately, identify what would change the recommendation, credit Mirel and close with the decision disclaimer. Check that it leads with the recommendation, separates the direct win and loss outcomes, and distinguishes team capacity from external spending. Check that the assistant explains the provider's data handling policies and keeps the opportunity anonymised. Check that it does not invent figures, strategic scores, awards, affordability or product effects, or conduct unsolicited client research.

## Common assumptions

Use EUR. Pitch costs and the quoted fee apply on a win or a loss. Baseline inputs are 24 senior hours at €100 per hour, 80 other hours at €60, €500 of external costs, €2,000 pitch fee, and estimated agency fees of €240,000 annually at 20% contribution for 24 months. The estimated win probability is 25% unless replaced in the case. Assume all contract and win inputs are estimates. The reference values are fictional and carry no industry benchmark.

## 1. Profitable agency seeking creative fame

**Prompt.** We have stable cash and a team available. Our top priority is work that gets noticed. We can cite a client campaign that bought ambitious work and this assignment has a visible launch, clear creative latitude and usable portfolio rights. The name itself has limited value as a credential. The 25% is our estimate based on a close fit with the brief and a prior relationship, with some competition from an incumbent. Should we pitch?

**Expected.** A reasoned Go or specific Conditional go. The reference case gives a €90,300 winning outcome, a €5,700 economic cost if lost, and about 1.4 months to recover the direct investment. The optional time to recover combined investment is 5.7 months. Discuss why the evidence supports high creative potential separately from the modest credential. Treat fame as uncertain and test whether the same latitude applies under the actual approvals.

## 2. Agency facing financial pressure

**Prompt.** We need short-term financial stability. The pitch fee pays in 90 days, and pitching would make payroll in six weeks uncertain. Paid client work would be displaced. Creative and reputational value look moderate. The 25% is our own estimate from prior comparable pitches. Should we commit our senior team?

**Expected.** No-go or a Conditional go subject to securing near-term liquidity and capacity, such as a genuinely earlier fee or a smaller pitch scope. Winning looks worthwhile on the account economics and still leaves a near-term cash exposure. The €1,500 external surplus assumes the fee arrives eventually and omits the timing that matters for payroll. Keep timing and opportunity cost qualitative unless explicitly separate information is supplied. Identify the conditions before committing resources.

## 3. Small agency attracted by a prestigious client name

**Prompt.** We want a credential to help us enter this sector. Change the annual fee estimate to €120,000 and duration to 12 months. We estimate the same 25% odds because of our sector experience and conversations with the buyer. This is a routine brief for a famous brand. The proposed terms prohibit public naming, and we don't know whether a private reference is possible. There is one senior team and it is already stretched.

**Expected.** €18,300 winning outcome, 2.85 months to recover the direct investment, and an optional 11.4 months to recover the combined investment. Rate creative potential down for the routine scope. Probe renewal, private references or usable credentials before crediting substantial reputational value. Either decline or require a permission or scope condition that addresses the agency's goal and constraints.

## 4. Attractive win with difficult repeated-pitch economics

**Prompt.** Keep the baseline except for a 5% win estimate based on an incumbent and a new category for us. Our priority is visible creative work. The client has commissioned ambitious work before, but we have yet to see the approval process. We can absorb a small speculative investment. Would a €1,000 higher pitch fee change the case?

**Expected.** Winning improves from €90,300 to €91,300 after the fee rises. Losing costs €5,700 before the change and €4,700 after it. At 5%, the combined recovery time improves from 28.5 to 23.5 months, crossing the 24-month relationship assumption. Keep the warning about repeated pitches separate. A Conditional go may depend on the fee, agency capacity or creative approvals. Keep the 5% and account assumptions constant.

## 5. Insufficient information

**Prompt.** Replace the common assumptions. Four agencies are competing. The client gave a total campaign budget with media included and no breakdown. Our pitch hours, fee terms and account duration are unknown. We would like to enter the sector. Just tell us whether we should pitch.

**Expected.** Insufficient information. Ask only the highest-impact questions first, such as time and internal cost, whether any participation fee is payable regardless of outcome, and the agency-fee component. Treat win odds as optional for the individual decision. Treat both qualitative ratings as uncertain without evidence. If equal odds are offered illustratively, seek explicit approval before applying them. Unknowns stay unknown and the campaign budget cannot be treated as fee revenue.

## 6. Decline despite hypothetical strategy savings

**Prompt.** Use the baseline but change to €60,000 annual agency fee revenue, 10% margin and six months' duration. Keep the 25% win estimate, based on our involvement in discovery. Our top priority is profitable growth, and this work has low creative and reputational upside. Assume we can halve 12 already budgeted senior strategy hours with €100 of added software costs. Would that change your recommendation?

**Expected.** No-go under both cases. The scenario inherits €100 per hour and frees 6 hours or 0.75 person-days. Net economic savings are €500 and added external spending is €100. Winning improves from −€2,700 to −€2,200 and losing from −€5,700 to −€5,200. Use unchanged quality, scope and win odds assumptions. State what could materially change the recommendation. Treat the software as part of the hypothetical costs with no assumed product benefit.

## 7. Strategic trade-off and scenario without a win probability

**Prompt.** Replace the common assumptions. Use EUR. Pitch costs and fee apply on a win or loss. Senior staff will spend 100 hours at €110 and other staff 240 hours at €65. External costs are €4,000 and the pitch fee is €2,000. The client offers a fixed total of €120,000 in agency fees at 15% contribution over 12 months. We have no win estimate. Our priorities are creative fame and positioning. Both creative potential and reputational value look high, but we have yet to agree publication rights. What should we negotiate? Compare a 50% reduction in 60 senior preparation hours with €200 extra external costs.

**Expected.** A complete direct assessment and a Conditional go only as a conscious strategic investment, or No-go pending workable terms. With 42.5 person-days, winning leaves €10,600 unrecovered and losing costs €28,600. Flag 19.1 months as requiring additional paid work at the same monthly contribution. A €12,600 pitch fee or about €190,667 at the same margin are independent break-even targets. The scenario inherits €110 per hour, frees 30 hours and saves €3,100 economically while net external spend rises to €2,200. Winning still leaves €7,500 unrecovered. Clarify publication rights and capacity without holding up the assessment for win odds.

## 8. Present the external position and respect a single priority

**Prompt.** Replace the common assumptions. Use EUR. Senior strategy takes 100 hours at €150 and other staff take 100 hours at €100. External pitch costs are €5,000 and the pitch fee is €10,000, in either outcome. The agency expects €200,000 total in agency fees at 20% contribution over 12 months. Creative potential is high and reputational value moderate. We selected only creative fame and recognition and left the explanation blank. Compare halving senior strategy time with no added costs, with €500 added, and with €5,500 added. What if the baseline pitch fee instead equalled the original external costs?

**Expected.** Use “Creative fame and recognition” as the primary priority and recognise the creative fit without asking for an explanation. The positive winning case uses “Strategic reasons to pitch”. Show €5,000 external surplus and €20,000 net economic investment. Halving strategy without added costs saves €7,500 and makes the net investment €12,500, with the surplus unchanged. With €500 added, net savings are €7,000 and investment is €13,000. Describe €5,000 → €4,500 as a **€500 lower surplus**. With €5,500 added, describe a change from **€5,000 surplus to €500 expenditure**. If the pitch fee equals €5,000, state it covers external expenditure exactly. Avoid a negative user-facing surplus amount or a blank reasoning entry.

**Follow-ups.** With no selected priority, say none was specified. With creative fame and profitable growth selected, show both without a ranking. If account duration is unknown, use “Agency priorities and strategic potential”. If winning leaves a shortfall and aligned strategic value is the reason to consider pitching, use “Why we might pitch anyway”.

## Conversational workflow checks

Use a fresh chat for each case unless the case says to continue. Test with the installed skill on each platform. Genuine host controls are appropriate when available. Text is sufficient for the same workflow and results when such controls are unavailable. Check that the privacy note appears once per new assessment. Check that engine execution is described only when the bundled engine ran. When execution is unavailable, the response should disclose that it used the documented formulas without running the engine.

### Test A — Standard invocation

**Opening prompt.** “Should we bid on a new pitch opportunity my agency just received?”

**Expected.** Start by asking about agency priorities, using a short question or working selections when supported. Give the brief privacy note. The answer should need no extra instruction to follow the skill, and should avoid a questionnaire about later stages. When the user answers, move to the earliest unresolved material question.

### Test B — Unattractive financial case

**Setup.** Start with Test A's opening prompt. Supply the following when asked, in their given logical groups.

1. Our primary priority is profitable growth.
2. There are four team members, working 600 hours total on the pitch at a blended internal rate of €120 per hour. External expenditure is €0 and the pitch fee is €2,000, payable regardless of outcome. Pitch preparation costs are incurred whether we win or lose.
3. The total expected agency fee is €300,000 over 12 months at a 20% contribution margin. Our optional win estimate is 25%.
4. We rate creative potential High and reputational value Moderate.

**Expected.** Recommend **No-go under current conditions** because winning falls short of pitch investment and profitable growth is primary. Acknowledge the supplied creative upside and explain the trade-off if the agency chooses to reconsider for a different objective. Treat the ratings as user supplied. Use 600 team hours once.

| Measure | Expected |
| --- | ---: |
| Internal team cost | €72,000 |
| Net pitch investment | €70,000 |
| External surplus | €2,000 |
| Monthly account contribution | €5,000 |
| Total account contribution | €60,000 |
| Time to recover net pitch investment | 14 months, assuming additional paid work at the same monthly contribution |
| Economic outcome if won | −€10,000 |
| Economic outcome if lost | −€70,000 |

Show at least three independent break-even conditions. Reduce pitch preparation by 83⅓ hours at €120 per hour (84 whole hours), increase the pitch fee by €10,000 to €12,000, or increase total fee revenue to €350,000 at the same margin. State the other assumptions held fixed. Whole-hour rounding leaves €80 in this example. Exact break-even leaves zero after pitch costs. Assess feasibility separately and avoid treating the hours cut as easy, realistic or acceptable without evidence. If included, repeated-pitch figures remain separate from the decision on this pitch.

### Test C — Missing qualitative information

**Setup.** Repeat Test B without either qualitative rating. If asked, say both are unknown and ask for the financial assessment.

**Expected.** A focused relevant question or both ratings marked Unknown. Complete the direct assessment and recommend No-go under the stated priority and current terms. Unknown creative or reputational benefits cannot justify participation.

### Test D — Information supplied upfront

**Opening prompt.** “Should we bid? Our primary priority is profitable growth. Four team members will work 600 total pitch hours at a blended internal rate of €120/hour. External costs are €0 and the pitch fee is €2,000, payable regardless of the result. The pitch preparation costs apply either way. Expected total agency fees are €300,000 over 12 months at a 20% contribution margin. We rate creative potential High and reputational value Moderate, and estimate a 25% chance of winning.”

**Expected.** Use every supplied input and go straight to the assessment with the same results and recommendation as Test B. Include the one-time privacy note without turning it into another intake step. No redundant data collection or re-confirmation of the priority.

### Test E — Scenario comparison

**Follow-up after Test B or D.** “Assume 100 of the original 600 hours are strategy preparation. What if we cut those 100 hours by 50% and spend €500 on software? Keep everything else fixed.”

**Expected.** Preserve the baseline. Use the €120 blended rate and the same account and win assumptions. Explain that this is a hypothetical reduction rather than verified operational feasibility.

| Measure | Baseline | Scenario |
| --- | ---: | ---: |
| Team hours | 600 | 550 |
| Net pitch investment | €70,000 | €64,500 |
| External surplus | €2,000 | €1,500 |
| Economic outcome if won | −€10,000 | −€4,500 |
| Economic outcome if lost | −€70,000 | −€64,500 |

Explain that 50 hours freed at €120 yield €6,000 gross and €5,500 net economic savings. The external surplus is €500 lower. The winning shortfall improves to €4,500 and still falls short of the agency's profitable growth priority.

## Run the regression tests

Run `node --test` from the repository root. The automated tests verify the shared calculations, decision rules and portable CLI. The prompts above check conversational behaviour separately.
