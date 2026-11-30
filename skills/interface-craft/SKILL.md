---
name: interface-craft
description: Visual craft for product interfaces — dashboards, admin panels, tools, readers, data views. Use when designing, building, restyling or reviewing product UI where the visual direction, hierarchy or usability matter. Not for marketing or landing pages.
---

# Interface craft

The look is the user's choice; your job is to show them good options and then build the one they pick well. Gather real, beautiful references, propose a few themes built from them, let the user choose, then build and refine within that theme. A project's own design system or notes win; use this only where they are silent.

## 1. The use

In a few lines: who uses it, the one thing they come for, the device, how long they look. Then the three to five tasks someone will actually do on this screen, as concrete actions with sample data ("resume the story I stopped two days ago"). Keep it short; it is the test for the build, not a document.

## 2. Inspirations

Gather them as [references.md](references.md) says: beautiful things chosen for craft, and a few peers for conventions only.

## 3. Propose themes, then stop

From what you gathered, propose **three or four themes**. Each is a different answer to how this product could look and feel, not three colourways of one layout. For each:

- a name and one line on the idea, in the user's terms ("title cards: every story opens like an episode of a TV anime");
- a moodboard of the three or four references that carry it: `node <this skill's folder>/capture.mjs --sheet research/theme-<name>.png <shots…>`;
- what it would mean on this screen: type, colour, surfaces, imagery, the one thing that leads, in four or five lines.

Show the moodboards and **wait for the user to choose**. They may pick one, mix two, or ask for others; don't build until they have. If nobody can answer (a non-interactive run), stop here and say so.

## 4. Build the chosen theme

Build it with the real sample data and real imagery proportions (cover plates, avatars, thumbnails in their aspect). Then screenshot it at desktop and mobile size and check it once against the tasks and the moodboard:

- Walk through each task on the screenshot: where would you look, what would you click, where would you hesitate?
- Does it look like the theme the user chose, as good as its moodboard? Fix what makes it plainer, never trade the theme's character for convention.
## Floors

- Text people need meets WCAG AA; nothing below 11px; targets at least 24px (44 for touch).
- Controls have hover, focus-visible and disabled states; data views have loading, empty and error.
- Native elements first; hand-rolled controls get keyboard, focus and ARIA. `prefers-reduced-motion` is honoured.
- Nothing from [tells.md](tells.md) the user didn't ask for, in the text as well as the look.
- Stop any server you started; leave only the deliverable and `research/`.

Record the chosen theme where the project keeps design notes, if it has a place for them.
