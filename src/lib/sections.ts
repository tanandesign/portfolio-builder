import type { Content, SiteProject } from "./site";

export const homeBlocks = {
  top: "Mở đầu",
  about: "Giới thiệu",
  showcase: "Ảnh giới thiệu",
  work: "Dự án",
  highlights: "Điểm nổi bật",
  skills: "Dải kỹ năng",
  craft: "Chuyên môn",
  experience: "Kinh nghiệm",
  contact: "Liên hệ",
};
export const caseBlocks = {
  intro: "Tiêu đề & ảnh bìa",
  overview: "Mô tả",
  scope: "Phạm vi công việc",
  gallery: "Thư viện ảnh",
  back: "Quay lại dự án",
  more: "Dự án khác",
};
export const extraBlocks = {
  text: "Văn bản",
  image: "Ảnh",
  split: "Ảnh và chữ",
};
export const blockNames = { ...homeBlocks, ...caseBlocks, ...extraBlocks };
export type Kind = keyof typeof blockNames;
export const screens = ["desktop", "tablet", "mobile"] as const;
export const controls = {
  width: ["Chiều rộng (%)", 10, 100],
  max: ["Rộng tối đa (px)", 160, 3000],
  px: ["Đệm ngang (px)", 0, 240],
  py: ["Đệm dọc (px)", 0, 360],
  mx: ["Lề ngang (px)", 0, 240],
  my: ["Lề dọc (px)", 0, 360],
  gap: ["Khoảng cách phía sau (px)", 0, 360],
} as const;
export type Metric = keyof typeof controls;
export type Block = {
  id: string;
  kind: Kind;
  name: string;
  hidden?: boolean;
  desktop?: boolean;
  tablet?: boolean;
  mobile?: boolean;
  background?: string;
  align?: "left" | "center" | "right";
  related?: import("./related").RelatedOptions;
  values?: Record<string, string>;
} & Partial<Record<Metric, number>>;

export function initialLayout(detail: boolean): Block[] {
  return Object.entries(detail ? caseBlocks : homeBlocks).map(([id, name]) => ({
    id,
    kind: id as Kind,
    name,
  }));
}

export function cleanLayout(
  raw: unknown,
  detail: boolean,
  image: (v: unknown) => string,
): Block[] | undefined {
  if (!Array.isArray(raw)) return;
  const used = new Set<string>();
  const valid = { ...(detail ? caseBlocks : homeBlocks), ...extraBlocks };
  return raw.flatMap((v): Block[] => {
    if (
      !v ||
      typeof v.kind !== "string" ||
      !Object.hasOwn(valid, v.kind) ||
      typeof v.id !== "string" ||
      !/^[a-zA-Z0-9_-]{1,80}$/.test(v.id) ||
      used.has(v.id)
    )
      return [];
    used.add(v.id);
    const kind = v.kind as Kind;
    const item: Block = {
      id: v.id,
      kind,
      name:
        typeof v.name === "string" ? v.name.slice(0, 100) : blockNames[kind],
    };
    for (const key of [...screens, "hidden"] as const)
      if (v[key] === true) item[key] = true;
    for (const key of Object.keys(controls) as Metric[]) {
      const [, min, max] = controls[key];
      if (Number.isFinite(v[key]))
        item[key] = Math.min(max, Math.max(min, Math.round(v[key])));
    }
    if (
      typeof v.background === "string" &&
      /^#[a-f0-9]{6}$/i.test(v.background)
    )
      item.background = v.background;
    if (["left", "center", "right"].includes(v.align)) item.align = v.align;
    if(kind==="more")item.related=cleanRelated(v.related);
    if (v.values && typeof v.values === "object") {
      item.values = Object.fromEntries(
        Object.entries(v.values)
          .filter(
            ([k, x]) =>
              /^[a-zA-Z0-9_-]{1,150}$/.test(k) && typeof x === "string",
          )
          .map(([k, x]) => [
            k,
            k.startsWith("img") ? image(x) : String(x).slice(0, 10000),
          ]),
      );
    }
    return [item];
  });
}

