import type { Site } from "./site";
import type { Language } from "./languages";
let current: Site;
export function setSite(site: Site) { current = site; }
export const readSite = () => current;
export const contentOf = (language: Language) => current.languages[language]!;
export const plainText = (html: string) => html.replace(/<[^>]*>/g, " ");
