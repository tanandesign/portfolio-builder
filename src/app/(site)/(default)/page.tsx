import { homeMetadata, V2Home } from "@/components/v2/V2Home";
import { readSite } from "@/lib/site-store";

export const generateMetadata = () => homeMetadata(readSite().defaultLanguage);

export default function HomePage() {
  return <V2Home language={readSite().defaultLanguage} />;
}