// Both the settings panel and page renderer use these same field names.
export function blockFields(kind: Kind, c: Content, p?: SiteProject) {
  const fields: {
    key: string;
    label: string;
    value: string;
    mobile?: string;
  }[] = [];
  const text = (key: string, label: string, value = "") =>
    fields.push({ key, label, value });
  const img = (key: string, label: string, value = "", mobile = "") =>
    fields.push({ key: "img" + key, label, value, mobile });
  switch (kind) {
    case "top":
      text("kicker", "Dòng giới thiệu", c.hero.kicker);
      text("title", "Tiêu đề", c.hero.title);
      text("scroll", "Gợi ý cuộn", c.hero.scroll);
      text("mark", "Chữ lớn", c.wordmark);
      img("hero", "Banner", c.hero.image, c.hero.mobileImage);
      break;
    case "about":
      text("title", "Tiêu đề", c.about.title);
      c.about.paragraphs.forEach((a, i) =>
        text("p" + a.id, "Đoạn " + (i + 1), a.text),
      );
      break;
    case "showcase":
      img("about", "Ảnh giới thiệu", c.about.image, c.about.mobileImage);
      break;
    case "work":
      text("title", "Tiêu đề", c.work.title);
      text("muted", "Chữ mờ", c.work.muted);
      text("text", "Mô tả", c.work.text);
      c.work.projects.forEach((a) => {
        text("p" + a.id, "Tên · " + a.title, a.title);
        img(a.id, a.title, a.cover, a.mobileImage);
      });
      break;
    case "highlights":
      text("title", "Tiêu đề", c.notes.title);
      text("muted", "Chữ mờ", c.notes.muted);
      c.notes.items.forEach((a) => {
        const project = c.work.projects.find((q) =>
          a.projectId ? q.id === a.projectId : q.title === a.name,
        );
        text(
          "n" + a.id,
          "Tên · " + a.name,
          a.design?.title ?? project?.title ?? a.name,
        );
        text(
          "d" + a.id,
          "Mô tả",
          a.design?.description ?? (project ? "" : a.text),
        );
        img(
          a.id,
          "Bìa · " + a.name,
          a.design?.cover ?? project?.cover,
          a.design?.mobile ?? project?.mobileImage,
        );
      });
      break;
    case "skills":
      c.skills.forEach((a, i) =>
        text("s" + a.id, "Kỹ năng " + (i + 1), a.text),
      );
      break;
    case "craft":
      text("title", "Tiêu đề", c.craft.title);
      c.craft.items.forEach((a) => {
        text("t" + a.id, "Tên", a.title);
        text("d" + a.id, "Mô tả", a.text);
      });
      break;
    case "experience":
      text("title", "Tiêu đề", c.experience.title);
      c.experience.items.forEach((a) => {
        text("r" + a.id, "Vai trò", a.role);
        text("c" + a.id, "Công ty", a.company);
        text("p" + a.id, "Thời gian", a.period);
        text("d" + a.id, "Chi tiết", a.items.join("\n"));
      });
      break;
    case "contact":
      text("title", "Tiêu đề", c.contact.title);
      text("kicker", "Nhãn", c.contact.kicker);
      text("email", "Email", c.contact.email);
      text("mark", "Chữ lớn", c.wordmark);
      text("copyright", "Bản quyền", c.contact.copyright);
      c.contact.links.forEach((a) => text("l" + a.id, "Liên kết", a.label));
      break;
    case "intro":
      text("title", "Tên dự án", p?.title);
      text("client", "Khách hàng", p?.client);
      text("category", "Hạng mục", p?.category);
      text("year", "Năm", p?.year);
      img("cover", "Ảnh bìa", p?.cover, p?.mobileImage);
      break;
    case "overview":
      text(
        "text",
        "Mô tả văn bản",
        p?.overview.replace(/<[^>]+>/g, " ").trim(),
      );
      break;
    case "scope":
      text("text", "Mỗi dòng một mục", p?.scope.join("\n"));
      break;
    case "gallery":
      p?.gallery.forEach((a, i) => {
        img(a.id, "Ảnh " + (i + 1), a.src, a.mobileImage);
        text("t" + a.id, "Chú thích", a.text);
      });
      break;
    case "more":
      c.work.projects
        .filter((a) => a.id !== p?.id)
        .forEach((a) => text("p" + a.id, "Tên thẻ · "+a.title, a.title));
      break;
    case "back":
      text("text", "Nhãn liên kết");
      break;
    default:
      if (kind !== "image") {
        text("title", "Tiêu đề");
        text("text", "Nội dung");
      }
      if (kind !== "text") img("custom", "Ảnh");
  }
  return fields;
}

