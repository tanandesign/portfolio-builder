import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { V2Motion } from "@/components/v2/V2Motion";
import { V2Words } from "@/components/v2/V2Words";
import { type Language, LANGUAGES } from "@/lib/languages";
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

  return (
    <V2Motion>
      <article className="v2-case">
        <header className="v2-intro">
          <p className="v2-kicker">
            {[String(index + 1).padStart(2, "0"), project.client, project.year]
              .filter(Boolean)
              .join(" · ")}
          </p>
          <h1>
            <V2Words text={project.title} />
          </h1>
          <p className="v2-case-cat">{project.category}</p>
          {project.cover || project.mobileImage ? (
            <div className="v2-case-hero">
              <div data-v2-drift="">
                <picture>
                  {project.mobileImage && <source media="(max-width: 809px)" srcSet={project.mobileImage} />}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={project.cover || project.mobileImage} alt={project.title} />
                </picture>
              </div>
            </div>
          ) : null}
        </header>
        {/* CKEditor's own HTML, cleaned by cleanSite before it was stored. */}
        <div
          className="v2-case-copy rich"
          data-v2-reveal=""
          dangerouslySetInnerHTML={{ __html: project.overview }}
        />
        <p className="v2-case-scope" data-v2-reveal="">
          {project.scope.join(" · ")}
        </p>
        <div className="v2-case-gallery">
          {project.gallery.map((shot) => (
            <figure key={shot.id} data-v2-reveal="">
              {shot.src || shot.mobileImage ? (
                <picture>
                  {shot.mobileImage && <source media="(max-width: 809px)" srcSet={shot.mobileImage} />}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={shot.src || shot.mobileImage} alt="" />
                </picture>
              ) : null}
              {shot.text ? <figcaption>{shot.text}</figcaption> : null}
            </figure>
          ))}
        </div>
        <p>
          <Link href={`${root || "/"}#work`}>{LANGUAGES[language].ui.backToWork}</Link>
        </p>
        <div className="v2-more">
          {projects
            .filter((item) => item.slug !== project.slug)
            .map((item) => (
              <Link key={item.slug} href={`${root}/work/${item.slug}`}>
                {item.title}
              </Link>
            ))}
        </div>
      </article>
    </V2Motion>
  );
}
