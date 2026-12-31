// Draws the drop as the site's icons, and with the name as the picture for shared links.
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

// The title from globals.css, larger, with a smaller gap. The light falls on the letters the same way.
const font = Buffer.from(await Bun.file(`${import.meta.dir}/../public/fonts/OpenMono-Regular.woff2`).arrayBuffer());
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(`<style>
  @font-face { font-family: OpenMono; src: url(data:font/woff2;base64,${font.toString("base64")}); }
  body { margin: 0; height: 100vh; display: grid; place-items: center; background: #131313; }
  div { display: flex; align-items: center; font: 200px/1.44 OpenMono; letter-spacing: -0.025em; }
  svg { width: 1.5556em; height: 1.5556em; margin: 0 -0.24em 0 -0.5em; translate: 0 -0.039em; overflow: visible; }
  h1 { position: relative; margin: 0; font: inherit; }
  span { display: block; color: transparent; background-clip: text;
    background-image: linear-gradient(to right in oklab, #ff4a3d 20%, #e3e1dd 54%); }
  /* The light spills around the letters it reaches. */
  span + span { position: absolute; inset: 0; z-index: -1; filter: blur(22px); opacity: 0.55;
    background-image: linear-gradient(to right, #ff2a20 10%, transparent 50%); }
</style><div>${drop}<h1><span>ichor</span><span>ichor</span></h1></div>`);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: `${import.meta.dir}/../app/opengraph-image.png` });
await browser.close();