export function snapshot(kind: Kind, c: Content, p?: SiteProject) {
  return Object.fromEntries(
    blockFields(kind, c, p).flatMap((f) => [
      [f.key, f.value],
      ...(f.mobile === undefined ? [] : [[f.key + "-mobile", f.mobile]]),
    ]),
  ) as Record<string, string>;
}

import { linked, settings } from "./highlights";
export function applyHome(c: Content, b: Block): Content {
  const v = b.values;
  if (!v) return c;
  const { hero, about, work, notes, skills, craft, experience, contact } = c;
  const image = (id: string, src: string, mobile?: string) => ({
    image: v["img" + id] ?? src,
    mobileImage: v["img" + id + "-mobile"] ?? mobile,
  });
  switch (b.kind) {
    case "top":
      return {
        ...c,
        wordmark: v.mark ?? c.wordmark,
        hero: {
          ...hero,
          ...image("hero", hero.image, hero.mobileImage),
          title: v.title ?? hero.title,
          kicker: v.kicker ?? hero.kicker,
          scroll: v.scroll ?? hero.scroll,
        },
      };
    case "about":
      return {
        ...c,
        about: {
          ...about,
          title: v.title ?? about.title,
          paragraphs: about.paragraphs.map((a) => ({
            ...a,
            text: v["p" + a.id] ?? a.text,
          })),
        },
      };
    case "showcase":
      return {
        ...c,
        about: { ...about, ...image("about", about.image, about.mobileImage) },
      };
    case "work":
      return {
        ...c,
        work: {
          ...work,
          title: v.title ?? work.title,
          muted: v.muted ?? work.muted,
          text: v.text ?? work.text,
          projects: work.projects.map((a) => ({
            ...a,
            title: v["p" + a.id] ?? a.title,
            cover: v["img" + a.id] ?? a.cover,
            mobileImage: v["img" + a.id + "-mobile"] ?? a.mobileImage,
          })),
        },
      };
    case "highlights":
      return {
        ...c,
        notes: {
          ...notes,
          title: v.title ?? notes.title,
          muted: v.muted ?? notes.muted,
          items: notes.items.map((a) => {
            const d = settings(a, linked(a, work.projects));
            return {
              ...a,
              design: {
                ...d,
                title: v["n" + a.id] ?? d.title,
                description: v["d" + a.id] ?? d.description,
                cover: v["img" + a.id] ?? d.cover,
                mobile: v["img" + a.id + "-mobile"] ?? d.mobile,
              },
            };
          }),
        },
      };
    case "skills":
      return {
        ...c,
        skills: skills.map((a) => ({ ...a, text: v["s" + a.id] ?? a.text })),
      };
    case "craft":
      return {
        ...c,
        craft: {
          ...craft,
          title: v.title ?? craft.title,
          items: craft.items.map((a) => ({
            ...a,
            title: v["t" + a.id] ?? a.title,
            text: v["d" + a.id] ?? a.text,
          })),
        },
      };
    case "experience":
      return {
        ...c,
        experience: {
          ...experience,
          title: v.title ?? experience.title,
          items: experience.items.map((a) => ({
            ...a,
            role: v["r" + a.id] ?? a.role,
            company: v["c" + a.id] ?? a.company,
            period: v["p" + a.id] ?? a.period,
            items: v["d" + a.id]?.split("\n") ?? a.items,
          })),
        },
      };
    case "contact":
      return {
        ...c,
        wordmark: v.mark ?? c.wordmark,
        contact: {
          ...contact,
          title: v.title ?? contact.title,
          kicker: v.kicker ?? contact.kicker,
          email: v.email ?? contact.email,
          copyright: v.copyright ?? contact.copyright,
          links: contact.links.map((a) => ({
            ...a,
            label: v["l" + a.id] ?? a.label,
          })),
        },
      };
    default:
      return c;
  }
}
export function applyCase(p: SiteProject, b: Block) {
  const v = b.values;
  if (!v) return p;
  return {
    ...p,
    title: v.title ?? p.title,
    client: v.client ?? p.client,
    year: v.year ?? p.year,
    category: v.category ?? p.category,
    cover: v.imgcover ?? p.cover,
    mobileImage: v["imgcover-mobile"] ?? p.mobileImage,
    scope: v.text?.split("\n") ?? p.scope,
    gallery: p.gallery.map((a) => ({
      ...a,
      src: v["img" + a.id] ?? a.src,
      mobileImage: v["img" + a.id + "-mobile"] ?? a.mobileImage,
      text: v["t" + a.id] ?? a.text,
    })),
  };
}

import {cleanRelated} from "./related";
