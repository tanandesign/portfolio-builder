import { caseMetadata, V2Case } from "@/components/v2/V2Case";
import { readSite, slugsOf } from "@/lib/site-store";

type Props = { params: Promise<{ slug: string }> };

/** Prerendered per address, so there is no loading state to show first. */
export const instant = false;

export const generateStaticParams = () =>
  slugsOf(readSite().defaultLanguage).map((slug) => ({ slug }));

export async function generateMetadata({ params }: Props) {
  return caseMetadata(readSite().defaultLanguage, (await params).slug);
}

export default async function ProjectPage({ params }: Props) {
  return <V2Case language={readSite().defaultLanguage} slug={(await params).slug} />;
}
