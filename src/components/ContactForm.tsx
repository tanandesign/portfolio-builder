"use client";

import { FormEvent, useState } from "react";
import { Icon } from "@/components/Icons";
import { profile } from "@/lib/content";

export function ContactForm() {
  const [status, setStatus] = useState("");

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    if (data.get("_gotcha")) return;
    const body = `${data.get("message")}\n\n${data.get("name")}\n${data.get("email")}`;
    window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(
      `Portfolio inquiry from ${data.get("name")}`,
    )}&body=${encodeURIComponent(body)}`;
    setStatus("Opening your email app…");
  };

  return (
    <form onSubmit={onSubmit}>
      <label>
        Your Name
        <input name="name" autoComplete="name" placeholder="Your name" required />
      </label>
      <label>
        Your Email
        <input
          name="email"
          type="email"
          autoComplete="email"
          placeholder="hello@email.com"
          required
        />
      </label>
      <label className="message">
        Your Message
        <textarea
          name="message"
          placeholder="Hi, I’m looking for a designer for a campaign…"
          required
        />
      </label>
      <input className="trap" name="_gotcha" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <p className="status small" role="status">
        {status}
      </p>
      <button className="submit serif" type="submit">
        <span className="line">Submit</span>
        <Icon name="twinkle" />
      </button>
    </form>
  );
}
