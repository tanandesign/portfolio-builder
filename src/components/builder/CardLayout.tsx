import { useRef, useState, type PointerEvent } from "react";
import { cleanCard, defaultCard, type Card } from "@/lib/card";
import type { SiteProject } from "@/lib/site";

const presets = ["1:1", "4:5", "4:3", "16:9"];
function ratioOf(label: string) {
  const [w, h] = label.split(":").map(Number);
  return w / h;
}

export function CardLayout({ projects, update }: {
  projects: SiteProject[];
  update: (id: string, card?: Card) => void;
}) {
  const [id, select] = useState("");
  const [custom, setCustom] = useState(false);
  const drag = useRef<{
    x: number; y: number; w: number; h: number; unit: number; card: Card;
  } | null>(null);
  const active = projects.find(p => p.id === id) ?? projects[0];
  if (!active) return null;
  const card = active.card ?? defaultCard;
  const patch = (change: Partial<Card>) => update(active.id, cleanCard({ ...card, ...change }));
  const preset = presets.find(v => ratioOf(v) === card.ratio);

  function start(e: PointerEvent<HTMLSpanElement>) {
    if (!e.isPrimary || e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const box = e.currentTarget.parentElement!;
    const rect = box.getBoundingClientRect();
    drag.current = { x: e.clientX, y: e.clientY, w: rect.width, h: rect.height,
      unit: box.parentElement!.getBoundingClientRect().width / 100, card };
  }

  function move(e: PointerEvent<HTMLSpanElement>, edge: string) {
    const d = drag.current;
    if (!d || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const dx = (e.clientX - d.x) * (edge.includes("w") ? -1 : Number(edge.includes("e")));
    const dy = (e.clientY - d.y) * (edge.includes("n") ? -1 : Number(edge.includes("s")));
    const delta = d.card.locked && Math.abs(dy * d.card.ratio) > Math.abs(dx)
      ? dy * d.card.ratio : dx;
    const width = Math.max(25, Math.min(100, d.card.width + Math.round(delta / d.unit)));
    const ratio = d.card.locked ? d.card.ratio :
      (d.w + (width - d.card.width) * d.unit) / Math.max(1, d.h + dy);
    patch({ width, ratio });
  }

  return <details className="card-layout">
    <summary>Bố cục thẻ dự án</summary>
    <p>Chọn thẻ rồi kéo cạnh hoặc góc. Bấm Lưu để áp dụng. Điện thoại hiển thị một cột.</p>
    <div className="card-tools">
      <strong>{active.title || "Dự án mới"}</strong>
      <label>Chiều rộng · {card.width}%
        <input type="range" min="25" max="100" value={card.width}
          onChange={e => patch({ width: +e.target.value })}/>
      </label>
      <label>Tỷ lệ
        <select value={custom || !preset ? "Custom" : preset} onChange={e => {
          const value = e.target.value;
          setCustom(value === "Custom");
          if (value !== "Custom") patch({ ratio: ratioOf(value) });
        }}>
          {[...presets, "Custom"].map(v => <option key={v}>{v}</option>)}
        </select>
      </label>
      {(custom || !preset) && <label>Rộng / cao · {card.ratio.toFixed(2)}
        <input type="range" min=".4" max="3" step=".01" value={card.ratio}
          onChange={e => patch({ ratio: +e.target.value })}/>
      </label>}
      <label>Hiển thị ảnh
        <select value={card.fit} onChange={e => patch({ fit: e.target.value as Card["fit"] })}>
          <option value="cover">Cover</option><option value="contain">Contain</option>
        </select>
      </label>
      <label><input type="checkbox" checked={card.locked}
        onChange={e => patch({ locked: e.target.checked })}/> Khóa tỷ lệ</label>
      <button type="button" onClick={() => { setCustom(false); update(active.id); }}>Đặt lại thẻ</button>
    </div>
    <div className="card-board">
      {projects.map((p, i) => {
        const c = p.card ?? defaultCard;
        return <div key={p.id} className="card-tile" style={{ gridColumn: "span " + c.width, aspectRatio: c.ratio }}>
          <button type="button" aria-pressed={p === active} onClick={() => { select(p.id); setCustom(false); }}>
            {(p.cover || p.mobileImage) &&
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.cover || p.mobileImage} alt="" style={{ objectFit: c.fit }}/>}
            <span>{i+1}. {p.title || "Dự án mới"}</span>
          </button>
          {p === active && ["nw","n","ne","e","se","s","sw","w"].map(edge =>
            <span key={edge} className="card-grip" data-edge={edge} aria-hidden
              style={{ left: edge.includes("w") ? 0 : edge.includes("e") ? "100%" : "50%",
                top: edge.includes("n") ? 0 : edge.includes("s") ? "100%" : "50%", cursor: edge+"-resize" }}
              onPointerDown={start} onPointerMove={e => move(e, edge)}
              onLostPointerCapture={() => { drag.current = null; }}/>)}
        </div>;
      })}
    </div>
  </details>;
}
