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
    // The drop is also the icon of the tab and of an iPhone home screen.
    for (const rel of ["icon", "apple-touch-icon"]) {
      const links = page.locator(`link[rel="${rel}"]`);
      assert.equal(await links.count(), 1, rel);
      const icon = await page.request.get(new URL(await links.getAttribute("href"), url).href);
      assert.equal(icon.headers()["content-type"], "image/png");
    }
    // A shared link shows the lit name.
    const meta = (name) => page.locator(`meta[property="${name}"], meta[name="${name}"]`).getAttribute("content");
    const card = await page.request.get(new URL(new URL(await meta("og:image")).pathname, url).href);
    assert.equal(card.headers()["content-type"], "image/png");
    assert.deepEqual([await meta("og:image:width"), await meta("og:image:height"), await meta("twitter:card")],
      ["1200", "630", "summary_large_image"]);
    assert.equal(await meta("og:title"), "ichor");
    assert.equal(await meta("og:description"), "Make room on your Mac from Terminal.");
    assert.ok(await meta("og:image:alt"));
    // The drop lights the name: red beside it, the normal color at the far end.
    const name = await page.locator(".site-title h1").evaluate(el => {
      const style = getComputedStyle(el);
      return { clip: style.backgroundClip, lit: style.backgroundImage.includes("linear-gradient") };
    });
    assert.deepEqual(name, { clip: "text", lit: true });
    // The drop flickers and the name with it. With reduced motion, both stay lit.
    const flicker = await page.evaluate(() => {
      const [animation] = document.querySelector(".site-title").getAnimations();
      const look = (time) => {
        if (animation) { animation.pause(); animation.currentTime = time; }
        return [getComputedStyle(document.querySelector(".light")).opacity,
          getComputedStyle(document.querySelector(".site-title h1")).backgroundImage];
      };
      const lit = look(0);
      const dim = look(0.63 * 3600);
      animation?.play();
      return { drop: Number(dim[0]) < Number(lit[0]), name: dim[1] !== lit[1], lit: lit[0] };
    });
    const moves = width === 1200;
    assert.deepEqual(flicker, { drop: moves, name: moves, lit: "1" });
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
