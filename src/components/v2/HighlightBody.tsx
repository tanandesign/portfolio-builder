import type { Highlight, Tag } from "@/lib/highlights";
import "./highlight.css";

function ink(hex: string) {
  const [r,g,b] = [1,3,5].map(i => parseInt(hex.slice(i,i+2),16));
  return r*299 + g*587 + b*114 > 145000 ? "#101010" : "#fff";
}

export function HighlightBody({ data: d, library, device }: {
  data: Highlight; library: Tag[]; device?: "desktop" | "mobile";
}) {
  const tags = library.filter(t => d.tags.includes(t.id));
  const src = device === "mobile" ? d.mobile || d.cover : d.cover || d.mobile;
  return <>
    {!!tags.length && <div className="hl-tags">{tags.map(t =>
      <span key={t.id} style={{ backgroundColor:t.color, color:ink(t.color) }}>{t.label}</span>)}</div>}
    {src && <div className="hl-photo" style={{ aspectRatio:d.ratio }}>
      <picture style={{ inset: `-${100*d.cropY/(100-2*d.cropY)}% -${100*d.cropX/(100-2*d.cropX)}%` }}>
        {!device && d.mobile && <source media="(max-width: 809px)" srcSet={d.mobile}/>}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img draggable={false} src={src} alt="" style={{ objectFit:d.fit, objectPosition:`${d.x}% ${d.y}%`,
          transformOrigin:`${d.x}% ${d.y}%`, transform:`scale(${d.zoom})` }}/>
      </picture>
    </div>}
    <h3>{d.title}</h3>
    {(d.campaign || d.brand) && <p className="hl-meta">{[d.campaign,d.brand].filter(Boolean).join(" · ")}</p>}
    {d.description && <div className="hl-description">{d.description}</div>}
  </>;
}
