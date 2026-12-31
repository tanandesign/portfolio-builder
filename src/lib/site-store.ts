import { cleanTypography } from "./typography";
import "server-only";

import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { rename, writeFile } from "node:fs/promises";
import path from "node:path";
import sanitizeHtml from "sanitize-html";
import { isLanguage, type Language, LANGUAGE_CODES } from "@/lib/languages";
import { type Content, languagesOf, type Site } from "@/lib/site";

const FILE = path.join(process.cwd(), "content", "site.json");

/** Synchronous on purpose: Next.js prerenders pages that only do synchronous reads. */
export function readSite(): Site {
  return JSON.parse(readFileSync(FILE, "utf8"));
}

export const hasLanguage = (code: string): code is Language =>
  languagesOf(readSite()).some((known) => known === code);

export function contentOf(language: Language): Content {
  const content = readSite().languages[language];
  if (!content) throw new Error(`content/site.json has no "${language}" copy`);
  return content;
}

/** Project addresses for generateStaticParams, which needs at least one. */
export function slugsOf(language: Language) {
  const slugs = contentOf(language).work.projects.map(({ slug }) => slug);
  return slugs.length ? slugs : ["none"];
}

/** Rich text as one plain line, for search results. */
export const plainText = (html: string) =>
  sanitizeHtml(html.replace(/<(br|\/p|\/h\d|\/li)\b/g, " $&"), { allowedTags: [] })
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();

export async function writeSite(site: Site) {
  // Write beside the file and swap, so a crash can never leave half a site.
  const draft = `${FILE}.tmp`;
  await writeFile(draft, `${JSON.stringify(site, null, 2)}\n`, "utf8");
  await rename(draft, FILE);
}

