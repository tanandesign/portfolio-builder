import { type CSSProperties, Fragment } from "react";
import { words } from "@/lib/site";

/** Splits a heading into words so each one can blur in on its own. */
export function V2Words({ text, muted = "" }: { text: string; muted?: string }) {
  const lead = words(text);
  return (
    <span data-v2-words="">
      {[...lead, ...words(muted)].map((word, index) => (
        <Fragment key={`${word}-${index}`}>
          <span
            className={index < lead.length ? "v2-word" : "v2-word muted"}
            style={{ "--i": index } as CSSProperties}
          >
            {word}
          </span>{" "}
        </Fragment>
      ))}
    </span>
  );
}
