import type { FontChoice } from "./fonts";

const groups = {
  hero: ["Tiêu đề mở đầu", ".v2-hero h1"],
  mark: ["Chữ lớn đầu trang", ".v2-mark"],
  logo: ["Tên trên thanh điều hướng", ".v2-logo"],
  menu: ["Menu", ".v2-menu nav a"],
  status: ["Chức danh trên thanh điều hướng", ".v2-status"],
  clock: ["Giờ và thành phố", ".v2-clock"],
  tag: ["Tag dự án", ".v2-tags span, .hl-tags span"],
  cardMeta: ["Chú thích thẻ dự án", ".v2-card p, .hl-description, .rel-card p"],
  action: ["Nút liên hệ", ".v2-cta"],
  caseMeta: ["Thông tin dự án", ".v2-case-cat, .v2-case-scope, .v2-more a, .rel-head a"],
  headings: ["Tiêu đề các phần", ".v2-about h2, .v2-work-head h2, .v2-notes h2, .v2-craft h2, .v2-experience h2, .v2-contact h2, .rel-head h2"],
  body: ["Nội dung", ".v2-about-grid, .v2-work-head p, .v2-note p, .v2-craft-card p:last-child, .v2-exp p, .v2-exp li, .v2-contact-grid"],
  subheads: ["Tiêu đề phụ", ".v2-note h3, .v2-craft-card h3, .v2-exp h3"],
  labels: ["Nhãn và chú thích", ".v2-kicker, .v2-scroll, .v2-pill, .v2-info, .v2-copy, .v2-case-gallery figcaption"],
  skills: ["Dải kỹ năng", ".v2-marquee"],
  cards: ["Tên dự án trên trang chủ", ".v2-card h3, .rel-card h3"],
  project: ["Tiêu đề trang dự án", ".v2-case h1"],
  description: ["Mô tả dự án", ".v2-case-copy"],
  footer: ["Chữ lớn cuối trang", ".v2-giant"],
  aboutTitle: ["Giới thiệu · Tiêu đề", ".v2-about h2"],
  workTitle: ["Dự án · Tiêu đề mục", ".v2-work-head h2"],
  notesTitle: ["Điểm nổi bật · Tiêu đề", ".v2-notes h2"],
  craftTitle: ["Chuyên môn · Tiêu đề", ".v2-craft h2"],
  experienceTitle: ["Kinh nghiệm · Tiêu đề", ".v2-experience h2"],
  contactTitle: ["Liên hệ · Tiêu đề", ".v2-contact h2"],
};
export type Group = keyof typeof groups;
export type Device = "desktop" | "mobile";
export const groupKeys = Object.keys(groups) as Group[];
export const groupSelector = (key: Group) => groups[key][1];
export const groupLabel = (key: Group) => groups[key][0];
export const metrics = {
  size: { label: "Cỡ chữ · px", min: 8, max: 480, step: 1 },
  leading: { label: "Leading · chiều cao dòng (×)", min: 0.6, max: 3, step: 0.01 },
  tracking: { label: "Tracking · em", min: -0.15, max: 0.5, step: 0.005 },
};
export const metricKeys = Object.keys(metrics) as (keyof typeof metrics)[];
export type Settings = Partial<Record<keyof typeof metrics, number>> & {
  font?: string;
  kerning?: "auto" | "normal" | "none";
};
export type Typography = Partial<Record<Device, Partial<Record<Group, Settings>>>>;

export function cleanTypography(input: unknown): Typography {
  const result: Typography = {};
  for (const device of ["desktop", "mobile"] as const) {
    for (const group of groupKeys) {
      const raw = (input as Typography | undefined)?.[device]?.[group];
      if (!raw) continue;
      const item: Settings = {};
      for (const key of metricKeys) {
        const n = raw[key];
        const { min, max } = metrics[key];
        if (typeof n === "number" && Number.isFinite(n)) item[key] = Math.max(min, Math.min(max, n));
      }
      if (typeof raw.font === "string" && /^[a-z0-9-]{1,64}$/.test(raw.font)) item.font = raw.font;
      if (raw.kerning === "normal" || raw.kerning === "none") item.kerning = raw.kerning;
      if (Object.keys(item).length) (result[device] ??= {})[group] = item;
    }
  }
  return result;
}

// Only emit validated numbers, known CSS keywords and fixed selectors.
export function typeCSS(input: Typography | undefined, fonts: readonly FontChoice[]) {
  const clean = cleanTypography(input);
  return (["desktop", "mobile"] as const).map(device => {
    const rules = groupKeys.map(group => {
      const s = clean[device]?.[group];
      if (!s) return "";
      const family = fonts.find(font => font.id === s.font)?.family;
      const declarations = [
        family && "font-family:" + family,
        s.size && "font-size:" + s.size + "px",
        s.leading && "line-height:" + s.leading,
        s.tracking !== undefined && "letter-spacing:" + s.tracking + "em",
        s.kerning && "font-kerning:" + s.kerning,
      ].filter(Boolean).join(";");
      let css = ".v2.v2 :is(" + groups[group][1] + "){" + declarations + "}";
      if (group === "mark") {
        if (s.tracking !== undefined) css += ".v2.v2 .v2-mark span + span{margin-left:0}";
        if (s.kerning) css += ".v2 .v2-mark span:not(.joined){display:none}.v2 .v2-mark span.joined{display:inline-block;margin-left:0}";
      }
      return css;
    }).join("");
    return rules ? "@media " + (device === "mobile" ? "(max-width:809px)" : "(width > 809px)") + "{" + rules + "}" : "";
  }).join("");
}
