"use client";

import {
  FileDetail,
  filePosition,
  leaderPath,
  shadowOpacity,
  commands,
  moreCommands,
} from "./file-detail";
import {
  plane,
  pivot,
  platter,
  armAngle,
  duration,
  sectors,
  sectorFrame,
  scanLight,
  storageGB,
  pairOpacity,
  spin,
} from "./scan";
import {
  useEffect,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type Ref,
  type ReactNode,
} from "react";

const paper = "var(--drive-top)";
const high = "var(--drive-high)";
const low = "var(--drive-low)";
const deep = "var(--drive-deep)";
const ink = "currentColor";
const shift = (x: number, y: number) => `translate(${x} ${y})`;
const rotate = (degrees: number) => `rotate(${degrees})`;

function repeat(count: number, draw: (i: number) => ReactNode) {
  return Array.from({ length: count }, (_, i) => <g key={i}>{draw(i)}</g>);
}

function Screw({ x, y, r = 9 }: { x: number; y: number; r?: number }) {
  return (
    <g transform={shift(x, y)}>
      <circle r={r} />
      <circle r={r * 0.74} stroke={low} />
      <path
        fill={high}
        transform={`scale(${r / 10})`}
        d="M-4 0l2-3.46h4L4 0l-2 3.46h-4Z"
      />
    </g>
  );
}

// A turned rim in screen space. The upper face hides the back of the skirt.
function Rim({ r, h }: { r: number; h: number }) {
  return (
    <g>
      <path
        fill="var(--drive-rim)"
        d={`M${-r} 0v${h}a${r} ${r * 0.629} 0 0 0 ${r * 2} 0V0`}
      />
      <ellipse rx={r} ry={r * 0.629} />
    </g>
  );
}

function SideWalls() {
  return (
    <>
      <path
        className="drive-shadow"
        d="M10 12V103L213 363Q228 382 244 377L869 175Q880 171 880 159V70Z"
      />
      <path
        fill="var(--drive-front)"
        d="M5.43 3.22V98Q5.43 104 8.21 107.08L211.98 357.57Q228 377 244.02 371.83L870.58 169.78Q881.17 166 881.17 157V62Z"
      />
      <path
        stroke="none"
        fill="var(--drive-side)"
        d="M6 7V98Q6 104 9 107L212 357V258Z"
      />
      <path
        stroke={low}
        fill="none"
        d="M212 259V358M219 267V365M237 277V373M244 275V372M871 74V169M5.43 91Q5.43 97 8.21 100L212 350.57Q228 370 244 364.83L870.58 162.78Q881.17 159 881.17 150"
      />
      <g fill={deep} transform="matrix(.89 -.287 0 1 228 280)">
        {[135, 370, 605].map((x) => (
          <g key={x} transform={shift(x, 49)}>
            <circle r="11" />
            <circle r="8.5" />
            <path d="M4 -7Q-9 -1 0 8" fill="none" />
          </g>
        ))}
      </g>
      <g
        fill="var(--drive-side)"
        stroke={low}
        transform="matrix(.456 .56 0 1 0 0)"
      >
        {[
          [47, 105],
          [169, 176],
        ].map(([x, w]) => (
          <g key={x} transform={shift(x, 40)}>
            <rect width={w} height="41" rx="4" />
            <path d={`M8 6H${w - 8}V34H8Z M9 23H${w - 9}V30H9Z`} />
            {repeat(Math.floor((w - 24) / 8), (i) => (
              <rect x={13 + i * 8} y="14" width="4" height="9" />
            ))}
          </g>
        ))}
        <rect x="363" y="40" width="69" height="41" rx="4" />
        {repeat(4, (i) => (
          <g transform={shift(372 + i * 15, 49)}>
            <rect width="8" height="6" />
            <rect y="14" width="8" height="6" />
          </g>
        ))}
      </g>
    </>
  );
}

// Inner opening and outer perimeter share the chassis plane.
const well =
  "M410 63 Q423 23 464 23 H650 Q716 23 716 89 V411 Q716 477 650 477 H455 Q423 477 410 437 A240 240 0 1 1 410 63Z";
