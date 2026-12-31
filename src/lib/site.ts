/** Shape of content/site.json, edited through /builder. Safe to import anywhere. */

import { type Language, LANGUAGE_CODES } from "@/lib/languages";

export type TextItem = { id: string; text: string };
export type Shot = { id: string; src: string; mobileImage?: string; text: string };

export type SiteProject = {
  hidden?: boolean;
  layout?: import("./sections").Block[];
  card?: import("./card").Card;
  id: string;
  slug: string;
  title: string;
  category: string;
  client: string;
  year: string;
  cover: string;
  mobileImage?: string;
  overview: string;
  scope: string[];
  gallery: Shot[];
};

export type Note = { hidden?: boolean; design?: import("./highlights").Highlight; projectId?: string; id: string; text: string; name: string; role: string };
export type Craft = { id: string; title: string; text: string };
export type Job = { id: string; period: string; role: string; company: string; items: string[] };
export type SiteLink = { id: string; label: string; url: string };

/** One language's copy of everything a visitor reads or sees. */
export type Content = {
  layout?: import("./sections").Block[];
  name: string;
  wordmark: string;
  role: string;
  city: string;
  /** `dim` is how strongly the page colour covers the banner image, in percent. */
  hero: { followEnglish?: boolean; background?: import("./banner").Background; labels?: import("./hero-labels").HeroLabels; kicker: string; title: string; scroll: string; image: string; mobileImage?: string; dim: number };
  about: { title: string; paragraphs: TextItem[]; image: string; mobileImage?: string; imageAlt: string };
  work: { grid?: import("./grid").Grid; title: string; muted: string; text: string; projects: SiteProject[] };
  notes: { tags?: import("./highlights").Tag[]; title: string; muted: string; items: Note[] };
  skills: TextItem[];
  craft: { title: string; items: Craft[] };
  experience: { title: string; items: Job[] };
  contact: { kicker: string; title: string; email: string; links: SiteLink[]; copyright: string };
};

export type Theme = "dark" | "light";

export type Site = {
  updatedAt: string;
  defaultLanguage: Language;
  theme: Theme;
  font: string;
  typography?: import("./typography").Typography;
  timeZone: string;
  /** Always holds the default language; the others start as a clone of it. */
  languages: Partial<Record<Language, Content>>;
};

/** Languages the site is available in, default first. */
export const languagesOf = (site: Site) => [
  site.defaultLanguage,
  ...LANGUAGE_CODES.filter((code) => code !== site.defaultLanguage && site.languages[code]),
];

/** Address prefix of a language: none for the default, "/vi" and so on for the rest. */
export const rootOf = (site: Site, language: Language) =>
  language === site.defaultLanguage ? "" : `/${language}`;

/** Turns what people type ("behance.net/an", an email, a phone number) into a safe href. */
export function toHref(value: string) {
  const text = value.trim();
  if (!text) return "";
  if (/^(https?:\/\/|mailto:|tel:)/i.test(text)) return text;
  if (/^[^\s@/]+@[^\s@/]+\.[^\s@/]+$/.test(text)) return `mailto:${text}`;
  if (/^[+(\d][\d\s().+-]{6,}$/.test(text)) return `tel:${text.replace(/[^\d+]/g, "")}`;
  if (/^[a-z][a-z\d+.-]*:/i.test(text) || !text.includes(".")) return "";
  return `https://${text}`;
}

export const isWeb = (href: string) => /^https?:/i.test(href);

export const words = (text: string) => text.split(/\s+/).filter(Boolean);
