// Draws the drop in front of the title as the site's icons.
import { chromium } from "playwright";
import { renderToStaticMarkup } from "react-dom/server";
import Light from "../app/light";
import light from "../app/light.json";

const drop = renderToStaticMarkup(<Light config={light} />);
// The glow ends before the edge, or a light tab shows it as a square.
const fade = "mask:radial-gradient(closest-side,#000 84%,transparent)";
const browser = await chromium.launch();
// `view` is how much of the 64-unit drawing the icon shows, around the drop.
for (const { file, size, view, background } of [
  { file: "icon.png", size: 96, view: 33, background: "transparent" },
  // iPhones fill see-through parts with black, so this one has the page's color.
  { file: "apple-icon.png", size: 180, view: 50, background: "#131313" },
]) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  const box = `viewBox="${32 - view / 2} ${33 - view / 2} ${view} ${view}"`;
  await page.setContent(
    `<style>body{margin:0;background:${background}}svg{display:block;width:100vw;height:100vh;${fade}}</style>` +
      drop.replace('viewBox="0 0 64 64"', box),
  );
  await page.screenshot({ path: `${import.meta.dir}/../app/${file}`, omitBackground: true });
  await page.close();
}
await browser.close();