const outer =
  "M18 0H722Q740 0 740 18V482Q740 500 722 500H18Q0 500 0 482V18Q0 0 18 0Z";

function Bezel() {
  return (
    <g transform={plane}>
      <path stroke={high} fillRule="evenodd" d={outer + well} />
      <rect
        x="4"
        y="4"
        width="732"
        height="492"
        rx="15"
        fill="none"
        stroke={low}
      />
      <path
        d={well}
        fill="none"
        transform="translate(370 250) scale(1.009 1.016) translate(-370 -250)"
      />
      {[
        [17, 17],
        [370, 14],
        [723, 17],
        [727, 250],
        [723, 483],
        [370, 486],
        [17, 483],
        [11, 250],
      ].map(([x, y]) => (
        <Screw key={x + "-" + y} x={x} y={y} r={10} />
      ))}
    </g>
  );
}

const arm = "M-16 -33L-234 -13V13L-16 33ZM-67 -22L-198 -8V8L-67 22Z";
const suspension = "M-214 -11L-318 -6L-329 0L-318 6L-214 11Z";
const bearing = "rotate(40)";

function ScanLight() {
  const band = useId();
  const spot = useId();
  const edge = useId();
  return (
    <g data-sweep="" opacity="0" stroke="none">
      <defs>
        <clipPath id={edge}>
          <circle r="224" />
        </clipPath>
        <radialGradient id={band}>
          <stop offset=".6" stopColor={high} stopOpacity="0" />
          <stop offset=".82" stopColor={high} stopOpacity=".09" />
          <stop offset=".89" stopColor={high} stopOpacity=".21" />
          <stop offset=".94" stopColor={high} stopOpacity=".07" />
          <stop offset="1" stopColor={high} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={spot}>
          <stop stopColor="var(--drive-lit)" stopOpacity=".64" />
          <stop offset=".18" stopColor={high} stopOpacity=".35" />
          <stop offset="1" stopColor={high} stopOpacity="0" />
        </radialGradient>
      </defs>
      <g clipPath={`url(#${edge})`}>
        <g data-focus="">
          <circle r="112" fill={`url(#${band})`} />
          <circle r="100" stroke={high} opacity=".48" fill="none" />
          <ellipse cx="98" cy="12" rx="20" ry="65" fill={`url(#${spot})`} />
        </g>
        <g stroke={high} fill="none">
          {repeat(15, (i) => (
            <circle r={76 + i * 10} opacity={i % 4 === 0 ? 0.22 : 0.085} />
          ))}
        </g>
        <g data-rotor="" fill="none" stroke={high} opacity=".28">
          {repeat(7, (i) => (
            <circle
              r={81 + i * 20}
              transform={rotate(i * 71)}
              strokeDasharray="3 5 3 5 3 5 3 51 3 5 3 96"
            />
          ))}
        </g>
      </g>
    </g>
  );
}

function Platter() {
  return (
    <g data-part="platter">
      <g transform={platter}>
        <g stroke={high}>
          <Rim r={231} h={6} />
        </g>
        <ellipse rx="226" ry="142" fill="none" stroke={low} />
        <g transform={plane}>
          <ScanLight />
          <g
            data-rotor=""
            className="findings"
            fill="var(--crimson)"
            stroke="none"
          >
            {sectors.map(({ blocks, step, height }, i) => (
              <g key={i} data-sector={i} data-location="disk" opacity="0">
                {blocks.map((block, j) => (
                  <g key={j} transform={block.transform}>
                    <rect
                      data-row="inner"
                      x={-step * 0.57}
                      y={-height - 1}
                      width={step * 0.78}
                      height={height}
                      rx="1"
                      opacity={block.inner}
                    />
                    <rect
                      data-row="outer"
                      x={-step * 0.21}
                      y={1}
                      width={step * 0.78}
                      height={height}
                      rx="1"
                      opacity={block.outer}
                    />
                  </g>
                ))}
              </g>
            ))}
          </g>
        </g>
        <ellipse className="drive-shadow" cy="3" rx="60" ry="38" />
        <g transform="translate(0 -7)">
          <Rim r={57} h={7} />
          <g transform={plane}>
            <circle r="54" />
            <circle r="51" stroke={low} />
            <g data-rotor="">
              {repeat(6, (i) => (
                <g transform={rotate(i * 60)}>
                  <Screw x={39} y={0} r={6.7} />
                </g>
              ))}
            </g>
            <circle r="24" />
            <circle r="21" />
          </g>
          <g transform="translate(0 -4)">
            <Rim r={18} h={4} />
            <ellipse rx="14" ry="8.8" />
          </g>
        </g>
      </g>
    </g>
  );
}