export function slugify(text: string) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f’']/g, "")
    .replace(/[đĐ]/g, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

type Raw = Record<string, unknown>;

import { cleanDesign, cleanTags } from "./highlights";
import { cleanBackground } from "./banner";
import { cleanLabels } from "./hero-labels";
import { cleanGrid } from "./grid";
import { cleanCard } from "./card";
const raw = (value: unknown): Raw =>
  value && typeof value === "object" && !Array.isArray(value) ? (value as Raw) : {};
const text = (value: unknown) => (typeof value === "string" ? value.trim().slice(0, 10_000) : "");
const COLOR = /^(#[\da-f]{3,8}|[a-z]+|(rgb|hsl)a?\([\d\s.,%/a-z]+\))$/i;
/** Keeps exactly what the CKEditor toolbar in RichText.tsx can produce. */
const rich = (value: unknown) =>
  sanitizeHtml(typeof value === "string" ? value.slice(0, 200_000) : "", {
    allowedTags: [
      ...["p", "br", "h2", "h3", "h4", "blockquote", "hr", "ul", "ol", "li"],
      ...["strong", "i", "u", "s", "sub", "sup", "a", "span"],
    ],
    allowedAttributes: { a: ["href", "target", "rel"], "*": ["style"] },
    allowedStyles: {
      "*": {
        color: [COLOR],
        "background-color": [COLOR],
        "font-size": [/^\d+(\.\d+)?(px|em|rem|%)$/],
        "font-family": [/^[\w\s"',-]+$/],
        "text-align": [/^(left|right|center|justify)$/],
      },
    },
  }).trim();
const list = (value: unknown) => (Array.isArray(value) ? value : []);
const lines = (value: unknown) => list(value).map(text).filter(Boolean);
const image = (value: unknown) => {
  const src = text(value);
  return /^(\/(?!\/)|https:\/\/)\S+$/.test(src) ? src : "";
};
const timeZone = (value: unknown) => {
  try {
    new Intl.DateTimeFormat("en", { timeZone: text(value) || "x" });
    return text(value);
  } catch {
    return "Asia/Ho_Chi_Minh";
  }
};

/** Rebuilds the site field by field from untrusted input. */
export function cleanSite(input: unknown): Site {
  const site = raw(input);
  const copies = raw(site.languages);
  const languages: Partial<Record<Language, Content>> = {};
  for (const code of LANGUAGE_CODES) {
    if (copies[code]) languages[code] = cleanContent(copies[code]);
  }
  return {
    updatedAt: text(site.updatedAt),
    defaultLanguage: isLanguage(site.defaultLanguage) ? site.defaultLanguage : "en",
    theme: site.theme === "light" ? "light" : "dark",
    font: text(site.font),
    typography: cleanTypography(site.typography),
    timeZone: timeZone(site.timeZone),
    languages,
  };
}

/** One language's copy, with blank rows dropped. */
function cleanContent(input: unknown): Content {
  const site = raw(input);
  const [hero, about, work, notes, craft, experience, contact] = [
    site.hero,
    site.about,
    site.work,
    site.notes,
    site.craft,
    site.experience,
    site.contact,
  ].map(raw);

  const items = <T extends Record<string, unknown>>(value: unknown, read: (item: Raw) => T) => {
    const seen = new Set<string>();
    return list(value)
      .map(raw)
      .map((item) => {
        let id = text(item.id);
        if (!id || seen.has(id)) id = randomUUID();
        seen.add(id);
        return { id, ...read(item) };
      })
      .filter(({ id, ...rest }) => id && Object.values(rest).some((field) => (typeof field === "string" || Array.isArray(field)) && field.length > 0));
  };

  const slugs = new Set<string>();
  const uniqueSlug = (wanted: string) => {
    const base = slugify(wanted) || "project";
    let slug = base;
    for (let n = 2; slugs.has(slug); n++) slug = `${base}-${n}`;
    slugs.add(slug);
    return slug;
  };

  return {
    layout: cleanLayout(site.layout,false,image),
    name: text(site.name),
    wordmark: text(site.wordmark).slice(0, 12),
    role: text(site.role),
    city: text(site.city),
    hero: {
      followEnglish: hero.followEnglish !== false,
      background: cleanBackground(hero.background),
      labels: cleanLabels(hero.labels),
      kicker: text(hero.kicker),
      title: text(hero.title),
      scroll: text(hero.scroll),
      image: image(hero.image),
      mobileImage: image(hero.mobileImage),
      dim: Math.min(90, Math.max(0, Math.round(Number(hero.dim)) || 0)),
    },
    about: {
      title: text(about.title),
      paragraphs: items(about.paragraphs, (item) => ({ text: text(item.text) })),
      image: image(about.image),
      mobileImage: image(about.mobileImage),
      imageAlt: text(about.imageAlt),
    },
    work: {
      grid: cleanGrid(work.grid),
      title: text(work.title),
      muted: text(work.muted),
      text: text(work.text),
      projects: items(work.projects, (item) => ({
        title: text(item.title),
        category: text(item.category),
        client: text(item.client),
        year: text(item.year),
        layout: cleanLayout(item.layout,true,image),
        hidden: item.hidden === true || undefined,
        cover: image(item.cover),
        card: cleanCard(item.card),
        mobileImage: image(item.mobileImage),
        overview: rich(item.overview),
        scope: lines(item.scope),
        gallery: items(item.gallery, (shot) => ({
          src: image(shot.src),
          mobileImage: image(shot.mobileImage),
          text: text(shot.text),
        })),
        slug: text(item.slug),
      })).map((project) => ({ ...project, slug: uniqueSlug(project.slug || project.title) })),
    },
    notes: {
      tags: cleanTags(notes.tags),
      title: text(notes.title),
      muted: text(notes.muted),
      items: items(notes.items, (item) => ({
        hidden: item.hidden === true,
        design: cleanDesign(item.design, image),
        projectId: text(item.projectId),
        text: text(item.text),
        name: text(item.name),
        role: text(item.role),
      })),
    },
    skills: items(site.skills, (item) => ({ text: text(item.text) })),
    craft: {
      title: text(craft.title),
      items: items(craft.items, (item) => ({ title: text(item.title), text: text(item.text) })),
    },
    experience: {
      title: text(experience.title),
      items: items(experience.items, (item) => ({
        period: text(item.period),
        role: text(item.role),
        company: text(item.company),
        items: lines(item.items),
      })),
    },
    contact: {
      kicker: text(contact.kicker),
      title: text(contact.title),
      email: text(contact.email),
      links: items(contact.links, (item) => ({ label: text(item.label), url: text(item.url) })),
      copyright: text(contact.copyright),
    },
  };
}

import {cleanLayout} from "./sections";
