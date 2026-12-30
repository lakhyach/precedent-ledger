import type { Metadata } from "next";
import "./globals.css";
import { MotionFX, PageTransition } from "@/components/motion";

export const metadata: Metadata = {
  title: "Precedent Ledger — governed memory for finance agents",
  description:
    "Correct an agent once, prove every later decision, and stop stale or poisoned facts from becoming payments. Built on the Meko context layer for ContextCon.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body><MotionFX/><PageTransition>{children}</PageTransition></body>
    </html>
  );
}
