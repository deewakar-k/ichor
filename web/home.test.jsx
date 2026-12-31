import {
  armAngle,
  scanLight,
  pairOpacity,
  spin,
  sectorFrame,
  storageGB,
  sectors,
  duration,
  stops,
} from "./app/scan";
import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import Home from "./app/page";
import Light, { knobs } from "./app/light";
import light from "./app/light.json";

test("one open drive with a matte platter that starts ready to scan", () => {
  const html = renderToStaticMarkup(<Home />);
  expect(html.match(/data-part="platter"/g) ?? []).toHaveLength(1);
  expect(html.match(/data-part="actuator"/g)).toHaveLength(1);
  expect(html.includes("data-track=")).toBe(false);
  expect(html.includes("<linearGradient")).toBe(false);
  expect(html).toContain("var(--drive-lit)");
  expect(html).toContain('role="img"');
  expect(html).not.toMatch(/role="button"|tabindex/i);
  expect(html).toContain('data-phase="idle"');
  expect(html.match(/data-sector=/g)).toHaveLength(3);
  expect(html).not.toContain("data-cell");
  expect(html.match(/<figure/g)).toHaveLength(1);
});

test("the head holds each track during discovery and parks after two turns", () => {
  expect([spin(0), spin(duration)]).toEqual([0, 720]);
  expect([armAngle(0), armAngle(duration)]).toEqual([40, 40]);
  sectors.forEach(({ remaining }, i) => {
    expect(remaining(0)).toBe(1);
    expect(remaining(duration)).toBe(0);
    for (let t = 1; t <= duration; t += 10) {
      if (remaining(t) > 0 && remaining(t) < 1)
        expect(armAngle(t)).toBe(stops[i].angle);
    }
  });
});

test("Clean moves each scanned sector only after the head finishes its pass", () => {
  const locations = (t, cleaning = true) =>
    sectors.map((_, i) => sectorFrame(i, t, cleaning).location);
  expect(locations(duration, false)).toEqual(["disk", "disk", "disk"]);
  expect(locations(0)).toEqual(["disk", "disk", "disk"]);
  expect(locations(1100)).toEqual(["trash", "disk", "disk"]);
  expect(locations(1800)).toEqual(["trash", "trash", "disk"]);
  expect(locations(duration)).toEqual(["trash", "trash", "trash"]);
  sectors.forEach((_, i) => {
    const start = stops[i].start;
    expect(sectorFrame(i, start, true).offset).toBe(0);
    expect(sectorFrame(i, start + 100, true).offset).toBeLessThan(0);
    expect(sectorFrame(i, start + 100, true).visible).toBe(true);
    expect(sectorFrame(i, duration, true).visible).toBe(false);
  });
});

test("each scan finding uses paired offset blocks on a plain surface", () => {
  const html = renderToStaticMarkup(<Home />);
  const groups = html.split(/data-sector="\d"/).slice(1);
  expect(groups).toHaveLength(3);
  for (const group of groups) {
    const blocks = group.split('data-part="actuator"')[0];
    const inner = blocks.match(/data-row="inner"/g) ?? [];
    const outer = blocks.match(/data-row="outer"/g) ?? [];
    expect(inner.length).toBeGreaterThan(3);
    expect(inner.length).toBe(outer.length);
  }
  expect(html.includes("<pattern")).toBe(false);
});

test("the same pairs appear and clear in order under the head", () => {
  for (const { blocks } of sectors) {
    const count = blocks.length;
    for (let i = 0; i < count; i++) {
      const progress = (i + 0.5) / count;
      blocks.forEach((_, j) => {
        const visible = j < i ? 1 : j === i ? 0.5 : 0;
        expect(pairOpacity(progress, j, count, false)).toBeCloseTo(visible);
        expect(pairOpacity(progress, j, count, true)).toBeCloseTo(1 - visible);
      });
    }
  }
});

test("scan lighting starts hidden under the findings and read head", () => {
  const html = renderToStaticMarkup(<Home />);
  expect(html.includes('data-sweep="" opacity="0"')).toBe(true);
  expect(html.indexOf("data-sweep")).toBeLessThan(html.indexOf("data-sector"));
  expect(html.indexOf("data-sector")).toBeLessThan(
    html.indexOf('data-part="actuator"'),
  );
});

