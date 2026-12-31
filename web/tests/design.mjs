import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch();
const url = process.env.WEB_TEST_URL || "http://localhost:3000";

try {
  for (const width of [320, 390, 1200]) {
    const page = await browser.newPage({
      viewport: { width, height: 900 },
      reducedMotion: width === 1200 ? "no-preference" : "reduce",
    });
    await page.goto(url);
    await page.locator("summary").click();
    await page.evaluate(() => document.fonts.ready);
    const layout = await page.evaluate(() => {
      const rect = (selector) => document.querySelector(selector).getBoundingClientRect();
      const text = document.querySelectorAll("h1,p,code,li span,summary,svg text,svg tspan,button,small,header span");
      return {
        aligned: Math.abs(rect("header").left - rect("figcaption").left) < 1,
        width: rect("header").width,
        overflow: document.documentElement.scrollWidth > innerWidth,
        mono: document.fonts.check("15px OpenMono") &&
          [...document.fonts].some(f => f.family === "OpenMono" && f.status === "loaded") &&
          [...text].every(el => getComputedStyle(el).fontFamily.startsWith("OpenMono")),
        static: [...text].every(el => getComputedStyle(el).animationName === "none" &&
          getComputedStyle(el).transitionDuration === "0s"),
      };
    });
    assert.deepEqual(layout, {
      aligned: true, width: Math.min(496, width - 32),
      overflow: false, mono: true, static: true,
    });
    const chips = await page.locator("header p code, .safety code").evaluateAll(nodes =>
      nodes.map(el => {
        const style = getComputedStyle(el);
        return {
          text: el.textContent,
          filled: style.backgroundColor !== "rgba(0, 0, 0, 0)" &&
            style.backgroundColor !== getComputedStyle(document.body).backgroundColor,
          bordered: style.borderTopStyle === "solid" && parseFloat(style.borderTopWidth) > 0,
          oneLine: el.getClientRects().length === 1,
        };
      }));
    assert.deepEqual(chips, ["ichor", "ichor undo"].map(text =>
      ({ text, filled: true, bordered: true, oneLine: true })));
    // Commands stay on one line and fade before the copy button. Scrolling reaches the end.
    const boxes = await page.locator(".command-box").evaluateAll(nodes => nodes.map(box => {
      const code = box.querySelector("code");
      const button = box.querySelector("button").getBoundingClientRect();
      const inside = box.getBoundingClientRect();
      const range = document.createRange();
      range.selectNodeContents(code);
      code.scrollLeft = code.scrollWidth;
      const fade = parseFloat(getComputedStyle(code).paddingRight);
      const end = range.getBoundingClientRect().right;
      code.scrollLeft = 0;
      return {
        oneLine: range.getClientRects().length === 1,
        fades: fade >= 24 && getComputedStyle(code).maskImage.includes("linear-gradient"),
        endReadable: end <= code.getBoundingClientRect().right - fade + 1,
        buttonClear: code.getBoundingClientRect().right <= button.left && button.right <= inside.right,
      };
    }));
    assert.deepEqual(boxes, boxes.map(() =>
      ({ oneLine: true, fades: true, endReadable: true, buttonClear: true })));
    assert.equal(boxes.length, 2);
    assert.deepEqual(await page.locator("ol code").allTextContents(),
      ["ichor scan", "ichor clean", "ichor undo"]);
    await page.locator("summary").click();
    await page.locator(".hard-drive").scrollIntoViewIfNeeded();
    if (width < 1200) {
      await page.waitForSelector('[data-phase="complete"]', { timeout: 2500 });
      assert.equal(await page.locator("ol [aria-current]").count(), 0);
    } else {
      for (const [phase, command] of [
        ["scanning", "scan"], ["cleaning", "clean"], ["freed", null], ["undoing", "undo"],
      ]) {
        await page.waitForSelector(`[data-phase="${phase}"]`, { timeout: 20000 });
        const active = await page.locator("ol code").evaluateAll(nodes =>
          nodes.filter(el => getComputedStyle(el).color !== getComputedStyle(el.nextElementSibling).color)
            .map(el => el.textContent));
        assert.deepEqual(active, command ? [`ichor ${command}`] : []);
      }
    }
    console.log(`Passed at ${width}px`);
    await page.close();
  }
} finally {
  await browser.close();
}
