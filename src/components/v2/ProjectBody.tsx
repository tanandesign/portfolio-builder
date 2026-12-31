import type { SiteProject } from "@/lib/site";

export function ProjectBody({ project, slider = false }: { project: SiteProject; slider?: boolean }) {
  return (
    <>
      <div className="v2-tags">
        {[project.category, project.client].filter(Boolean).map((tag, index) => (
          <span key={index}>{tag}</span>
        ))}
      </div>
      <div className="v2-card-media">
        {project.cover || project.mobileImage ? (
          <div data-v2-drift={slider || project.card?.fit === "contain" ? undefined : ""}>
            <picture>
              {project.mobileImage && <source media="(max-width: 809px)" srcSet={project.mobileImage} />}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img draggable={slider ? false : undefined} src={project.cover || project.mobileImage} alt="" />
            </picture>
          </div>
        ) : null}
      </div>
      <h3>{project.title}</h3>
      <p>{[project.client, project.category].filter(Boolean).join(", ")}</p>
    </>
  );
}
