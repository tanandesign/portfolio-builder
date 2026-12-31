import type { Note, SiteProject } from "./site";

export type Tag = { id: string; label: string; color: string };
export const defaults: Tag[] = [
  "Key Visual", "Packaging", "Social", "Merchandise", "VM", "POSM",
  "Landing Page", "Retouch", "Set Design", "Prop Design", "3D Mockup",
].map((label, i) => ({ id: "tag-" + i, label, color: "#343434" }));

export const framing = { ratio: 1.16, zoom: 1, x: 50, y: 50, cropX: 0, cropY: 0 };
export type Highlight = typeof framing & {
  title: string; description: string; campaign: string; brand: string;
  cover: string; mobile: string; fit: "cover" | "contain"; tags: string[];
};

export function linked(note: Note, projects: SiteProject[]) {
  return projects.find(p => note.projectId ? p.id === note.projectId : p.title === note.name);
}

export function settings(n: Note, p?: SiteProject): Highlight {
  return n.design ?? {
    ...framing, title: p?.title || n.name, description: p ? "" : n.text,
    campaign: p?.category || "", brand: p?.client || n.role, cover: p?.cover || "",
    mobile: p?.mobileImage || "", fit: p?.card?.fit || "cover", tags: [],
  };
}

export function cleanTags(value: unknown): Tag[] {
  if (!Array.isArray(value)) return defaults;
  return value.filter(t => typeof t?.id === "string" && typeof t.label === "string" && t.label.trim())
    .map(t => ({ id: t.id.slice(0,100), label: t.label.trim().slice(0,80),
      color: typeof t.color === "string" && /^#[0-9a-f]{6}$/i.test(t.color) ? t.color : "#343434" }));
}

export function cleanDesign(input: unknown, image: (v: unknown) => string): Highlight | undefined {
  if (!input || typeof input !== "object") return;
  const d = input as Record<string, unknown>;
  const str = (v: unknown) => typeof v === "string" ? v.trim().slice(0,5000) : "";
  const num = (key: keyof typeof framing, min: number, max: number) => {
    const n = d[key];
    return typeof n === "number" && Number.isFinite(n) ? Math.max(min, Math.min(max,n)) : framing[key];
  };
  return {
    title: str(d.title), description: str(d.description), campaign: str(d.campaign), brand: str(d.brand),
    cover: image(d.cover), mobile: image(d.mobile), fit: d.fit === "contain" ? "contain" : "cover",
    ratio: num("ratio",0.5,2.5), zoom: num("zoom",1,4), x: num("x",0,100), y: num("y",0,100),
    cropX: num("cropX",0,35), cropY: num("cropY",0,35),
    tags: Array.isArray(d.tags) ? d.tags.map(str).filter(Boolean) : [],
  };
}
