import rows from "./rows.json";

// SVG projection and mounts shared with the drawing.
const [a, b, c, d] = [0.89, -0.287, 0.456, 0.56];
const [px, py] = [701, 15];
const [cx, cy] = [345.4, 95.4];
export const plane = `matrix(${a} ${b} ${c} ${d} 0 0)`;
export const pivot = `translate(${px} ${py})`;
export const platter = `translate(${cx} ${cy})`;

// Each stop holds the head still while a sector passes. Times are in ms.
export const duration = 3900;
const ramp = 600;
const speed = 720 / (duration - ramp);
export const stops = [
  { start: 740, angle: 37, sweep: 48 },
  { start: 1400, angle: 30, sweep: 65 },
  { start: 2550, angle: 22, sweep: 52 },
];

export function spin(t: number): number {
  if (t < ramp) return (speed * t * t) / (2 * ramp);
  if (t > duration - ramp) return 720 - spin(duration - t);
  return speed * (t - ramp / 2);
}

function ease(t: number) {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
}

export function armAngle(t: number) {
  let angle = 40;
  let from = 170;
  for (const stop of stops) {
    if (t < stop.start) {
      return (
        angle + (stop.angle - angle) * ease((t - from) / (stop.start - from))
      );
    }
    angle = stop.angle;
    from = stop.start + stop.sweep / speed;
  }
  return angle + (40 - angle) * ease((t - from) / (3580 - from));
}

// Invert the SVG projection to locate the read head on the disk.
function headPosition(angle: number) {
  const radians = (angle * Math.PI) / 180;
  const dx = px - cx,
    dy = py - cy;
  const det = a * d - b * c;
  const x = (d * dx - c * dy) / det - 326.5 * Math.cos(radians);
  const y = (a * dy - b * dx) / det - 326.5 * Math.sin(radians);
  const radius = Math.hypot(x, y);
  return { radius, angle: (Math.atan2(y, x) * 180) / Math.PI };
}

export function scanLight(t: number) {
  return {
    ...headPosition(armAngle(t)),
    opacity: ease(t / 360) * ease((duration - t) / 680),
  };
}

function makeSectors() {
  // Use the same seeded brightness sequence as the selected preview.
  let seed = rows.seed;
  function brightness() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return 0.5 + 0.5 * (seed / 4294967296);
  }
  return stops.map(({ start, angle, sweep }) => {
    const head = headPosition(angle);
    const radius = head.radius;
    const offset = ((head.angle - spin(start)) * Math.PI) / 180;
    const length = (radius * sweep * Math.PI) / 180;
    const count = Math.round((rows.density * length) / 123);
    const step = length / count;
    const blocks = Array.from({ length: count }, (_, i) => {
      const theta = offset - ((i + 0.5) * sweep * Math.PI) / (180 * count);
      return {
        transform: `rotate(${((theta * 180) / Math.PI).toFixed(3)}) translate(${radius.toFixed(3)} 0) rotate(90)`,
        inner: brightness(),
        outer: brightness(),
      };
    });
    return {
      blocks,
      step: Number(step.toFixed(3)),
      height: rows.size * 0.62,
      remaining: (t: number) =>
        1 - Math.max(0, Math.min(1, ((t - start) * speed) / sweep)),
    };
  });
}
export const sectors = makeSectors();

// Reveal a pair as it passes the slider, then clear it in the same direction.
export function pairOpacity(
  progress: number,
  index: number,
  count: number,
  cleaning: boolean,
) {
  const passed = Math.max(0, Math.min(1, progress * count - index));
  return cleaning ? 1 - passed : passed;
}
export const cacheIndex = 1;

export function sectorFrame(
  index: number,
  t: number,
  cleaning: boolean,
  cacheChanged = false,
) {
  const skipped = cleaning && cacheChanged && index === cacheIndex;
  const remaining = skipped ? 1 : sectors[index].remaining(t);
  const offset = cleaning ? remaining - 1 : remaining;
  return {
    offset,
    skipped,
    visible: Math.abs(offset) < 1,
    location: cleaning && remaining === 0 ? "trash" : "disk",
  };
}

// Simulated GB per highlighted area, in read-head order.
const sizes = [14.6, 26.8, 18.6];

export function storageGB(t: number, reversing: boolean) {
  return sectors.reduce((sum, sector, i) => {
    const remaining = sector.remaining(t);
    return sum + sizes[i] * (reversing ? remaining : 1 - remaining);
  }, 0);
}
