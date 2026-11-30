# interface-craft

A Claude Code plugin for the visual craft of product interfaces — dashboards, admin panels, tools, settings. For marketing and landing pages, Anthropic's `frontend-design` skill is the better fit; the two work side by side.

## What's inside

| Part | What it does |
|---|---|
| `interface-craft` skill | Loads when you build or restyle product UI. Writes the use and the main tasks, looks at real references, sketches three different screens and picks one by eye, then builds it and loops screenshot → fresh critic → fix. Keeps a short list of floors (contrast, targets, states, accessible controls). |
| `references.md` | Finding pictures of real, good work without asking the user: peers for conventions, the best-looking work anywhere for the bar, from app-store listings, docs, case studies and museum pages. Blocked pages are skipped, never worked around. |
| `capture.mjs`, `measure.js` | Zero-dependency page capture with the installed Chrome or Edge (Node 22+): screenshot (whole page, first screen or just its largest picture), blocked check, objective measures (contrast, type sizes, colours, focal ratio, targets), and contact sheets that tile many screenshots into one image. Safe to run in parallel. |
| `tells.md` | A list of defaults generated UI falls into (whole-page looks, template chrome, product-UI kit, plain and over-styled screens, LLM mannerisms, stock copy). Edit it as models change. |
| `/design-deslop` | Fast, diff-scoped cleanup of those defaults. Small edits, behaviour unchanged. |
| `/design-review` | Severity-scored review against the design's own intent, with an approval verdict. Changes nothing unless asked. |

## How a direction is chosen

Rules don't produce taste; looking and redoing does. The skill writes how the product is used and the tasks people do, looks at peers and at the best work it can find, sketches three genuinely different full screens, and chooses by eye. After building, a fresh critic that sees only the screenshots, the use and the tasks walks each task and calls out what reads as generic or hard to use, and the design is fixed until it finds nothing to block on.

## Install

```
/plugin marketplace add samseys/interface-craft
/plugin install interface-craft@interface-craft
```

Your project's own design system and notes always override the skill.

## Credits

Builds on [interface-design](https://github.com/Dammyjay93/interface-design) by Damola Akinleye (MIT). The three-width squint test and the OKLCH guidance draw on Anup Karanjkar's *The Anti-Slop Look Is Now AI Slop* (Medium, 2026). The calibration of whole-page defaults draws on ideas from Anthropic's [frontend-design](https://github.com/anthropics/skills) skill; no text is copied from it.

## License

MIT