test("light travels from the outer rim to the spindle and goes dark at rest", () => {
  expect(scanLight(0).opacity).toBe(0);
  expect(scanLight(duration).opacity).toBe(0);
  stops.forEach(({ start }, i) => {
    const light = scanLight(start);
    expect(light.opacity).toBe(1);
    expect(sectors[i].blocks[0].transform).toContain(
      `translate(${light.radius.toFixed(3)} 0)`,
    );
    if (i)
      expect(light.radius).toBeLessThan(scanLight(stops[i - 1].start).radius);
  });
});

test("the close-up distinguishes a protected file from a simulated cache", () => {
  const html = renderToStaticMarkup(<Home />);
  expect(html.includes("notes.md")).toBe(true);
  expect(html.includes("npm cache")).toBe(true);
  expect(html.includes("ichor scan")).toBe(true);
  expect(html.includes("Simulation")).toBe(true);
});

import { filePosition, leaderPath, shadowOpacity } from "./app/file-detail";

test("the close-up follows the middle finding and leaves the cache in place during scan", () => {
  expect(filePosition(duration, false).x).toBe(0);
  // It lifts off when the head arrives, and lands after the data is cleared.
  for (const t of [0, 1400]) expect(filePosition(t, true).x).toBe(0);
  for (const t of [2300, duration]) {
    expect(filePosition(t, true).x).toBe(134);
    expect(sectorFrame(1, t, true).location).toBe("trash");
  }
});

test("the cache is carried slowly enough to follow, with its shadow fading as it lifts", () => {
  const middle = filePosition(1850, true);
  expect(middle.x).toBeCloseTo(67);
  expect(middle.y).toBeLessThan(-25);
  for (const t of [1400, 2300]) expect(filePosition(t, true).y).toBeCloseTo(0);
  expect(shadowOpacity(middle.y)).toBeLessThan(shadowOpacity(0));
  expect(shadowOpacity(middle.y)).toBeGreaterThan(0);
});

test("the label line keeps right angles wherever the cache is", () => {
  for (const t of [1400, 1700, 1850, 2100, 2300]) {
    const { x, y } = filePosition(t, true);
    // Only horizontal and vertical segments after the starting point.
    expect(leaderPath(x, y)).toMatch(/^M[-\d.]+ [-\d.]+(?:[HV][-\d.]+)+$/);
  }
  const html = renderToStaticMarkup(<Home />);
  expect(html.match(/data-block=/g)).toHaveLength(12);
  // The line and shadow sit behind the slab, and the note floats in front of it.
  const order = ["data-cache-leader", "data-cache-shadow", 'data-cache=""', "data-note"].map(key => html.indexOf(key));
  expect(order.every(at => at > 0)).toBe(true);
  expect(order).toEqual([...order].sort((a, b) => a - b));
});

test("a changed cache stays on disk through clean and undo, while the other two move", () => {
  for (const time of [duration, 1900, 1550, 0]) {
    expect(filePosition(time, true, true).x).toBe(0);
    expect(sectorFrame(1, time, true, true).location).toBe("disk");
    expect(sectorFrame(1, time, true, true).visible).toBe(true);
  }
  expect(
    sectors.map((_, i) => sectorFrame(i, duration, true, true).location),
  ).toEqual(["trash", "disk", "trash"]);
  expect(filePosition(duration, true, false).x).toBe(134);
});

test("one simulation shows all three commands and keeps safety cues visible", () => {
  const html = renderToStaticMarkup(<Home />);
  for (const command of ["scan", "clean", "undo"]) {
    expect(html.includes("ichor " + command)).toBe(true);
  }
  expect(html.includes("Changed cache")).toBe(false);
  expect(html.includes("Unchanged cache")).toBe(false);
  expect(html.includes("Protected")).toBe(true);
});

test("the animated readout starts at zero and never counts Trash as freed space", () => {
  const html = renderToStaticMarkup(<Home />);
  expect(html).toContain('data-gb="">0.0</');
  expect(html).toContain("Scanning");
  expect(html).not.toContain("GB freed");
});

test("the three simulated areas total 60 GB and Undo restores them in reverse", () => {
  for (const [time, found] of [[0, 0], [1100, 14.6], [2000, 41.4], [duration, 60]]) {
    expect(storageGB(time, false)).toBeCloseTo(found);
    expect(storageGB(time, true)).toBeCloseTo(60 - found);
  }
});

