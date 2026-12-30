import Link from "next/link";
import { notFound } from "next/navigation";
import { Words } from "@/components/Words";
import { getProject, projects } from "@/lib/content";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return { title: "Project" };
  return {
    title: `${project.title} — Quang Tan An`,
    description: project.overview,
  };
}

export default async function WorkPage({ params }: Props) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  return (
    <article className="case-page">
      <p className="small soft">
        ({project.number}) {project.client} · {project.year}
      </p>
      <h1 className="serif mask" data-reveal="">
        <span className="rise-line">{project.title}</span>
      </h1>
      <p className="small">({project.category})</p>
      <div className="case-hero" data-parallax="case-hero" data-reveal="">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={project.cover} alt={project.title} />
      </div>
      <p>
        <Words id="overview" text={project.overview} />
      </p>
      <p className="soft" style={{ marginTop: "1rem" }}>
        {project.scope.join(" · ")}
      </p>
      <div className="gallery">
        {project.gallery.map((src) => (
          <figure className="shot" data-reveal="" key={src}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt="" />
          </figure>
        ))}
      </div>
      <p style={{ marginTop: "2rem" }}>
        <Link href="/v1#works">← Back to selected projects</Link>
      </p>
      <div className="more-projects">
        <p className="small soft">More projects</p>
        {projects
          .filter((item) => item.slug !== project.slug)
          .map((item) => (
            <p key={item.slug}>
              <Link href={`/v1/work/${item.slug}`}>
                ({item.number}) {item.title}
              </Link>
            </p>
          ))}
      </div>
    </article>
  );
}
