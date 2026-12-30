import { typeCSS } from "@/lib/typography";
import { V2Chrome } from "@/components/v2/V2Chrome";
import { fontFamily, fonts } from "@/lib/fonts";
import type { Language } from "@/lib/languages";
import { languagesOf, rootOf } from "@/lib/site";
import { contentOf, readSite } from "@/lib/site-store";

/** Navigation, menu and theme around every page of one language. */
export function V2Shell({ language, children }: { language: Language; children: React.ReactNode }) {
  const site = readSite();
  const content = contentOf(language);
  // The same project can have another address in each language, so match them by id.
  const languages = languagesOf(site).map((code) => {
    const projects = contentOf(code).work.projects;
    const slugs: Record<string, string> = {};
    for (const { id, slug } of content.work.projects) {
      const twin = projects.find((project) => project.id === id);
      if (twin) slugs[slug] = twin.slug;
    }
    return { code, root: rootOf(site, code), slugs };
  });

  return (
    <V2Chrome
      language={language}
      languages={languages}
      theme={site.theme}
      name={content.name}
      role={content.role}
      city={content.city}
      timeZone={site.timeZone}
      links={content.contact.links}
      font={fontFamily(site.font)}
    >
      <style id="site-typography">{typeCSS(site.typography, fonts)}</style>
      {children}
    </V2Chrome>
  );
}
