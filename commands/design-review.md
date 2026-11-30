---
description: Strict review of a UI's visual craft and hierarchy against its own intent, with severity-scored findings and an approval verdict. Judges by default; changes code only when asked.
argument-hint: "[screen, component or files]"
---

# Design review

Review $ARGUMENTS (or the branch's UI changes) for craft: where did it default instead of decide, what does each default cost, what is the decided version? Load the `interface-craft` skill first; its floors and `tells.md` are the reference.

1. **Intent.** From the project's design notes or the product: who uses it, for what, how it is read. Judge against that; a deliberately dense tool isn't wrong for being dense.
2. **Pixels.** Screenshots at 375, 768, 1440. Blurred and greyscale, name the first three things seen and compare with what should lead. Can the user get the one thing they came for, the way the product is used? Beside peers, if available: does it belong, is it clearest?
3. **Checks.** System consistency (off-token values, mixed depth, re-implemented components), then each lens on its own: hierarchy, type and colour, surfaces, composition, states and motion, structure and copy, tells (including LLM mannerisms).
4. **Severity.** *Blocker*: reads as generic or broken (no focal point, default type, monotone layout, decorative colour, mixed depth, missing states, inaccessible control, unrequested tells defining the look). *Should-fix*: a gap a design lead would call out. *Note*: minor. Cut anything that is taste, a bold choice working, out of scope, or owned by the system or a linter.
5. **Report.** Per finding: what defaulted, its cost, the fix, severity, hierarchy first. Verdict: **approved** only with no blockers.

Fix only when asked: rebuild flagged parts from the decision, blockers first; name larger rebuilds as follow-ups.
