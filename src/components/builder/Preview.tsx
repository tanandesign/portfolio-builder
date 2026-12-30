"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";

const WIDTHS = { desktop: 1280, mobile: 390 };

/** The real site in a frame, drawn at full size and scaled down to fit. */
export function Preview({ src, version }: { src: string; version: string }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const shown = useRef({ src, version });
  const box = useRef<HTMLDivElement>(null);
  const [device, setDevice] = useState<keyof typeof WIDTHS>("desktop");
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
        <span>Xem trước bản đã lưu</span>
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
