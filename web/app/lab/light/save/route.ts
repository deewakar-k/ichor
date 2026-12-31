import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { knobs, shapes, type LightConfig } from "../../../light";

/** On the developer's own machine, saving a light puts it on the home page. */
export async function POST(request: Request) {
  if (process.env.NODE_ENV !== "development") return new Response(null, { status: 404 });
  const sent = (await request.json()) as LightConfig;
  const config = Object.fromEntries([
    ["shape", sent.shape],
    ["seed", sent.seed],
    ...knobs.map(({ key }) => [key, sent[key]]),
  ]);
  if (!(sent.shape in shapes) || !Object.values(config).slice(1).every(Number.isFinite)) {
    return new Response(null, { status: 400 });
  }
  await writeFile(join(process.cwd(), "app/light.json"), JSON.stringify(config, null, 2) + "\n");
  return new Response("app/light.json");
}
