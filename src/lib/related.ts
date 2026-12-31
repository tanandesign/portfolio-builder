import type { Content, SiteProject } from "./site";
import { linked } from "./highlights";

export type RelatedOptions = {
  ids?: string[];
  size?: number;
  ratio?: number;
  space?: number;
};
export function cleanRelated(raw: unknown): RelatedOptions | undefined {
  if (!raw || typeof raw !== "object") return;
  const v = raw as RelatedOptions;
  const result: RelatedOptions = {};
  if (Array.isArray(v.ids))
    result.ids = [
      ...new Set(
        v.ids.filter((id) => typeof id === "string" && id.length <= 100),
      ),
    ];
  for (const [key, min, max] of [
    ["size", 60, 140],
    ["space", 0, 96],
    ["ratio", 0.5, 3],
  ] as const) {
    const n = v[key];
    if (typeof n === "number" && Number.isFinite(n))
      result[key] = Math.max(min, Math.min(max, n));
  }
  return result;
}
const norm = (s?: string) => s?.trim().toLowerCase() || "";
export function recommendations(
  c: Content,
  current: SiteProject,
  ids?: string[],
) {
  const projects = c.work.projects;
  const cards = projects.map((p) => {
    const notes = c.notes.items.filter((n) => linked(n, projects)?.id === p.id);
    const visible = notes.filter((n) => !n.hidden);
    const designs = visible.flatMap((n) => (n.design ? [n.design] : []));
    const tags = [
      ...new Set(
        [
          p.category,
          ...designs.flatMap((d) =>
            d.tags.map((id) => c.notes.tags?.find((t) => t.id === id)?.label),
          ),
        ].filter((x): x is string => !!x),
      ),
    ];
    return {
      p,
      tags,
      brand: p.client || designs[0]?.brand,
      hidden: !!p.hidden || (!!notes.length && !visible.length),
      campaigns: designs.map((d) => norm(d.campaign)).filter(Boolean),
      cover: p.cover || designs[0]?.cover || p.gallery.find((g) => g.src)?.src,
      mobile: p.mobileImage || designs[0]?.mobile,
    };
  });
  const origin = cards.find((x) => x.p.id === current.id);
  if (!origin) return [];
  const others = cards.filter(
    (x) => !x.hidden && x.p.id !== current.id && x.p.slug !== current.slug,
  );
  if (ids) return ids.flatMap((id) => others.filter((x) => x.p.id === id));
  function score(x: (typeof cards)[number]) {
    const title = norm(x.p.title),
      base = norm(current.title);
    const family =
      title &&
      base &&
      (title.startsWith(base + " ") || base.startsWith(title + " "));
    return (
      (family || x.campaigns.some((t) => origin?.campaigns.includes(t))
        ? 4
        : 0) +
      (x.tags.some((t) => origin?.tags.some((u) => norm(u) === norm(t)))
        ? 2
        : 0) +
      (x.brand && norm(x.brand) === norm(origin?.brand) ? 1 : 0)
    );
  }
  return others.sort((a, b) => score(b) - score(a));
}
