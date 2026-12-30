import { isLoggedIn } from "@/lib/builder-auth";
import { Login } from "@/components/builder/Login";
import { connection } from "next/server";
import { Suspense } from "react";
import { Builder } from "@/components/builder/Builder";
import { fonts } from "@/lib/fonts";
import { readSite } from "@/lib/site-store";

export default function BuilderPage() {
  return (
    <Suspense fallback={<p className="bd-gate">Đang mở Builder…</p>}>
      <Editor />
    </Suspense>
  );
}

async function Editor() {
  await connection();
  if (!(await isLoggedIn())) return <Login />;
  return <Builder initial={readSite()} fonts={fonts} />;
}
