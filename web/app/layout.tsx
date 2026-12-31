import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "ichor",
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
