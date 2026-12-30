"use client";

import { useActionState } from "react";
import { logInAction } from "@/app/builder/actions";

export function Login() {
  const [error, submit, pending] = useActionState(logInAction, "");
  return (
    <form className="bd-gate" action={submit}>
      <h1>Builder</h1>
      <label className="bd-field">
        <span>Mật khẩu</span>
        <input name="password" type="password" autoComplete="current-password" required autoFocus />
      </label>
      <button className="bd-primary" type="submit" disabled={pending}>
        {pending ? "Đang kiểm tra…" : "Đăng nhập"}
      </button>
      <p role="alert" className="bd-error">
        {error}
      </p>
    </form>
  );
}