test("the small counter belongs to the cache illustration, outside the caption", () => {
  const html = renderToStaticMarkup(<Home />);
  const detail = html.split('class="file-detail"')[1].split("</svg>")[0];
  expect(detail.includes("data-gb")).toBe(true);
  expect(html.split("<figcaption>")[1]).not.toContain("data-gb");
});

test("captions and SVG labels inherit the site font without animation hooks", () => {
  const html = renderToStaticMarkup(<Home />);
  expect(html.includes("lesson-copy")).toBe(false);
  expect(html.includes("ui-monospace")).toBe(false);
});

test("all three commands have a persistent description in their own row", () => {
  const caption = renderToStaticMarkup(<Home />).split("<figcaption>")[1].split("</figcaption>")[0];
  const rows = caption.match(/<li[^>]*><code>ichor \w+<\/code><span>[^<]+<\/span><\/li>/g);
  expect(rows?.length ?? 0).toBe(3);
  expect(caption).not.toMatch(/<p>|<small>/);
});

test("the guide omits the duplicate shortcut and keeps the supported options", () => {
  const caption = renderToStaticMarkup(<Home />).split("<figcaption>")[1].split("</figcaption>")[0];
  expect(caption.includes("<code>ichor</code>")).toBe(false);
  for (const command of ["ichor scan --verbose", "ichor scan &lt;folder&gt;",
    "ichor scan --json", "ichor clean --verbose", "ichor --help", "ichor --version"]) {
    expect(caption.includes(`<code>${command}</code>`)).toBe(true);
  }
  expect(caption).not.toMatch(/--deep|ichor plan/);
});

test("the page introduces ichor and approval before the simulated drive", () => {
  const html = renderToStaticMarkup(<Home />);
  const intro = html.split("<figure")[0];
  expect(intro).toContain("<h1>ichor</h1>");
  expect(intro).toContain("Mac");
  expect(intro).toContain("Terminal");
  expect(intro).toMatch(/approv.*Trash/);
  expect(intro).not.toContain("60 GB");
});

test("the header offers a copyable command after the intro without a compatibility note", () => {
  const header = renderToStaticMarkup(<Home />).split("</header>")[0];
  expect(header).toContain('aria-label="Installation"');
  expect(header.indexOf("Installation")).toBeGreaterThan(header.indexOf("</p>"));
  expect(header).not.toMatch(/Apple silicon|Coming soon/);
  expect(header).toContain(">copy</button>");
  if (!process.env.ICHOR_INSTALL_COMMAND?.trim()) {
    expect(header).toContain("curl -fsSL https://ichor.deewkr.world/install.sh");
  }
});

test("safety explains a partial cleanup after the commands without promising automatic completion", () => {
  const html = renderToStaticMarkup(<Home />);
  const safety = html.split("</figure>")[1];
  expect(safety).toContain("Safety by design");
  expect(safety).toContain("journal");
  expect(safety).toContain("30 days");
  expect(safety).toContain("without overwriting");
  expect(safety.match(/data-recovery-file/g)).toHaveLength(3);
  expect(safety).toContain("1 in Trash");
  expect(safety).toContain("2 on disk");
  expect(safety).toContain("data-power-cable");
  expect(safety).toContain("data-power-block");
  expect(safety.match(/data-journal-row/g)).toHaveLength(3);
});

import { recoveryFrame } from "./app/_components/recovery-demo";

test("a power cut goes dark, and the file in mid-air falls back to the disk", () => {
  const before = recoveryFrame(3400);
  expect([before.first, before.dark, before.gap]).toEqual([1, false, 0]);
  expect(before.second).toBeGreaterThan(0.3);
  const cut = recoveryFrame(4000);
  expect([cut.dark, cut.gap, cut.first]).toEqual([true, 1, 1]);
  expect(cut.second).toBeCloseTo(0.5);
  const night = recoveryFrame(5200);
  expect([night.dark, night.first, night.second]).toEqual([true, 1, 0]);
  // The journal still says the second move was under way.
  expect(night.rows[1]).toEqual({ at: 0.5, verified: false });
});

