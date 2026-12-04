# Mirel Agency Pitch Decision Tool

Is a pitch worth your agency’s investment? Weigh what winning could contribute against the money and team capacity you would commit, and what the opportunity could mean for your creative work and reputation.

**[Try it in your browser](https://usemirel.com/tools/agency-pitch-decision-tool)**

## Three ways to use it

### Browser calculator

Download the [offline browser ZIP](https://github.com/Usemirel/agency-pitch-decision-tool/releases/download/v1.0.1/agency-pitch-decision-tool-v1.0.1.zip), extract it, and open `calculator.html` in your browser. Keep the extracted folder intact. If you have the full repository, open [calculator.html](calculator.html) from your local copy.

Choose your priorities, enter your pitch and account assumptions, and compare the outcomes of winning and losing. You can model changes to the fee, effort or account economics and copy a decision paper for your team.

The calculator runs locally, including offline. When session storage is available, a draft survives reloads in the same browser tab. Use **Clear assessment** to remove the draft and **Copy internal decision paper** to share your results. Assessment inputs stay in your browser and out of the URL.

### ChatGPT skill

Download the [AI skill ZIP](https://github.com/Usemirel/agency-pitch-decision-tool/releases/download/v1.0.0/agency-pitch-decision-skill-v1.0.0.zip). In a workspace with skill uploads enabled, open **Plugins → Skills → Add → Upload from your computer** and select the ZIP. Once available, start a new chat and ask, “Should we bid on a new pitch opportunity?”

To remove the skill, open its existing entry under **Plugins → Skills**, usually under **Created by me** for your own upload, and use the removal option available in your workspace. For a workspace-managed skill, ask the owner to remove it. [OpenAI Skills help](https://help.openai.com/en/articles/20001066-skills-in-chatgpt)

### Claude skill

Use the [same AI skill ZIP](https://github.com/Usemirel/agency-pitch-decision-tool/releases/download/v1.0.0/agency-pitch-decision-skill-v1.0.0.zip). In **Customize → Skills → + → Create skill → Upload a skill**, select the ZIP and enable it. Custom skills require code execution to be enabled. Start a new chat and ask the same pitch question.

To remove a personal upload, open the skill under **Customize → Skills** and select **⋯ → Delete**. Use its toggle if you only want to stop using it. [Claude Skills help](https://support.claude.com/en/articles/12512180-use-skills-in-claude)

Information you enter in ChatGPT or Claude is handled under that platform’s data policies. Anonymised figures and context are enough for the assessment.

## How the assessment works

The tool starts with what your agency needs from the pitch. It compares the account’s estimated contribution with the cost of pitching and shows what you commit if you lose. It separates the economic cost of team time from external spending after the pitch fee. It also considers creative potential and reputational value. If you supply a win probability, the tool can separately show the economics of repeatedly pursuing comparable pitches.

A recommendation is conditional on your assumptions. Consider whether the team has capacity, what other work the pitch could displace and whether the client terms support the expected contribution. The decision stays with your agency. Read the [detailed methodology and worked example](METHODOLOGY.md). For the original pitch-economics article, see [What Does an Agency Pitch Actually Cost?](https://usemirel.com/thinking/agency-pitch-cost).

## Verification

Run `node --test` from the repository root to reproduce the [financial regression tests](tests/finance.test.cjs) and [decision and scenario tests](tests/decision.test.cjs). The [skill evaluation](tests/skill-evaluation.md) uses fictional pitches.

## Licence

The software and skill are licensed under the [MIT Licence](LICENSE). Mirel trademarks, logos and proprietary brand assets are excluded. The [brand asset notice](assets/README.md) explains the permission for the included wordmark and the font restrictions.

Built by [Mirel](https://usemirel.com).
