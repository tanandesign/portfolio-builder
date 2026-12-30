import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { V2Contact } from "@/components/v2/V2Contact";
import { V2Motion } from "@/components/v2/V2Motion";
import { V2Notes } from "@/components/v2/V2Notes";
import { V2Words } from "@/components/v2/V2Words";
import { type Language, LANGUAGES } from "@/lib/languages";
import { isWeb, languagesOf, rootOf, toHref } from "@/lib/site";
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
  const root = rootOf(readSite(), language);
  const { ui } = LANGUAGES[language];
  const { hero, about, work, notes, skills, craft, experience, contact } = site;
  const letters = Array.from(site.wordmark);
  const fit = { "--n": letters.length } as CSSProperties;
  // Half of the marquee must be wider than any screen, or the loop shows a gap.
  const strip = Array.from({ length: Math.ceil(24 / (skills.length || 1)) }, () => skills).flat();

  return (
    <V2Motion>
      <main>
        <section className="v2-hero" id="top">
          <div className="v2-hero-back" aria-hidden="true">
            {hero.image || hero.mobileImage ? (
              <div className="v2-banner" style={{ "--dim": `${hero.dim}%` } as CSSProperties}>
                <picture>
                  {hero.mobileImage && <source media="(max-width: 809px)" srcSet={hero.mobileImage} />}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={hero.image || hero.mobileImage} alt="" fetchPriority="high" />
                </picture>
              </div>
            ) : (
              <div className="v2-glow" />
            )}
            <p className="v2-mark" style={fit}>
              <span className="joined" aria-hidden="true" style={{ "--i": 0 } as CSSProperties}>{site.wordmark}</span>
              {letters.map((letter, index) => (
                <span key={index} style={{ "--i": index } as CSSProperties}>
                  {letter === " " ? "\u00a0" : letter}
                </span>
              ))}
            </p>
          </div>
          <div className="v2-hero-copy v2-intro">
            <p className="v2-kicker">{hero.kicker}</p>
            <h1>
              <V2Words text={hero.title} />
            </h1>
            <p className="v2-scroll">{hero.scroll}</p>
          </div>
        </section>

        <section className="v2-about" id="about">
          <h2>
            <V2Words text={about.title} />
          </h2>
          <div className="v2-about-grid">
            {about.paragraphs.map((paragraph) => (
              <p key={paragraph.id} data-v2-reveal="">
                {paragraph.text}
              </p>
            ))}
          </div>
        </section>

        {about.image || about.mobileImage ? (
          <section className="v2-showcase" aria-label={about.imageAlt || undefined}>
            <div className="v2-showcase-frame" data-v2-zoom="">
              <picture>
                {about.mobileImage && <source media="(max-width: 809px)" srcSet={about.mobileImage} />}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={about.image || about.mobileImage} alt={about.imageAlt} />
              </picture>
            </div>
          </section>
        ) : null}

        <section className="v2-work" id="work">
          <div className="v2-work-head">
            <h2>
              <V2Words text={work.title} muted={work.muted} />
            </h2>
            <p data-v2-reveal="">{work.text}</p>
          </div>
          <div className="v2-grid">
            {work.projects.map((project) => (
              <Link
                className="v2-card"
                href={`${root}/work/${project.slug}`}
                key={project.id}
                data-v2-reveal=""
              >
                <div className="v2-tags">
                  {[project.category, project.client].filter(Boolean).map((tag, index) => (
                    <span key={index}>{tag}</span>
                  ))}
                </div>
                <div className="v2-card-media">
                  {project.cover || project.mobileImage ? (
                    <div data-v2-drift="">
                      <picture>
                        {project.mobileImage && <source media="(max-width: 809px)" srcSet={project.mobileImage} />}
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={project.cover || project.mobileImage} alt="" />
                      </picture>
                    </div>
                  ) : null}
                </div>
                <h3>{project.title}</h3>
                <p>{[project.client, project.category].filter(Boolean).join(", ")}</p>
              </Link>
            ))}
          </div>
        </section>

        {notes.items.length ? (
          <section className="v2-notes" id="highlights">
            <h2>
              <V2Words text={notes.title} muted={notes.muted} />
            </h2>
            {/* A new key restarts the carousel when cards are added or removed. */}
            <V2Notes key={notes.items.length} notes={notes.items} show={ui.show} />
          </section>
        ) : null}

        {skills.length ? (
          <section className="v2-skills" id="skills" aria-label={ui.skills}>
            <div
              className="v2-marquee"
              style={{ "--time": `${strip.length * 3.1}s` } as CSSProperties}
            >
              {[...strip, ...strip].map((skill, index) => (
                <span key={index} aria-hidden={index >= skills.length || undefined}>
                  {skill.text}
                </span>
              ))}
            </div>
          </section>
        ) : null}

        <section className="v2-craft" id="craft">
          <h2>
            <V2Words text={craft.title} />
          </h2>
          <div className="v2-craft-grid">
            {craft.items.map((item) => (
              <article className="v2-craft-card" key={item.id}>
                <h3>{item.title}</h3>
                <p className="v2-info">{ui.info}</p>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="v2-experience" id="experience">
          <h2>
            <V2Words text={experience.title} />
          </h2>
          <div className="v2-exp-grid">
            {experience.items.map((job) => (
              <article className="v2-exp" key={job.id} data-v2-reveal="">
                {job.period ? <p className="v2-pill">{job.period}</p> : null}
                <h3>{job.role}</h3>
                <p className="v2-company">{job.company}</p>
                <ul>
                  {job.items.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        <section className="v2-contact" id="contact">
          <p className="v2-kicker">{contact.kicker}</p>
          <h2>
            <V2Words text={contact.title} />
          </h2>
          <a className="v2-cta" data-v2-reveal="" href={`mailto:${contact.email}`}>
            {ui.getInTouch}
          </a>
          <div className="v2-contact-grid" data-v2-reveal="">
            <div>
              {contact.links.map((link) => {
                const href = toHref(link.url);
                if (!href) return null;
                return (
                  <a
                    key={link.id}
                    href={href}
                    {...(isWeb(href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  >
                    {link.label || link.url}
                  </a>
                );
              })}
            </div>
            <V2Contact email={contact.email} language={language} />
          </div>
          <p className="v2-giant" style={fit} aria-hidden="true">
            {site.wordmark}
          </p>
          <p className="v2-copy">{[contact.copyright, site.name].filter(Boolean).join(" ")}</p>
        </section>
      </main>
    </V2Motion>
  );
}