test("after the restart each journal row is checked against its own file", () => {
  expect(recoveryFrame(6200)).toMatchObject({ dark: false, gap: 0, checking: -1 });
  expect(recoveryFrame(6500)).toMatchObject({ checking: 0 });
  expect(recoveryFrame(7200)).toMatchObject({ checking: 1 });
  expect(recoveryFrame(7900)).toMatchObject({ checking: 2 });
  const checked = recoveryFrame(8600);
  expect(checked.checking).toBe(-1);
  expect(checked.rows).toEqual([
    { at: 1, verified: true }, { at: 0, verified: true }, { at: 0, verified: true },
  ]);
  expect([checked.first, checked.second]).toEqual([1, 0]);
});

test("the story ends with undo putting every file back where the loop starts", () => {
  expect(recoveryFrame(10500).status).toBe("ichor undo");
  const end = recoveryFrame(12000);
  expect([end.first, end.second]).toEqual([0, 0]);
  expect(end.rows.every(row => row.at === 0 && row.verified)).toBe(true);
  const start = recoveryFrame(0);
  expect([start.first, start.second, start.gap]).toEqual([0, 0, 0]);
});

test("the agent section follows safety and offers the skill instead of a prompt", () => {
  const html = renderToStaticMarkup(<Home />);
  expect(html.indexOf("Works with your agent")).toBeGreaterThan(html.indexOf("Safety by design"));
  const agent = html.split("Works with your agent")[1].split("</section>")[0];
  expect(agent).toContain("npx skills add deewakar-k/ichor</code>");
  expect(agent).toContain(">copy</button>");
  expect(agent).toContain('<a href="https://github.com/deewakar-k/ichor/blob/main/skills/ichor/SKILL.md" target="_blank" rel="noopener noreferrer">ichor skill</a>');
  expect(html).not.toMatch(/Copy prompt|View prompt|agent-prompt/);
});

test("the agent handoff emphasizes who runs cleanup and the footer links back to the guide", () => {
  const html = renderToStaticMarkup(<Home />);
  expect(html).toContain("<strong>You run the cleanup yourself.</strong>");
  expect(html).toContain('id="commands"');
  const footer = html.split("</main>")[1];
  expect(footer).toContain("<footer");
  expect(footer).toContain('href="#commands"');
  expect(footer).toContain("ichor");
});

test("the header links to X, then GitHub, each in a new tab", () => {
  const header = renderToStaticMarkup(<Home />).split("</header>")[0];
  const links = [...header.matchAll(/<a [^>]*>/g)].map(([tag]) => tag);
  expect(links).toHaveLength(2);
  expect(links[0]).toContain('href="https://x.com/deewakar01"');
  expect(links[1]).toContain('href="https://github.com/deewakar-k/ichor"');
  expect(links[0]).toMatch(/aria-label="[^"]*X[^"]*"/);
  expect(links[1]).toMatch(/aria-label="[^"]*GitHub[^"]*"/);
  for (const link of links) {
    expect(link).toContain('target="_blank"');
    expect(link).toContain('rel="noopener noreferrer"');
  }
});

import { metadata } from "./app/layout";

test("the page names its public address", () => {
  expect(metadata.metadataBase?.href).toBe("https://ichor.deewkr.world/");
  expect(metadata.alternates?.canonical).toBe("/");
});

test("a small light sits in front of the title, and screen readers skip it", () => {
  const title = renderToStaticMarkup(<Home />).split("</header>")[0].split("<nav")[0];
  expect(title).toMatch(/<svg [^>]*class="light".*<\/svg><h1>ichor<\/h1>/);
  expect(title).toMatch(/<svg [^>]*aria-hidden="true"/);
});

test("the light is drawn from its saved settings alone", () => {
  const draw = (change) => renderToStaticMarkup(<Light config={{ ...light, ...change }} />);
  expect(draw()).toContain("<svg");
  expect(draw()).toBe(draw());
  expect(draw({ seed: 8 })).not.toBe(draw({ seed: 9 }));
  for (const { key, min, max } of knobs) {
    expect(draw({ [key]: min })).not.toBe(draw({ [key]: max }));
    for (const shape of ["drop", "lamp", "bead"]) {
      for (const value of [min, max]) expect(draw({ shape, [key]: value })).not.toMatch(/NaN|undefined/);
    }
  }
});
