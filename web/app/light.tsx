import { useId } from "react";

export type LightConfig = {
  shape: string;
  seed: number;
  hue: number;
  heat: number;
  edge: number;
  glow: number;
  glint: number;
  drift: number;
};

type Knob = { key: Exclude<keyof LightConfig, "shape" | "seed">; label: string; min: number; max: number; step: number };

export const knobs: Knob[] = [
  { key: "hue", label: "blood to gold", min: 25, max: 95, step: 1 },
  { key: "heat", label: "heat", min: 0.1, max: 1, step: 0.01 },
  { key: "edge", label: "dark edge", min: 0, max: 1, step: 0.01 },
  { key: "glow", label: "glow", min: 0, max: 1, step: 0.01 },
  { key: "glint", label: "glints", min: 0, max: 1, step: 0.01 },
  { key: "drift", label: "difference", min: 0, max: 1, step: 0.01 },
];

/** Outlines in a 64-unit square. */
export const shapes: Record<string, string> = {
  drop: "M30.6 20.2Q32 18.4 33.4 20.2C36.6 24.6 42.5 30.2 42.5 36.5A10.5 10.5 0 0 1 21.5 36.5C21.5 30.2 27.4 24.6 30.6 20.2Z",
  lamp: "M20 24H44A2.5 2.5 0 0 1 46.5 26.5V37.5A2.5 2.5 0 0 1 44 40H20A2.5 2.5 0 0 1 17.5 37.5V26.5A2.5 2.5 0 0 1 20 24Z",
  bead: "M32 22A10 10 0 0 1 32 42A10 10 0 0 1 32 22Z",
};

/** Center and reach of each shape, and where its two glints sit. */
const bounds: Record<string, { y: number; rx: number; ry: number; top: number; bottom: number }> = {
  drop: { y: 36, rx: 11, ry: 13.5, top: 29, bottom: 45 },
  lamp: { y: 32, rx: 15, ry: 9, top: 26, bottom: 38 },
  bead: { y: 32, rx: 10.5, ry: 10.5, top: 24, bottom: 40 },
};

/** The same seed always gives the same numbers (mulberry32). */
function randomFrom(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const round = (n: number) => Math.round(n * 100) / 100;
const color = (l: number, c: number, h: number) => `oklch(${round(l)} ${round(c)} ${round(h)})`;

/**
 * A pilot lamp filled with ichor: white-hot in the middle, blood red or
 * gold around it, and darker where the glass is thickest. Only `config` decides how it looks.
 */
export default function Light({ config, className }: { config: LightConfig; className?: string }) {
  const id = useId();
  const { hue, heat, edge, glow, glint, drift } = config;
  const outline = shapes[config.shape] ?? shapes.drop;
  const { y, rx, ry, top, bottom } = bounds[config.shape] ?? bounds.drop;
  const random = randomFrom(config.seed);
  const stray = (reach: number) => (random() - 0.5) * 2 * reach * drift;

  const x = round(32 + stray(rx * 0.45));
  const coreY = round(y + stray(ry * 0.3));
  const h = hue + stray(10);
  const topX = round(32 + stray(rx * 0.6));
  const bottomX = round(32 + stray(rx * 0.6));
  // Red glows deeper than gold: darker, with more color in it.
  const gold = Math.min(1, Math.max(0, (h - 25) / 45));
  const blood = h + (22 - h) * 0.75;
  const squash = `translate(${x} ${coreY}) scale(${rx * 1.15} ${ry * 1.15})`;
  const ref = (name: string) => `url(#${id}${name})`;

  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <radialGradient id={`${id}ichor`} gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform={squash}>
          <stop offset="0" stopColor={color(0.96 + gold * 0.03, 0.05 - gold * 0.02, h + 20)} />
          <stop offset={round(0.08 + heat * 0.2)} stopColor={color(0.78 + gold * 0.16, 0.16 - gold * 0.03, h + gold * 18)} />
          <stop offset={round(0.25 + heat * 0.35)} stopColor={color(0.62 + gold * 0.18, 0.24 - gold * 0.07, h)} />
          <stop offset="1" stopColor={color(0.52 + gold * 0.1 - edge * 0.2, 0.19, h + (blood - h) * (0.4 + edge * 0.6))} />
        </radialGradient>
        {[["top", topX, top], ["bottom", bottomX, bottom]].map(([name, cx, cy]) => (
          <radialGradient key={name} id={`${id}${name}`} gradientUnits="userSpaceOnUse" cx={cx} cy={cy} r={round(rx * 0.7)}>
            <stop offset="0" stopColor="#fff" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
        ))}
        <filter id={`${id}near`} x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="2" /></filter>
        <filter id={`${id}far`} x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="6" /></filter>
        <clipPath id={`${id}glass`}><path d={outline} /></clipPath>
      </defs>
      <path d={outline} fill={color(0.58 + gold * 0.08, 0.23 - gold * 0.03, h - gold * 12)} filter={ref("far")} opacity={round(glow * 0.9)} />
      <path d={outline} fill={color(0.62 + gold * 0.12, 0.24 - gold * 0.06, h)} filter={ref("near")} opacity={round(glow * 0.7)} />
      <path d={outline} fill={ref("ichor")} />
      <g clipPath={ref("glass")}>
        <path d={outline} fill="none" stroke={color(0.36, 0.14, blood)} strokeWidth="4" opacity={round(edge * 0.55)} />
        <path d={outline} fill="none" stroke={color(0.3, 0.12, 22)} strokeWidth="1.5" opacity={round(edge * 0.7)} />
      </g>
      <g transform={`translate(32 ${y}) scale(.74) translate(-32 ${-y})`} fill="none" strokeWidth="1.4" strokeLinecap="round">
        <path d={outline} stroke={ref("top")} opacity={round(glint)} />
        <path d={outline} stroke={ref("bottom")} opacity={round(glint * 0.7)} />
      </g>
    </svg>
  );
}