function FlexCable() {
  return (
    <g transform={plane}>
      <path d="M585 311Q637 237 646 130H676Q670 245 613 330Z" />
      {[6, 10, 20, 24].map((d) => (
        <path
          key={d}
          transform={shift(d, 0)}
          d="M585 311Q637 237 646 130"
          fill="none"
        />
      ))}
      <path d="M632 138V61H690V138L676 165H618Z" />
      <path d="M632 138L618 165M690 138L676 165" />
      <rect x="632" y="61" width="58" height="77" rx="5" />
      <rect x="639" y="68" width="44" height="61" rx="2" />
      {repeat(8, (i) => (
        <rect x="645" y={74 + i * 6.6} width="32" height="3" />
      ))}
      <rect x="419" y="64" width="52" height="44" rx="4" />
      <rect x="425" y="59" width="8" height="36" />
      <rect x="456" y="59" width="8" height="36" />
    </g>
  );
}

const magnet = "M39 -52L82 -65Q115 0 82 65L39 52Q60 0 39 -52Z";
function Actuator() {
  return (
    <g data-part="actuator" transform={pivot}>
      <Rim r={41} h={51} />
      <g transform={plane}>
        <g transform={bearing}>
          <path d="M22 -27L65 -45V45L22 27Z" />
          <path d="M22 -34L65 -52V38L22 20Z" />
        </g>
      </g>
      {[9, 5, 0].map((h) => (
        <g key={h} transform={shift(0, h)}>
          <g transform={plane}>
            <g transform={bearing}>
              <path d={magnet} />
              {h === 0 && (
                <>
                  <path d="M45 -48L79 -59Q107 0 79 59L45 48Q65 0 45 -48Z" />
                  <Screw x={73} y={-32} r={8} />
                  <Screw x={73} y={32} r={8} />
                </>
              )}
            </g>
          </g>
        </g>
      ))}
      {[5, 0].map((h) => (
        <g key={h} transform={shift(0, h)}>
          <g transform={plane}>
            <g data-arm="" stroke={h === 0 ? high : low} transform={bearing}>
              <path d={suspension} />
              <path d="M-310 -3L-245 -5V5L-310 3Z" />
              <rect
                fill="var(--drive-lit)"
                x="-335"
                y="-7"
                width="17"
                height="14"
                rx="2"
              />
              <path d={arm} fillRule="evenodd" />
              <path d="M-234 -13V13M-206 -16V16M-44 -30.43V30.43" fill="none" />
              <Screw x={-221} y={0} r={5} />
            </g>
          </g>
        </g>
      ))}
      <g transform="translate(0 -6)">
        <Rim r={43} h={8} />
        <g transform={plane}>
          {[39, 34, 30, 18, 14, 10].map((r) => (
            <circle key={r} r={r} />
          ))}
          <Screw x={0} y={0} r={8} />
        </g>
      </g>
    </g>
  );
}

const labels = {
  idle: "Simulated hard disk",
  scanning: "Scanning simulated disk",
  complete: "Three simulated cache areas highlighted",
  cleaning: "Moving cache areas to simulated Trash",
  cleaned: "Three cache areas in simulated Trash",
  emptying: "You empty simulated Trash",
  freed: "60 GB freed after you empty simulated Trash",
  undoing: "Restoring the three simulated cache areas",
  restored: "All three simulated cache areas restored",
};

const readout = {
  idle: "Scanning",
  scanning: "Scanning",
  complete: "Reclaimable",
  cleaning: "Moving to Trash",
  cleaned: "In Trash",
  emptying: "Freeing",
  freed: "Freed",
  undoing: "Restoring",
  restored: "Restored",
};

const pauses = {
  complete: ["cleaning", 1200],
  cleaned: ["emptying", 1400],
  freed: ["scanning", 2200],
  restored: ["scanning", 2100],
} as const;

