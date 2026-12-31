"use client";

import { useEffect, useRef, useState } from "react";
import { Tray } from "../file-detail";

// One story, in milliseconds. A file moves, the power is cut during the next
// move, the restart checks every file, then undo puts back what had moved.
const cycle = 13500;
const cut = 3500;
const powerBack = 5900;
const checks = [6300, 7000, 7700];
const checked = 8400;
const undo = 9800;

// Nothing moves in these spans, so the drawing doesn't need to change.
const stills = [
  [0, 700], [2100, 2800], [3750, 4200], [4800, 5600], [powerBack, 6300],
  [6300, 7000], [7300, 7700], [7700, checked], [checked, undo],
  [undo, 10100], [11500, cycle],
];

function ease(t: number, start: number, duration: number) {
  const x = Math.max(0, Math.min((t - start) / duration, 1));
  return x * x * (3 - 2 * x);
}

export function recoveryFrame(t: number) {
  const dark = t >= cut && t < powerBack;
  const first = ease(t, 700, 1400) - ease(t, 10100, 1400);
  const moving = ease(Math.min(t, cut), 2800, 1400);
  // An unfinished move never counted, so the file is still on the disk.
  const second = moving * (1 - ease(t, 4200, 600));
  const checking = t < checked ? checks.findLastIndex(start => t >= start) : -1;
  // The journal can't know how the second move ended until it looks.
  const at = [first, moving * (1 - ease(t, checks[1], 300)), 0];
  return {
    first, second, dark, checking,
    gap: ease(t, cut, 250) - ease(t, 5600, 250),
    rows: at.map((at, i) => ({ at, verified: t >= checks[i] })),
    status: t >= 11500 ? "Everything is back"
      : t >= undo ? "ichor undo"
      : t >= checked ? "Every file accounted for"
      : checking >= 0 ? "Checking each file"
      : t >= powerBack ? "Power back"
      : dark ? "Power cut"
      : "Moving to Trash",
  };
}

function FileBlock({ progress, level, safe, active }: {
  progress: number; level: number; safe: boolean; active: boolean;
}) {
  const x = 68 + 304 * progress;
  const y = 119 - level * (1 - progress) - 58 * 4 * progress * (1 - progress);
  return (
    <g data-recovery-file="" transform={`translate(${x} ${y})`} strokeWidth=".75">
      <path d="M-34 1L4-16L34-3V4L-4 21L-34 8Z" fill="var(--visual)"
        stroke={safe ? "var(--sage)" : "var(--crimson)"} />
      <path d="M-34 1L4-16L34-3L-4 14Z" fill="#261418"
        stroke={safe ? "var(--sage)" : "var(--bright)"} />
      <path d="M-4 14V21" stroke={safe ? "var(--sage)" : "var(--crimson)"} />
      <g transform="matrix(.89 -.405 .89 .405 -26 1)" fill="var(--crimson)" stroke="none">
        {[0, 1, 2, 3, 4].map(i => (
          <path key={i} transform={`translate(${i * 7.5} 0)`} d="M0 0h6v11H0zM0 13h6v11H0z" />
        ))}
      </g>
      {active && (
        <path d="M-34 1L4-16L34-3V4L-4 21L-34 8Z" stroke="var(--sage)" strokeWidth="2.25" />
      )}
    </g>
  );
}

type Row = { at: number; verified: boolean };

// Each row is a small map of one file: left is the disk, right is Trash.
function Journal({ rows, checking }: { rows: Row[]; checking: number }) {
  return (
    <>
    <g transform="matrix(.89 -.405 .89 .405 148 155)">
      {[8, 4, 0].map(y => (
        <path key={y} transform={`translate(${-y * 0.6} ${y * 0.6})`} fill="var(--surface)" d="M0 0H92V70H0Z" />
      ))}
      {rows.map(({ at, verified }, i) => (
        <g key={i} data-journal-row="" transform={`translate(0 ${i * 21 + 7})`}>
          {checking === i && <path d="M3 -3H89V17H3Z" fill="#2b3327" stroke="none" />}
          <path d="M9 2h12v10H9zM51 2h12v10H51z" stroke="#626262" />
          <path d="M23 7H49" strokeDasharray="2 3" stroke="#626262" />
          <path transform={`translate(${42 * at} 0)`} d="M9 2h12v10H9z"
            fill={at === 0 || at === 1 ? "var(--crimson)" : "var(--visual)"} stroke="var(--bright)" />
        </g>
      ))}
    </g>
    {/* Drawn outside the tilted page so the ticks stay upright. */}
    {rows.map(({ verified }, i) => verified && (
      <path key={i} transform={`translate(${229 + i * 18.69} ${129.5 + i * 8.505})`}
        d="M-4.5 0L-1.5 3.5L4.5 -4" stroke="var(--sage)" strokeWidth="1.75" />
    ))}
    </>
  );
}

