import Link from "next/link";
import { ContactForm } from "@/components/ContactForm";
import { Icon } from "@/components/Icons";
import { Words } from "@/components/Words";
import { experience, notes, profile, projects } from "@/lib/content";

export function HomePage() {
  return (
    <>
      <main id="top">
        <section className="hero">
          <div className="glow" data-glow="" />
          <div className="hero-block">
            <div className="corners">
              <Icon name="star4" className="icon spin" />
              <Icon name="spark" className="icon spin" />
              <Icon name="cross" className="icon spin" />
              <Icon name="dots" className="icon spin" />
            </div>
            <h1 className="serif" aria-label="hi, I’m an. Graphic Designer.">
              <span className="row r1 rise" style={{ ["--d" as string]: ".4s" }} aria-hidden="true">
                <span style={{ letterSpacing: "-0.08em" }}>hi, I’m </span>
                <span className="it" style={{ letterSpacing: "-0.09em" }}>
                  a
                </span>
                <span style={{ letterSpacing: "-0.08em" }}>n</span>
              </span>
              <span className="row r2 rise" style={{ ["--d" as string]: ".6s" }} aria-hidden="true">
                <span style={{ letterSpacing: "-0.06em" }}>Graphic</span>
              </span>
              <span className="row r3 rise" style={{ ["--d" as string]: ".8s" }} aria-hidden="true">
                <span>
                  <span style={{ letterSpacing: "-0.06em" }}>D</span>
                  <span className="it" style={{ letterSpacing: "-0.1em" }}>
                    e
                  </span>
                  <span style={{ letterSpacing: "-0.08em" }}>s</span>
                  <span className="it" style={{ letterSpacing: "-0.09em" }}>
                    i
                  </span>
                  <span style={{ letterSpacing: "-0.06em" }}>g</span>
                  <span style={{ letterSpacing: "-0.09em" }}>n</span>
                  <span style={{ letterSpacing: "-0.06em" }}>e</span>
                  <span style={{ letterSpacing: "-0.04em" }}>r.</span>
                </span>
              </span>
            </h1>
          </div>
          <p className="small soft scroll-hint">(SCROLL DOWN & EXPLORE)</p>
        </section>

        <section className="works" id="works">
          <div className="works-title">
            <div className="works-heading" data-reveal="">
              <Icon name="star4" className="icon spin" />
              <h2 className="serif">
                <span className="mask">
                  <span className="rise-line it" style={{ letterSpacing: "-0.04em" }}>
                    selected
                  </span>
                </span>
                <span className="mask">
                  <span className="rise-line it" style={{ letterSpacing: "-0.04em" }}>
                    projects
                  </span>
                </span>
              </h2>
              <p className="small soft">(TAKE A CLOSER LOOK AT SELECTED PROJECTS)</p>
              <Icon name="cross" className="icon spin" />
            </div>
          </div>
          <div className="projects">
            {projects.map((project) => (
              <article className="project" data-reveal="" key={project.slug}>
                {/* Campaign covers cropped from the supplied portfolio PDF. */}
                <div className="cover-wrap" data-parallax={project.slug}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img className="cover" src={project.cover} alt="" />
                </div>
                <div className="strip" />
                <Link className="project-title" href={`/v1/work/${project.slug}`}>
                  <span className="serif num">({project.number})</span>
                  <span className="project-text">
                    <h3 className="serif">
                      {project.title}
                      <span className="arrow-text" aria-hidden="true">
                        →
                      </span>
                    </h3>
                    <span className="small">({project.category})</span>
                  </span>
                </Link>
                <Link className="case serif" href={`/v1/work/${project.slug}`}>
                  View Case Study
                  <span className="case-arrow">
                    <Icon name="arrow" />
                  </span>
                </Link>
                {project.live ? (
                  <a
                    className="live"
                    href={project.live}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open Behance for ${project.title}`}
                  >
                    <Icon name="shine" className="icon mark" />
                  </a>
                ) : null}
              </article>
            ))}
          </div>
        </section>

        <section className="about" id="about-me">
          <div className="slogan">
            <div>
              <p>(WHO AM I)</p>
              <h2 className="serif">
                <span className="mask" data-reveal="">
                  <span className="rise-line">
                    <span style={{ letterSpacing: "-0.07em" }}>C</span>
                    <span style={{ letterSpacing: "-0.09em" }}>r</span>
                    <span style={{ letterSpacing: "-0.12em" }}>e</span>
                    <span style={{ letterSpacing: "-0.06em" }}>a</span>
                    <span style={{ letterSpacing: "-0.05em" }}>t</span>
                    <span style={{ letterSpacing: "-0.11em" }}>i</span>
                    <span style={{ letterSpacing: "-0.12em" }}>v</span>
                    <span style={{ letterSpacing: "-0.09em" }}>i</span>
                    <span style={{ letterSpacing: "-0.06em" }}>ty</span>
                  </span>
                </span>
                <span className="mask" data-reveal="">
                  <span className="rise-line">
                    <span style={{ letterSpacing: "-0.14em" }}>A</span>
                    <span style={{ letterSpacing: "-0.04em" }}>e</span>
                    <span style={{ letterSpacing: "-0.06em" }}>s</span>
                    <span style={{ letterSpacing: "-0.16em" }}>t</span>
                    <span style={{ letterSpacing: "-0.06em" }}>h</span>
                    <span style={{ letterSpacing: "-0.11em" }}>e</span>
                    <span style={{ letterSpacing: "-0.06em" }}>t</span>
                    <span style={{ letterSpacing: "-0.09em" }}>i</span>
                    <span style={{ letterSpacing: "-0.05em" }}>c</span>
                    <span style={{ letterSpacing: "-0.06em" }}>s</span>
                  </span>
                </span>
                <span className="mask" data-reveal="">
                  <span className="rise-line">
                    <span style={{ letterSpacing: "-0.06em" }}>Qu</span>
                    <span style={{ letterSpacing: "-0.1em" }}>a</span>
                    <span style={{ letterSpacing: "-0.06em" }}>l</span>
                    <span style={{ letterSpacing: "-0.09em" }}>i</span>
                    <span style={{ letterSpacing: "-0.06em" }}>ty</span>
                  </span>
                </span>
              </h2>
            </div>
          </div>
          <div className="bio">
            <Icon name="ring" className="icon spin" />
            <div className="bio-text">
              <p>
                <Words id="bio" text={profile.bio} />
              </p>
              <p>
                <Words id="goal" text={profile.goal} />
              </p>
              <ul className="jobs">
                {experience.map((job, index) => (
                  <li data-reveal="" key={`${job.company}-${job.period}`} style={{ ["--d" as string]: `${index * 0.08}s` }}>
                    <strong>
                      {job.role} · {job.company}
                    </strong>
                    <span>
                      {job.period}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <Icon name="cross" className="icon spin" />
          </div>
        </section>

        <section className="testimonials">
          <div className="reviews">
            <div className="reviews-heading">
              <p>( FROM THE WORK )</p>
              <h2 className="serif mask" data-reveal="">
                <span className="rise-line it" style={{ letterSpacing: "-0.04em" }}>
                  what the work holds…
                </span>
              </h2>
            </div>
            <div className="cards">
              <div className="col">
                {notes
                  .filter((_, index) => index % 2 === 0)
                  .map((note, index) => (
                    <article className="card" data-reveal="" key={note.name} style={{ order: index * 2, ["--d" as string]: `${index * 0.1}s` }}>
                      <div className="card-text">
                        <p>
                          <Words id={`note-${note.href.replace("/work/", "")}`} text={note.text} />
                        </p>
                      </div>
                      <Link className="review small" href={`/v1${note.href}`}>
                        View case study
                        <Icon name="external" />
                      </Link>
                      <div className="card-foot">
                        <div>
                          <p className="name">{note.name}</p>
                          <p className="role">{note.role}</p>
                        </div>
                      </div>
                    </article>
                  ))}
              </div>
              <div className="col">
                {notes
                  .filter((_, index) => index % 2 === 1)
                  .map((note, index) => (
                    <article className="card" data-reveal="" key={note.name} style={{ order: index * 2 + 1, ["--d" as string]: `${index * 0.1 + 0.05}s` }}>
                      <div className="card-text">
                        <p>
                          <Words id={`note-${note.href.replace("/work/", "")}`} text={note.text} />
                        </p>
                      </div>
                      <Link className="review small" href={`/v1${note.href}`}>
                        View case study
                        <Icon name="external" />
                      </Link>
                      <div className="card-foot">
                        <div>
                          <p className="name">{note.name}</p>
                          <p className="role">{note.role}</p>
                        </div>
                      </div>
                    </article>
                  ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="contact" id="footer-contact">
        <div className="glow" />
        <p className="contact-label">(CONTACT DETAILS)</p>
        <div className="contact-heading" data-reveal="">
          <div className="corners">
            <Icon name="star4" className="icon spin" />
            <Icon name="spark" className="icon spin" />
            <Icon name="cross" className="icon spin" />
            <Icon name="dots" className="icon spin" />
          </div>
          <h2 className="serif">
            <span className="mask">
              <span className="rise-line it">let’s create</span>
            </span>
            <span className="mask">
              <span className="rise-line it">something</span>
            </span>
            <span className="mask">
              <span className="rise-line it">together</span>
            </span>
          </h2>
        </div>
        <div className="contact-grid" data-reveal="">
          <div className="social">
            <h3 className="serif">Social</h3>
            <div className="social-links">
              <a href={profile.behance} target="_blank" rel="noopener noreferrer">
                <Icon name="behance" />
                <span className="line">Behance</span>
              </a>
              <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">
                <Icon name="linkedin" />
                <span className="line">LinkedIn</span>
              </a>
              <a href={`tel:${profile.phone.replace(/[^\d+]/g, "")}`}>
                <Icon name="mail" />
                <span className="line">{profile.phone}</span>
              </a>
              <p className="soft">{profile.location}</p>
            </div>
          </div>
          <a className="email serif" href={`mailto:${profile.email}`}>
            <span className="line">{profile.email}</span>
            <Icon name="cross" className="icon spin" />
          </a>
          <ContactForm />
        </div>
        <p className="small soft copyright">(© 2027 QUANG TAN AN)</p>
      </footer>
    </>
  );
}
