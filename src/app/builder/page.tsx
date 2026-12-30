"use client";
import { useEffect, useState } from "react";
import { Builder } from "@/components/builder/Builder";
import { fonts } from "@/lib/fonts";
import type { Site } from "@/lib/site";
export default function Page() {
  const [site, setSite] = useState<Site>();
  const [failed, fail] = useState(false);
  useEffect(() => {
    fetch("/api/site", {cache:"no-store"}).then(r => {
      if (!r.ok) throw Error();
      return r.json();
    }).then(setSite).catch(() => fail(true));
  }, []);
  if (!site) return <p className="bd-gate">{failed ? "Không tải được dữ liệu. Hãy tải lại trang." : "Đang mở Builder…"}</p>;
  return <Builder initial={site} fonts={fonts}/>;
}
