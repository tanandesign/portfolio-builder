import type { Metadata } from "next";
import { fontFamily } from "@/lib/fonts";
import "./builder.css";

export const metadata: Metadata = { title: "Builder", robots: { index: false } };

export default function BuilderLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="bd" lang="vi" style={{ fontFamily: fontFamily("inter") }}>
      {children}
    </div>
  );
}
