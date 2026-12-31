import { cacheIndex, sectorFrame, stops } from "./scan";

export const commands = [
  ["scan", "See how much space you can reclaim."],
  ["clean", "Send only what you approve to Trash."],
  ["undo", "Restore the last batch before you empty Trash."],
] as const;

export const moreCommands = [
  ["scan <folder>", "Limit this scan to one folder."],
  ["scan --verbose", "See paths and why items were skipped."],
  ["scan --json", "Get scan results for scripts and agents."],
  ["clean --verbose", "Review the detailed list before approving."],
  ["--help", "List commands and exit codes."],
  ["--version", "Check the installed version."],
] as const;

// Lift the cache out when the head reaches the middle finding, then set it down
// in Trash. Undo runs the clock backwards.
const carry = 900;
const height = 32;
export function filePosition(
  t: number,
  cleaning: boolean,
  cacheChanged = false,
) {
  const start = stops[cacheIndex].start;
  const { skipped } = sectorFrame(cacheIndex, t, cleaning, cacheChanged);
  const x = cleaning && !skipped ? Math.max(0, Math.min((t - start) / carry, 1)) : 0;
  const progress = x * x * (3 - 2 * x);
  return {
    x: 134 * progress,
    y: -height * 4 * progress * (1 - progress),
    detected: cleaning || t >= start,
  };
}

// The slab hides the start of the line, so it always leaves from an edge.
export function leaderPath(x: number, y: number) {
  return `M${72 + x} ${116 + y}H150V46H172`;
}

export function shadowOpacity(y: number) {
  return 0.75 + (0.5 * y) / height;
}

// Corners of a box on the trays' tilted grid, centered on the disk tray.
function point(u: number, v: number, up: number) {
  return `${(72 + 0.89 * u + 0.89 * v).toFixed(2)} ${(123 - 0.405 * u + 0.405 * v - up).toFixed(2)}`;
}
function box([u, v]: number[], [w, d]: number[], [bottom, top]: number[]) {
  const [left, right, back, front] = [u, u + w, v, v + d];
  return {
    top: `M${point(left, back, top)}L${point(right, back, top)}L${point(right, front, top)}L${point(left, front, top)}Z`,
    left: `M${point(left, back, top)}L${point(left, front, top)}L${point(left, front, bottom)}L${point(left, back, bottom)}Z`,
    front: `M${point(left, front, top)}L${point(right, front, top)}L${point(right, front, bottom)}L${point(left, front, bottom)}Z`,
  };
}

const slab = box([-26, -17], [52, 34], [0, 5]);
const blocks = Array.from({ length: 12 }, (_, i) =>
  // Far blocks first, so nearer ones overlap them.
  box([18 - (i % 6) * 8.4, i < 6 ? -14 : 1.5], [6, 12.5], [5, 9.5]),
);

function Cache() {
  return (
    <>
      <path
        data-cache-shadow=""
        className="cache-shadow"
        opacity={shadowOpacity(0)}
        d={box([-28, -17], [54, 38], [0, 0]).top}
      />
      <g data-cache="" strokeWidth=".6">
        <g data-cache-base="" stroke="var(--crimson)">
          <path fill="#2b1016" d={slab.left} />
          <path fill="#3a141d" d={slab.front} />
          <path fill="#261418" d={slab.top} />
        </g>
        {blocks.map((block, i) => (
          <g key={i} data-block="" stroke="none">
            <path fill="#5c1522" d={block.left} />
            <path fill="#8f1a2c" d={block.front} />
            <path fill="var(--crimson)" stroke="var(--bright)" strokeWidth=".4" d={block.top} />
          </g>
        ))}
      </g>
    </>
  );
}

export function Tray({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <path fill="#181818" d="M0 126l58 -26 46 20v10l-58 27-46-21z" />
      <path fill="#202020" d="M0 126l58 -26 46 20-58 27z" />
      <path d="M46 147v10M5 131l36 16m10-1 48-22" stroke="#494949" />
      <path
        d="M12 126l46-21 34 15-46 21z"
        strokeDasharray="2 3"
        stroke="#626262"
      />
    </g>
  );
}

export function FileDetail({ status }: { status: string }) {
  return (
    <svg
      className="file-detail"
      viewBox="0 0 278 195"
      aria-hidden="true"
      fill="none"
      stroke="#818181"
      strokeLinejoin="round"
      strokeWidth=".85"
    >
      <Tray x={20} />
      <Tray x={154} />
      <path data-cache-leader="" d={leaderPath(0, 0)} />
      <Cache />
      <g data-note="">
        <path
          d="M20 81v42m104-48v42M66 102v42"
          strokeDasharray="2 4"
          stroke="#616161"
        />
        <g transform="translate(20 -49)">
          <path
            fill="#222"
            stroke="#ccc"
            d="M0 126l58-26 46 20v5l-58 27-46-21z"
          />
          <path fill="#191919" stroke="#ccc" d="M0 126l58-26 46 20-58 27z" />
          <path
            d="M46 147v5m-24-26 35-16 23 10-35 16zM34 125l21-10m-16 12 22-10m-16 12 13-6"
            stroke="#aaa"
          />
        </g>
        <path d="M76 57V32H54" />
        <circle cx="76" cy="57" r="2" fill="#ccc" stroke="none" />
      </g>
      <g
        fill="var(--fg)"
        stroke="none"
        fontSize="12"
      >
        <text x="20" y="24">
          notes.md
        </text>
        <text x="150" y="39" data-cache-name="">
          npm cache
        </text>
        <g fill="var(--sage)" fontSize="10">
          <text x="20" y="12">Protected</text>
          <text x="150" y="12">
            {status}
          </text>
          <text x="150" y="25" fontSize="12" fill={status === "Freed" ? "var(--sage)" : "var(--fg-bright)"}>
            <tspan data-gb="">0.0</tspan> GB
          </text>
        </g>
        <g textAnchor="middle" fill="#aaa" fontSize="11">
          <text x="72" y="178">
            Disk
          </text>
          <text x="206" y="178">
            Trash
          </text>
        </g>
      </g>
    </svg>
  );
}
