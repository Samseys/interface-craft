---
description: Strip the signs that make a UI look generated — no focal point, flat hierarchy, identical cards, timid or decorative colour, default type, hand-rolled controls, missing states, LLM mannerisms. A fast, diff-scoped cleanup, not a redesign.
argument-hint: "[files or component]"
---

# Design deslop

Make the UI changed on this branch (or $ARGUMENTS) stop looking generated, with small edits that keep behaviour. Load the `interface-craft` skill first. For a verdict, use `/interface-craft:design-review`.

Slop is compositional, so look at the render before the CSS.

**Pass 1, the screen** (desktop and mobile, blurred and greyscale), in order: no focal point → make the one thing win and demote the rest; flat hierarchy → weight and text colour tiers; monotone layout → vary density, group by proximity; smeared colour → one accent with meaning; borders doing space's work → spacing and surface steps.

**Pass 2, the diff:**

- Tells and LLM mannerisms from `tells.md` the product didn't ask for.
- Literals and off-grid values → semantic tokens and the spacing grid.
- Default face, size-only tiers, proportional digits on changing numbers.
- Harsh borders, mixed depth, equal radius on parent and child.
- Missing hover/focus/active/disabled, `transition: all`, `ease-in`, small hit areas.
- `<div onClick>`, hand-rolled menus or dialogs without keyboard and ARIA → native elements or the project's primitives; repeated class strings → a component.
- Negative margins, escape-hatch `calc()`, absolute positioning to dodge layout.

**Leave alone:** bold choices that fit the intent, deliberate exceptions, what the project's system decides, code outside the diff, linter-owned formatting. If unsure, treat it as a decision and mention it.

**Output:** a Before / After table per category, Pass 1 first, empty categories skipped. End with one or two sentences naming anything too structural for a cleanup as work for design-review.
