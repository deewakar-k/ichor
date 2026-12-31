import type { Metadata } from "next";
import { notFound } from "next/navigation";
import LightLab from "./light-lab";

export const metadata: Metadata = { title: "ichor light", robots: { index: false }, alternates: {} };

/** For trying lights while developing and in previews. The live site doesn't have it. */
export default function Page() {
  if (process.env.VERCEL_ENV === "production") notFound();
  return <LightLab />;
}
