"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";

import { enablePicker, type Pick } from "./picker";

const WIDTHS = { desktop: 1280, mobile: 390 };

/** The real site in a frame, drawn at full size and scaled down to fit. */
export function Preview({ src, version, device, setDevice, css, labelStyle, onEditCard, onPick }: {
  onPick: (pick: Pick) => void;
  labelStyle: string;
  onEditCard: (id: string) => void;
  src: string; version: string; css: string;
  device: keyof typeof WIDTHS; setDevice: (device: keyof typeof WIDTHS) => void;
}) {
  const frame = useRef<HTMLIFrameElement>(null);
  const shown = useRef({ src, version });
  const box = useRef<HTMLDivElement>(null);
  const [picking, setPicking] = useState(true);
  const [loaded, setLoaded] = useState(0);
  useEffect(() => {
    const doc = frame.current?.contentDocument;
    if (!doc) return;
    // Hosted pages fetch their content after the frame loads.
    const apply = () => {
      const style = doc.getElementById("site-typography");
      if (!style) return false;
      if (style.textContent !== css) style.textContent = css;
      const labels = doc.getElementById("hero-labels");
      if (labels && labels.textContent !== labelStyle) labels.textContent = labelStyle;
      return !!labels || !!doc.querySelector(".v2-case");
    };
    if (apply()) return;
    const observer = new MutationObserver(() => { if (apply()) observer.disconnect(); });
    observer.observe(doc, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [css, labelStyle, loaded]);
  const pick = useEffectEvent((value: Pick) => onPick(value));
  useEffect(() => {
    const doc = frame.current?.contentDocument;
    if (picking && loaded && doc) return enablePicker(doc, pick);
  }, [picking, loaded]);
  // Only the authenticated parent adds these controls to its own preview.
  const edit = useEffectEvent((id: string) => onEditCard(id));
  useEffect(() => {
    const doc = frame.current?.contentDocument;
    if (!doc || !loaded) return;
    const button = doc.createElement("button");
    button.type = "button";
    button.textContent = "Edit";
    button.style.cssText = "position:absolute;right:16px;top:16px;z-index:20;background:#ff634c;color:#111;border-radius:99px;font:600 18px system-ui;padding:10px 22px";
    const hover = (event: PointerEvent) => {
      const card = (event.target as Element)?.closest?.<HTMLElement>("[data-highlight-id]");
      if (!card) button.remove();
      else if (button.parentElement !== card) card.append(button);
    };
    button.onpointerdown = event => event.stopPropagation();
    button.onclick = event => {
      event.preventDefault();
      event.stopPropagation();
      const id = button.parentElement?.dataset.highlightId;
      if (id) edit(id);
    };
    doc.addEventListener("pointerover", hover);
    return () => {
      button.remove();
      doc.removeEventListener("pointerover", hover);
    };
  }, [loaded]);
  const [size, setSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    if (!box.current) return;
    const watcher = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ width, height });
    });
    watcher.observe(box.current);
    return () => watcher.disconnect();
  }, []);

  // After a save the page is loaded again, unless its address changed too:
  // the frame is then already on its way and a reload would bring the old page back.
  const refresh = useEffectEvent(() => {
    const [before, now] = [shown.current.src, src].map((address) => address.split("#")[0]);
    if (shown.current.version !== version && before === now) {
      frame.current?.contentWindow?.location.reload();
    }
    shown.current = { src, version };
  });
  useEffect(() => refresh(), [src, version]);

  const width = WIDTHS[device];
  const scale = Math.min(1, size.width / width) || 1;

  return (
    <aside className="bd-preview" aria-label="Xem trước">
      <div className="bd-preview-bar">
        <span>Xem trước</span>
        <button type="button" aria-pressed={picking} onClick={() => setPicking(!picking)}
          title="Bật để chọn chữ. Tắt để mở liên kết trong bản xem trước.">Chọn chữ</button>
        <button
          type="button"
          aria-pressed={device === "desktop"}
          onClick={() => setDevice("desktop")}
        >
          Máy tính
        </button>
        <button type="button" aria-pressed={device === "mobile"} onClick={() => setDevice("mobile")}>
          Điện thoại
        </button>
      </div>
      <div className="bd-preview-box" ref={box}>
        <iframe
          ref={frame}
          onLoad={() => setLoaded(n => n + 1)}
          src={src}
          title="Xem trước website"
          style={{
            width,
            height: size.height / scale,
            transform: `translateX(-50%) scale(${scale})`,
          }}
        />
      </div>
    </aside>
  );
}
