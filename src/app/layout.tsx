import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Nav } from "@/components/layout/Nav";
import { UsageTracker } from "@/components/settings/UsageTracker";
import "./globals.css";

export const metadata: Metadata = {
  title: "MyGenie",
  description: "Share what you wish for. Let your friends discover it.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Nav />
        <UsageTracker />
        {/* The wrapper reserves the sidebar, so pages are centred in the space beside it. */}
        <div className="md:[nav~&]:pl-56">
          <main className="mx-auto w-full max-w-[38rem] px-4 pt-4 pb-24 md:pt-8 md:pb-8">{children}</main>
        </div>
      </body>
    </html>
  );
}
