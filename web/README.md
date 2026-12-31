# ichor

Run `bun install` and `bun run dev` from this directory. Open http://localhost:3000.

The homepage is `app/page.tsx`. `bun test` checks the page, and `bun run test:design` checks the layout against the running site.

The light in front of the title is drawn by `app/light.tsx` from `app/light.json`. Try others at `/lab/light`: while developing, save writes the file. The live site doesn't have that page. After changing it, `bun run icons` draws the icons and the picture for shared links again.
