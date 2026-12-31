"use client";

import { useEffect, useState } from "react";
import Light, { knobs, shapes, type LightConfig } from "../../light";
import chosen from "../../light.json";

const STORE = "ichor-lights";

export default function LightLab() {
  const [config, setConfig] = useState<LightConfig>(chosen);
  const [saved, setSaved] = useState<LightConfig[]>([]);
  const [note, setNote] = useState("");

  useEffect(() => {
    try {
      setSaved(JSON.parse(localStorage.getItem(STORE) ?? "[]"));
    } catch {}
  }, []);

  function change(part: Partial<LightConfig>) {
    setConfig((now) => ({ ...now, ...part }));
    setNote("");
  }

  async function save() {
    const kept = [config, ...saved].slice(0, 12);
    setSaved(kept);
    try {
      localStorage.setItem(STORE, JSON.stringify(kept));
    } catch {}
    const text = JSON.stringify(config, null, 2);
    const copied = await navigator.clipboard.writeText(text).then(() => true, () => false);
    const file = await fetch("/lab/light/save", { method: "POST", body: text })
      .then((r) => (r.ok ? r.text() : ""), () => "");
    setNote([file && `saved to ${file}`, copied && "copied"].filter(Boolean).join(", ") || "saved below");
  }

  return (
    <main className="lab">
      <div className="site-title">
        <Light config={config} className="light" />
        <h1>ichor</h1>
      </div>
      <button
        type="button"
        className="lab-canvas"
        aria-label="Make a new light"
        onClick={() => change({ seed: Math.floor(Math.random() * 1e6) })}
      >
        <Light config={config} />
      </button>
      <span>tap the light for a new one · number {config.seed}</span>
      <div className="lab-row">
        {Object.keys(shapes).map((shape) => (
          <button key={shape} type="button" aria-pressed={config.shape === shape} onClick={() => change({ shape })}>
            {shape}
          </button>
        ))}
      </div>
      <div>
        {knobs.map(({ key, label, min, max, step }) => (
          <label key={key}>
            {label}
            <input
              type="range"
              min={min}
              max={max}
              step={step}
              value={config[key]}
              onChange={(event) => change({ [key]: Number(event.target.value) })}
            />
            <output>{config[key]}</output>
          </label>
        ))}
      </div>
      <div className="lab-row">
        <button type="button" onClick={save}>save</button>
        <button type="button" onClick={() => change(chosen)}>start over</button>
      </div>
      <span role="status">{note}</span>
      <div className="lab-row">
        {saved.map((old, i) => (
          <button key={i} type="button" className="lab-saved" aria-label={`Use saved light ${i + 1}`} onClick={() => change(old)}>
            <Light config={old} />
          </button>
        ))}
      </div>
    </main>
  );
}