// A small block on the same tilted grid as the trays. The cable runs along `v`.
function Block({ v, length, width, height }: {
  v: number; length: number; width: number; height: number;
}) {
  const at = (u: number, along: number, up: number) =>
    `${(0.89 * (u + along)).toFixed(2)} ${(0.405 * (along - u) - up).toFixed(2)}`;
  const u = width / 2;
  const end = v + length;
  return (
    <g fill="var(--surface)">
      <path d={`M${at(-u, v, height)}L${at(-u, end, height)}V${at(-u, end, 0).split(" ")[1]}L${at(-u, v, 0)}Z`} />
      <path d={`M${at(-u, end, height)}L${at(u, end, height)}L${at(u, end, 0)}L${at(-u, end, 0)}Z`} />
      <path fill="#202020" d={`M${at(-u, v, height)}L${at(u, v, height)}L${at(u, end, height)}L${at(-u, end, height)}Z`} />
    </g>
  );
}

function PowerCable({ gap, dark }: { gap: number; dark: boolean }) {
  const plug = 74 - 26 * gap;
  return (
    <g data-power-cable="" transform="translate(76 151)" stroke={dark ? "var(--bright)" : "#a0a0a0"}>
      <path d={`M0 0L${0.89 * plug} ${0.405 * plug}`} strokeWidth="1.25" />
      <g transform="translate(0 3)">
        <path transform={`translate(${0.89 * (plug + 12)} ${0.405 * (plug + 12) - 4})`}
          d="M-2.5 1.2L5 4.6M2.5 -1.2L10 2.2" strokeWidth="1.25" />
        <Block v={plug} length={12} width={11} height={7} />
        <g data-power-block="">
          <Block v={92} length={20} width={24} height={11} />
          <path transform="translate(90.8 30.3)" stroke="none"
            fill={dark ? "var(--bright)" : "var(--fg)"} d="M1.5 -6L-4 1H-.5L-1.5 6L4 -1H.5Z" />
        </g>
      </g>
    </g>
  );
}

export default function RecoveryDemo() {
  const svg = useRef<SVGSVGElement>(null);
  const [time, setTime] = useState(checked);

  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let frame = 0;
    let elapsed = 0;
    function sync() {
      cancelAnimationFrame(frame);
      if (motion.matches) {
        setTime(checked);
        return;
      }
      if (!visible || document.hidden) return;
      const start = performance.now() - elapsed;
      function tick(now: number) {
        elapsed = Math.max(0, now - start) % cycle;
        const still = stills.find(([from, to]) => elapsed >= from && elapsed < to);
        setTime(still ? still[0] : elapsed);
        frame = requestAnimationFrame(tick);
      }
      frame = requestAnimationFrame(tick);
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= 0.5;
      sync();
    }, { threshold: 0.5 });
    observer.observe(svg.current!);
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  const { first, second, dark, gap, checking, rows, status } = recoveryFrame(time);
  const result = time >= checked && time < undo;
  const restored = time >= 11500;
  // Bottom to top, so the pile overlaps correctly.
  const files = [
    { row: 2, progress: 0, level: 0 },
    { row: 1, progress: second, level: 12 },
    { row: 0, progress: first, level: 24 },
  ];
  return (
    <svg ref={svg} className="recovery" viewBox="0 0 440 216" role="img"
      aria-label="Simulated power cut during a cleanup. One file had reached Trash and two were still on disk. After the restart, ichor checks each file against its journal, and undo puts the moved file back."
      fill="none" stroke="#818181" strokeWidth=".85" strokeLinejoin="round">
      <g opacity={dark ? 0.38 : 1}>
        <Tray x={16} />
        <Tray x={320} />
        <path d="M68 100Q220 -36 372 100" strokeDasharray="3 5" stroke="#626262" />
        {files.map(({ row, progress, level }) => (
          <FileBlock key={row} progress={progress} level={level}
            safe={rows[row].verified} active={checking === row} />
        ))}
      </g>
      <PowerCable gap={gap} dark={dark} />
      <Journal rows={rows} checking={checking} />
      <g textAnchor="middle" stroke="none" fontSize="12" fill="var(--stone)">
        <text x="220" y="15" fill={dark ? "var(--bright)" : result || restored ? "var(--sage)" : "var(--fg)"}>{status}</text>
        <text x="68" y="182">{result ? "2 on disk" : restored ? "3 on disk" : "Disk"}</text>
        <text x="238" y="204" fill={dark || checking >= 0 ? "var(--fg-bright)" : "var(--stone)"}>Journal</text>
        <text x="372" y="182">{result ? "1 in Trash" : "Trash"}</text>
      </g>
    </svg>
  );
}
