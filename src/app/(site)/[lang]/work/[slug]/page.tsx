import { notFound } from "next/navigation";
import { caseMetadata, V2Case } from "@/components/v2/V2Case";
import { languagesOf } from "@/lib/site";
import { hasLanguage, readSite, slugsOf } from "@/lib/site-store";

type Props = { params: Promise<{ lang: string; slug: string }> };

/** Prerendered per address, so there is no loading state to show first. */
export const instant = false;

export const generateStaticParams = () =>
  languagesOf(readSite()).flatMap((lang) => slugsOf(lang).map((slug) => ({ lang, slug })));

export async function generateMetadata({ params }: Props) {
  const { lang, slug } = await params;
  return hasLanguage(lang) ? caseMetadata(lang, slug) : {};
}

export default async function LanguageProjectPage({ params }: Props) {
  const { lang, slug } = await params;
  if (!hasLanguage(lang)) notFound();
  return <V2Case language={lang} slug={slug} />;
}
