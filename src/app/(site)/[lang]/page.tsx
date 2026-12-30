import { notFound } from "next/navigation";
import { homeMetadata, V2Home } from "@/components/v2/V2Home";
import { hasLanguage } from "@/lib/site-store";

type Props = { params: Promise<{ lang: string }> };

/** Prerendered per address, so there is no loading state to show first. */
export const instant = false;

export async function generateMetadata({ params }: Props) {
  const { lang } = await params;
  return hasLanguage(lang) ? homeMetadata(lang) : {};
}

export default async function LanguageHomePage({ params }: Props) {
  const { lang } = await params;
  if (!hasLanguage(lang)) notFound();
  return <V2Home language={lang} />;
}
