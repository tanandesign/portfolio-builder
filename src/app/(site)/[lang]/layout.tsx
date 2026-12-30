import { notFound } from "next/navigation";
import { V2Shell } from "@/components/v2/V2Shell";
import { hasLanguage, readSite } from "@/lib/site-store";
import { languagesOf } from "@/lib/site";

type Props = { children: React.ReactNode; params: Promise<{ lang: string }> };

/** Prerendered per address, so there is no loading state to show first. */
export const instant = false;

/** Includes the default language, so its /en style address keeps working too. */
export const generateStaticParams = () => languagesOf(readSite()).map((lang) => ({ lang }));

export default async function LanguageLayout({ children, params }: Props) {
  const { lang } = await params;
  if (!hasLanguage(lang)) notFound();
  return <V2Shell language={lang}>{children}</V2Shell>;
}
