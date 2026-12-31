import "./globals.css";
import type { Metadata } from "next";

const title = "ichor";
const description = "Make room on your Mac from Terminal.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, url: "/", siteName: title, type: "website" },
  twitter: { card: "summary_large_image" },
  metadataBase: new URL("https://ichor.deewkr.world"),
  alternates: { canonical: "/" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
