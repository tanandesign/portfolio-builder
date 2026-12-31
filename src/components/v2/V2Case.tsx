import {CaseView} from "./CaseView";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { type Language } from "@/lib/languages";
import { languagesOf, rootOf } from "@/lib/site";
import { contentOf, plainText, readSite } from "@/lib/site-store";

export function caseMetadata(language: Language, slug: string): Metadata {
  const site = readSite();
  const content = contentOf(language);
  const project = content.work.projects.find((item) => item.slug === slug);
  if (!project) return {};
  const languages: Record<string, string> = {};
  for (const code of languagesOf(site)) {
    const twin = contentOf(code).work.projects.find((item) => item.id === project.id);
    if (twin) languages[code] = `${rootOf(site, code)}/work/${twin.slug}`;
  }
  return {
    title: `${project.title} — ${content.name}`,
    description: plainText(project.overview),
    alternates: { canonical: languages[language], languages },
  };
}

/** One project's own page. */
export function V2Case({ language, slug }: { language: Language; slug: string }) {
  const { projects } = contentOf(language).work;
  const root = rootOf(readSite(), language);
  const index = projects.findIndex((item) => item.slug === slug);
  if (index < 0) notFound();
  const project = projects[index];

 return <CaseView initial={contentOf(language)} projectId={project.id} language={language} root={root}/>;
}
