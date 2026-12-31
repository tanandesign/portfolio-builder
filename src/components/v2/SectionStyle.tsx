import { cloneElement, type CSSProperties, type ReactElement } from "react";
import type { Block } from "@/lib/sections";
import "./sections.css";

type Native = ReactElement<{
  className?: string;
  style?: CSSProperties;
  id?: string;
}>;
export function sectionNode(b: Block, node: Native | null) {
  if (!node || b.hidden) return null;
  const margin = b.mx === undefined ? "0px" : `min(${b.mx}px,12vw)`;
  const style: CSSProperties = {
    ...node.props.style,
    backgroundColor: b.background,
    textAlign: b.align,
    paddingBlock: b.py,
    paddingInline: b.px === undefined ? undefined : `min(${b.px}px,15vw)`,
    marginBlock: b.my,
    maxWidth: b.max,
  };
  if (b.width !== undefined || b.mx !== undefined || b.max !== undefined) {
    style.width = `min(${b.width ?? 100}%, calc(100% - 2 * ${margin}))`;
    style.marginInline = "auto";
    style.boxSizing = "border-box";
  }
  const attrs = {
    key: b.id,
    id: b.id,
    style,
    "data-block": b.id,
    "data-custom-width":
      b.width !== undefined ||
      b.max !== undefined ||
      b.mx !== undefined ||
      b.px !== undefined ||
      undefined,
    className: [
      node.props.className,
      b.desktop && "sm-no-desktop",
      b.tablet && "sm-no-tablet",
      b.mobile && "sm-no-mobile",
    ]
      .filter(Boolean)
      .join(" "),
  };
  const element = cloneElement(node, attrs);
  return b.gap ? (
    <div
      key={b.id}
      className={attrs.className
        .split(" ")
        .filter((s) => s.startsWith("sm-no-"))
        .join(" ")}
      style={{ paddingBottom: b.gap }}
    >
      {element}
    </div>
  ) : (
    element
  );
}

export function customNode(b: Block) {
  const v = b.values ?? {};
  return (
    <section className={"sm-extra sm-" + b.kind}>
      {(v.imgcustom || v["imgcustom-mobile"]) && (
        <picture>
          {v["imgcustom-mobile"] && (
            <source media="(max-width:809px)" srcSet={v["imgcustom-mobile"]} />
          )}
          <img src={v.imgcustom || v["imgcustom-mobile"]} alt={v.title || ""} />
        </picture>
      )}
      {(v.title || v.text) && (
        <div>
          {v.title && <h2>{v.title}</h2>}
          {v.text && <p>{v.text}</p>}
        </div>
      )}
    </section>
  );
}

import { useEffect, useState } from "react";
import type { Content } from "@/lib/site";
export function useSectionDraft(initial: Content, language: string) {
  const [draft, setDraft] = useState<Content>();
  useEffect(() => {
    if (window.parent === window) return;
    document.documentElement.setAttribute("data-preview-ready","");
    const read = () => {
      const data = (
        document as Document & {
          layoutDraft?: { language: string; content?: Content };
        }
      ).layoutDraft;
      setDraft(data?.language === language ? data.content : undefined);
    };
    document.addEventListener("portfolio-layout", read);
    read();
    return () => document.removeEventListener("portfolio-layout", read);
  }, [language]);
  return draft ?? initial;
}
