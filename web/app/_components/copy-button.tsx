"use client";

import { useEffect, useState } from "react";

export default function CopyButton({ text, label = "copy" }: { text: string; label?: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");

  useEffect(() => {
    if (status === "idle") return;
    const reset = window.setTimeout(() => setStatus("idle"), 2000);
    return () => window.clearTimeout(reset);
  }, [status]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
  }

  return (
    <button type="button" onClick={copy} aria-live="polite">
      {status === "idle" ? label : status}
    </button>
  );
}
