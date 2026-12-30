import { V2Shell } from "@/components/v2/V2Shell";
import { readSite } from "@/lib/site-store";

export default function DefaultLayout({ children }: { children: React.ReactNode }) {
  return <V2Shell language={readSite().defaultLanguage}>{children}</V2Shell>;
}
