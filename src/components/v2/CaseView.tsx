"use client";
import {Related} from "./Related";
import {recommendations} from "@/lib/related";
import Link from "next/link";
import { V2Motion } from "@/components/v2/V2Motion";
import { V2Words } from "@/components/v2/V2Words";
import { type Language, LANGUAGES } from "@/lib/languages";

import { sectionNode, customNode, useSectionDraft } from "./SectionStyle";
import { initialLayout, type Block, applyCase } from "@/lib/sections";
import type { Content } from "@/lib/site";
export function CaseView({
  initial,
  language,
  root,
  projectId,
}: {
  projectId: string;
  initial: Content;
  language: Language;
  root: string;
}) {
  const current = useSectionDraft(initial, language);
  const projects = current.work.projects;
  const index = projects.findIndex((a) => a.id === projectId);
  if (index < 0) return null;
  const blocks = projects[index].layout ?? initialLayout(true);
  return (
    <V2Motion editing={current !== initial}>
      <article className="v2-case">
        {blocks.map((b) => (b.hidden ? null : sectionNode(b, render(b))))}
      </article>
    </V2Motion>
  );
  function render(b: Block) {
    const project = applyCase(projects[index], b);
    switch (b.kind) {
      case "intro":
        return (
          <header className="v2-intro">
            <p className="v2-kicker">
              {[
                String(index + 1).padStart(2, "0"),
                project.client,
                project.year,
              ]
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
                    {project.mobileImage && (
                      <source
                        media="(max-width: 809px)"
                        srcSet={project.mobileImage}
                      />
                    )}
                    <img
                      src={project.cover || project.mobileImage}
                      alt={project.title}
                    />
                  </picture>
                </div>
              </div>
            ) : null}
          </header>
        );
      case "overview":
        return b.values?.text !== undefined ? (
          <div
            className="v2-case-copy rich"
            data-v2-reveal=""
            style={{ whiteSpace: "pre-line" }}
          >
            {b.values.text}
          </div>
        ) : (
          <div
            className="v2-case-copy rich"
            data-v2-reveal=""
            dangerouslySetInnerHTML={{
              __html:
                initial.work.projects.find((a) => a.id === projectId)
                  ?.overview ?? "",
            }}
          />
        );
      case "scope":
        return (
          <p className="v2-case-scope" data-v2-reveal="">
            {project.scope.join(" · ")}
          </p>
        );
      case "gallery":
        return (
          <div className="v2-case-gallery">
            {project.gallery.map((shot) => (
              <figure key={shot.id} data-v2-reveal="">
                {shot.src || shot.mobileImage ? (
                  <picture>
                    {shot.mobileImage && (
                      <source
                        media="(max-width: 809px)"
                        srcSet={shot.mobileImage}
                      />
                    )}
                    <img src={shot.src || shot.mobileImage} alt="" />
                  </picture>
                ) : null}
                {shot.text ? <figcaption>{shot.text}</figcaption> : null}
              </figure>
            ))}
          </div>
        );
      case "back":
        return (
          <p>
            <Link href={`${root || "/"}#work`}>
              {b.values?.text ?? LANGUAGES[language].ui.backToWork}
            </Link>
          </p>
        );
      case "more": {
        const cards=recommendations(current,projects[index],b.related?.ids);
        return cards.length ? <section className="v2-related">
          <Related cards={cards} options={b.related} root={root} vi={language==="vi"} values={b.values}/>
        </section> : null;
      }
      default:
        return customNode(b);
    }
  }
}
