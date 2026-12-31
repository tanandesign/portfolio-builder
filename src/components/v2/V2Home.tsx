import {HomeView} from "./HomeView";
import type { Metadata } from "next";
import { type Language } from "@/lib/languages";
import { languagesOf, rootOf } from "@/lib/site";
import { contentOf, readSite } from "@/lib/site-store";

export function homeMetadata(language: Language): Metadata {
  const site = readSite();
  const { name, role, hero } = contentOf(language);
  const languages = Object.fromEntries(
    languagesOf(site).map((code) => [code, rootOf(site, code) || "/"]),
  );
  return {
    title: [name, role].filter(Boolean).join(" — "),
    description: hero.title,
    alternates: { canonical: languages[language], languages },
  };
}

export function V2Home({ language }: { language: Language }) {
  const site = contentOf(language);
  const data = readSite();
  const root = rootOf(data, language);
 return <HomeView initial={site} english={data.languages.en?.hero} language={language} root={root}/>;
}
