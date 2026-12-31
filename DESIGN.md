# ichor website

These rules apply to the Next.js site in `web/`. Run `bun run test:design` there against the local dev server to check typography, layout, motion and command highlighting.

## Typography

- **Use OpenMono throughout, including controls, code and SVG labels.**
  One typeface keeps the site consistent with the CLI.
  <!-- 2026-12-31 “i liked the mono more” -->
- **Set intro copy at 14–15px and command rows at 13px.**
  Compact text keeps the page quiet and easy to scan.
  <!-- 2026-12-31 “make the text smaller” -->

## Spacing and layout

- **Center the 31rem text column inside the 47.5rem illustration area.** Keep 16px text gutters on narrow screens.
  The illustration needs space to extend beyond the copy.
  <!-- 2026-12-31 “making the illustration overflow” -->
- **Left-align headings, descriptions and command lists.**
  A shared starting edge makes the page easier to scan.
  <!-- 2026-12-31 “it should be on the left” -->
- **Keep storage figures small and inside the illustration.**
  Show the payoff without letting the counter dominate the page.
  <!-- 2026-12-31 “put it somewhere on the illustration small” -->

## Motion

- **Keep text static.** Change emphasis instantly. Animate demonstration mechanics and their counters.
  Stable text keeps attention on the demonstration.
  The name is the exception: it flickers with the drop in front of it.
  <!-- 2026-12-31 “remove the text animation” -->
- **Autoplay demonstrations in view and provide a still state for reduced motion.**
  Visitors can understand the workflow without clicking.
  <!-- 2026-12-31 “i dont want to click it should be auto” -->

## Interaction

- **Use text-only labels and disclosures without decorative icons.**
  Plain labels reduce clutter.
  The X and GitHub logos in the header and the light in front of the title are the exceptions.
  <!-- 2026-12-31 “remove the icons” -->
- **During playback, highlight only the matching command and keep descriptions muted.**
  The highlight connects each action to its terminal command.
  <!-- 2026-12-31 “highlight the commands based on the illustration animation” -->

## Copy

- **Keep explanations short and illustrate complex steps.**
  A visitor watching the demo should understand each command at a glance.
  <!-- 2026-12-31 “just enough to understand each command” -->
- **Write original copy and develop a distinct visual treatment when using references.**
  ichor needs its own identity.
  <!-- 2026-12-31 “we cannot copy that” -->
- **List each action once.** Omit redundant aliases and explanations.
  The command guide stays concise.
  <!-- 2026-12-31 “not necessary to list it twice” -->
