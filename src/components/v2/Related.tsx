import { useRef, useEffect, useState, type CSSProperties } from "react";
import type { recommendations, RelatedOptions } from "@/lib/related";
import "./related.css";
export function Related({
  cards,
  options = {},
  root,
  vi,
  values,
}: {
  cards: ReturnType<typeof recommendations>;
  options?: RelatedOptions;
  root: string;
  vi: boolean;
  values?: Record<string, string>;
}) {
  const rail = useRef<HTMLDivElement>(null);
  const drag = useRef<{
    x: number;
    start: number;
    down: boolean;
    moved: boolean;
  } | null>(null);
  const [pos, setPos] = useState({ left: false, right: false, progress: 1 });
  useEffect(() => {
    const el = rail.current!;
    const sync = () => {
      const max = el.scrollWidth - el.clientWidth;
      setPos({
        left: el.scrollLeft > 1,
        right: el.scrollLeft < max - 1,
        progress: Math.min(
          1,
          (el.scrollLeft + el.clientWidth) / Math.max(1, el.scrollWidth),
        ),
      });
    };
    const observer = new ResizeObserver(sync);
    observer.observe(el);
    if (el.firstElementChild) observer.observe(el.firstElementChild);
    el.addEventListener("scroll", sync);
    sync();
    return () => {
      observer.disconnect();
      el.removeEventListener("scroll", sync);
    };
  }, [cards, options.space]);
  function step(dir: number) {
    const el = rail.current!;
    const width =
      el.children[0].getBoundingClientRect().width + (options.space ?? 20);
    const target =
      dir < 0
        ? Math.ceil((el.scrollLeft - 1) / width) - 1
        : Math.floor((el.scrollLeft + 1) / width) + 1;
    el.scrollTo({ left: target * width });
  }
  function release() {
    const state = drag.current,
      el = rail.current;
    if (!state?.down || !el) return;
    state.down = false;
    if (!state.moved) return;
    const x = el.scrollLeft,
      width =
        el.children[0].getBoundingClientRect().width + (options.space ?? 20);
    const max = el.scrollWidth - el.clientWidth;
    const next = Math.round(x / width) * width;
    el.removeAttribute("data-dragging");
    el.scrollTo({ left: max - x < Math.abs(next - x) ? max : next });
  }
  const title = vi ? "Khám phá thêm dự án" : "Explore more work";
  return (
    <div
      role="region"
      aria-label={title}
      style={
        {
          "--rg": (options.space ?? 20) + "px",
          "--rr": options.ratio ?? 4 / 3,
          "--rs": (options.size ?? 100) / 100,
        } as CSSProperties
      }
    >
      <div className="rel-head">
        <h2>{title}</h2>
        <a href={`${root || "/"}#work`}>
          {vi ? "Xem tất cả dự án" : "View all work"} <svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M2 14 14 2M3 2h11v11"/></svg>
        </a>
      </div>
      <div
        className="rel-rail"
        ref={rail}
        onPointerDown={(e) => {
          drag.current = null;
          if (e.pointerType === "mouse" && e.button === 0)
            drag.current = {
              x: e.clientX,
              start: e.currentTarget.scrollLeft,
              down: true,
              moved: false,
            };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d?.down || e.pointerType !== "mouse") return;
          const dx = d.x - e.clientX;
          if (!d.moved && Math.abs(dx) < 5) return;
          if (!d.moved) {
            e.currentTarget.setPointerCapture(e.pointerId);
            e.currentTarget.dataset.dragging = "";
            d.moved = true;
          }
          e.currentTarget.scrollLeft = d.start + dx;
        }}
        onPointerUp={release}
        onPointerCancel={release}
        onLostPointerCapture={release}
        onPointerLeave={() => {
          if (!drag.current?.moved) drag.current = null;
        }}
        onClickCapture={(e) => {
          if (e.detail && drag.current?.moved) {
            e.preventDefault();
            e.stopPropagation();
          }
          drag.current = null;
        }}
      >
        {cards.map(({ p, cover, mobile, tags, brand }) => (
          <a
            className="rel-card"
            draggable={false}
            href={`${root}/work/${p.slug}`}
            key={p.id}
          >
            <div className="rel-thumb">
              {cover || mobile ? (
                <picture>
                  {mobile && (
                    <source media="(max-width:809px)" srcSet={mobile} />
                  )}
                  <img
                    loading="lazy"
                    draggable={false}
                    src={cover || mobile}
                    alt=""
                  />
                </picture>
              ) : (
                <span>{p.title.slice(0, 1)}</span>
              )}
            </div>
            <h3>{values?.["p" + p.id] ?? p.title}</h3>
            <p>{brand}</p>
            <div className="v2-tags">
              {tags.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
          </a>
        ))}
      </div>
      {(pos.left || pos.right) && (
        <div className="rel-controls">
          <div
            role="progressbar"
            aria-label={title}
            aria-valuenow={Math.round(pos.progress * 100)}
          >
            <i style={{ transform: `scaleX(${pos.progress})` }} />
          </div>
          {[-1, 1].map((d) => (
            <button
              key={d}
              disabled={d < 0 ? !pos.left : !pos.right}
              aria-label={
                d < 0 ? (vi ? "Trước" : "Previous") : vi ? "Tiếp" : "Next"
              }
              onClick={() => step(d)}
            >
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                style={{ transform: d < 0 ? "rotate(180deg)" : undefined }}
              >
                <path d="M3 12h17m-7-7 7 7-7 7" />
              </svg>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