export type DriveActions = {
  scan: () => void;
  clean: () => void;
  undo: () => void;
};
export default function HardDrive({ ref }: { ref?: Ref<DriveActions> }) {
  const svg = useRef<SVGSVGElement>(null);
  const [phase, setPhase] = useState<keyof typeof labels>("idle");
  const [showUndo, setShowUndo] = useState(false);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(false);

  useImperativeHandle(ref, () => ({
    scan: () =>
      setPhase((current) => (current === "idle" ? "scanning" : current)),
    clean: () =>
      setPhase((current) => (current === "complete" ? "cleaning" : current)),
    undo: () =>
      setPhase((current) => (current === "cleaned" ? "undoing" : current)),
  }));

  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setReduced(motion.matches);
    syncMotion();
    motion.addEventListener("change", syncMotion);
    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.intersectionRatio >= 0.25);
      },
      { threshold: 0.25 },
    );
    observer.observe(svg.current!);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", syncMotion);
    };
  }, []);

  useEffect(() => {
    if (!visible) return;
    if (phase === "idle") setPhase("scanning");
    if (
      !reduced &&
      (phase === "complete" || phase === "cleaned" || phase === "restored" || phase === "freed")
    ) {
      const [next, delay] = pauses[phase];
      const timer = window.setTimeout(() => {
        if (phase === "freed" || phase === "restored") setShowUndo(phase === "freed");
        setPhase(phase === "cleaned" && showUndo ? "undoing" : next);
      }, delay);
      return () => window.clearTimeout(timer);
    }
  }, [visible, phase, reduced, showUndo]);

  // Reset faded rows before the browser paints the next scan.
  useLayoutEffect(() => {
    if (phase !== "scanning" && phase !== "cleaning" && phase !== "undoing" && phase !== "emptying")
      return;
    const reversing = phase === "undoing";
    const cleaning = phase !== "scanning";
    const end = reversing ? "restored" : cleaning ? "cleaned" : "complete";
    const root = svg.current!;
    const detail = root.closest("figure")!;
    const amount = detail.querySelector("[data-gb]")!;
    const cache = detail.querySelector("[data-cache]")!;
    const blocks = cache.querySelectorAll("[data-block]");
    const name = detail.querySelector("[data-cache-name]")!;
    const leader = detail.querySelector("[data-cache-leader]")!;
    const shadow = detail.querySelector("[data-cache-shadow]")!;
    const base = cache.querySelector("[data-cache-base]")!;
    const rotors = root.querySelectorAll("[data-rotor]");
    const sweep = root.querySelector("[data-sweep]")!;
    const focus = sweep.querySelector("[data-focus]")!;
    const arms = root.querySelectorAll("[data-arm]");
    const groups = Array.from(root.querySelectorAll("[data-sector]"), (el) => ({
      el,
      pairs: Array.from(el.children),
    }));
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const start = performance.now();
    const emptying = phase === "emptying";
    const length = emptying ? 1600 : duration;
    if (phase === "scanning") {
      blocks.forEach((block) => block.removeAttribute("opacity"));
      leader.removeAttribute("opacity");
      base.removeAttribute("opacity");
      name.removeAttribute("opacity");
    }
    function draw(now: number) {
      const elapsed = reduced.matches
        ? length
        : Math.min(length, Math.max(0, now - start));
      if (emptying) {
        // Only the simulated user empties Trash. Each block represents an equal share.
        const x = elapsed / length;
        const progress = x * x * (3 - 2 * x);
        blocks.forEach((block, i) => {
          block.setAttribute("opacity", String(pairOpacity(progress, i, blocks.length, true)));
        });
        amount.textContent = (storageGB(duration, false) * progress).toFixed(1);
        leader.setAttribute("opacity", String(1 - progress));
        base.setAttribute("opacity", String(1 - progress));
        shadow.setAttribute("opacity", String(shadowOpacity(0) * (1 - progress)));
        name.setAttribute("opacity", String(1 - progress));
        if (elapsed < length) frame = requestAnimationFrame(draw);
        else {
          groups.forEach(({ el }) => el.setAttribute("data-location", "freed"));
          setPhase("freed");
        }
        return;
      }
      const t = reversing ? duration - elapsed : elapsed;
      if (phase === "scanning") {
        const light = scanLight(t);
        sweep.setAttribute("opacity", String(light.opacity));
        focus.setAttribute(
          "transform",
          `rotate(${light.angle}) scale(${light.radius / 100})`,
        );
      }
      const gb = storageGB(t, reversing).toFixed(1);
      if (amount.textContent !== gb) amount.textContent = gb;
      const file = filePosition(t, cleaning);
      cache.setAttribute("transform", shift(file.x, file.y));
      cache.setAttribute("opacity", file.detected ? "1" : ".35");
      name.setAttribute("fill", file.detected ? "var(--bright)" : "#aaa");
      leader.setAttribute("d", leaderPath(file.x, file.y));
      shadow.setAttribute("transform", shift(file.x, 0));
      shadow.setAttribute("opacity", String(shadowOpacity(file.y)));
      rotors.forEach((el) => el.setAttribute("transform", rotate(spin(t))));
      arms.forEach((el) => el.setAttribute("transform", rotate(armAngle(t))));
      groups.forEach(({ el, pairs }, i) => {
        const sector = sectorFrame(i, t, cleaning);
        el.setAttribute("opacity", sector.visible ? "1" : "0");
        const progress = cleaning ? -sector.offset : 1 - sector.offset;
        pairs.forEach((pair, j) => {
          const value = String(
            pairOpacity(progress, j, pairs.length, cleaning),
          );
          if (pair.getAttribute("opacity") !== value)
            pair.setAttribute("opacity", value);
        });
        el.setAttribute("data-location", sector.location);
      });
      if (elapsed < duration) frame = requestAnimationFrame(draw);
      else setPhase(end);
    }
    draw(start);
    return () => cancelAnimationFrame(frame);
  }, [phase]);

  const userEmpties = phase === "emptying" || phase === "freed";
  const lesson =
    userEmpties || phase === "cleaning" || phase === "cleaned"
      ? "clean"
      : phase === "undoing" || phase === "restored"
        ? "undo"
        : "scan";
  const cutout = useId();
  return (
    <figure className="drive-demo">
      <svg
        className="hard-drive"
        viewBox="0 0 1138 692"
        ref={svg}
        role="img"
        data-phase={phase}
        aria-label={labels[phase]}
        fill={paper}
        stroke={ink}
        strokeWidth=".6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <g transform="translate(124 242)">
          <defs>
            <clipPath id={cutout}>
              <path transform={plane} d={well} />
            </clipPath>
          </defs>
          <SideWalls />
          <g transform={plane}>
            <path d={outer} />
            <path fill={deep} d={well} />
          </g>
          <g clipPath={`url(#${cutout})`}>
            <g fill="var(--drive-side)" transform="translate(0 49)">
              <path d={well} transform={plane} />
            </g>
            <g fill="var(--bg)" transform="translate(0 56)">
              <path d={well} transform={plane} />
            </g>
            <g stroke={low} transform="translate(0 31)">
              <FlexCable />
            </g>
            <Platter />
          </g>
          <Bezel />
          <Actuator />
        </g>
        <g className="callout" fill="none" stroke="#787878" strokeWidth="1.5">
          <circle cx="611" cy="346" r="24" />
          <path
            d="M632 334L1024 165H1138M632 358L1024 527H1138"
            strokeDasharray="6 7"
          />
        </g>
      </svg>
      <FileDetail status={readout[phase]} />
      <figcaption>
        <ol id="commands" aria-label="Simulation">
          {commands.map(([command, description]) => (
            <li
              key={command}
              aria-current={!reduced && !userEmpties && command === lesson ? "step" : undefined}
            >
              <code>{`ichor ${command}`}</code>
              <span>{description}</span>
            </li>
          ))}
        </ol>
        <details>
          <summary>More commands</summary>
          <ul>
            {moreCommands.map(([option, description]) => (
              <li key={option}>
                <code>{`ichor ${option}`}</code>
                <span>{description}</span>
              </li>
            ))}
          </ul>
        </details>
      </figcaption>
    </figure>
  );
}
