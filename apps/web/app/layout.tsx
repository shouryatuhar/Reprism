import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Reprism — Every bug has a story. Reproduce it.",
  description: "Capture what happened. Understand why. Prove the fix.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
