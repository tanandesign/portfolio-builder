"use client";

import { FormEvent, useState } from "react";
import { type Language, LANGUAGES } from "@/lib/languages";

export function V2Contact({ email, language }: { email: string; language: Language }) {
  const { ui } = LANGUAGES[language];
  const [status, setStatus] = useState("");

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    if (data.get("_gotcha")) return;
    const body = `${data.get("message")}\n\n${data.get("name")}\n${data.get("email")}`;
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(
      `${ui.subject} ${data.get("name")}`,
    )}&body=${encodeURIComponent(body)}`;
    setStatus(ui.opening);
  };

  return (
    <form className="v2-form" onSubmit={onSubmit}>
      <label>
        {ui.name}
        <input name="name" autoComplete="name" placeholder={ui.yourName} required />
      </label>
      <label>
        {ui.email}
        <input name="email" type="email" autoComplete="email" placeholder="hello@email.com" required />
      </label>
      <label>
        {ui.message}
        <textarea name="message" placeholder={ui.messageHint} required />
      </label>
      <input name="_gotcha" tabIndex={-1} autoComplete="off" aria-hidden="true" className="v2-trap" />
      <button type="submit">{ui.getInTouch}</button>
      <p role="status">{status}</p>
    </form>
  );
}
