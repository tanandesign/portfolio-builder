import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "builder";

export const builderEnabled =
  process.env.NODE_ENV === "development" || Boolean(process.env.BUILDER_PASSWORD);

export const hasPassword = () => Boolean(process.env.BUILDER_PASSWORD);

const sign = (password: string) =>
  createHmac("sha256", password).update("builder-session").digest();

const session = () => sign(process.env.BUILDER_PASSWORD ?? "");

export async function isLoggedIn() {
  if (!builderEnabled || !hasPassword()) return false;
  const given = Buffer.from((await cookies()).get(COOKIE)?.value ?? "", "hex");
  const wanted = session();
  return given.length === wanted.length && timingSafeEqual(given, wanted);
}

export async function logIn(password: string) {
  if (!builderEnabled || !hasPassword()) return false;
  if (!timingSafeEqual(sign(password), session())) {
    // Slows down guessing from other devices on the network.
    await new Promise((resolve) => setTimeout(resolve, 800));
    return false;
  }
  (await cookies()).set(COOKIE, session().toString("hex"), {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
  return true;
}
