"use client";

import gsap from "gsap";
import { type CSSProperties, type PointerEvent, useEffect, useRef, useState } from "react";
import { useMotion } from "@/components/v2/useMotion";
import { HighlightBody } from "./HighlightBody";
import { defaults, linked, type Tag } from "@/lib/highlights";
import { ProjectBody } from "./ProjectBody";
import { type Note, type SiteProject, words } from "@/lib/site";

/**
 * Endless carousel. Each card gets --d, its signed distance from the centre,
 * and v2.css turns that into position, tilt, scale and fade.
 * The filling dot is the autoplay timer: when its animation ends, we advance.
 */
export function V2Notes({ notes, library = defaults, projects, root, show: showLabel }: { library?: Tag[]; projects: SiteProject[]; root: string; notes: Note[]; show: string }) {
  // Short lists repeat so there is always a card on both sides of the centre.
  const copies = notes.length > 1 ? Math.ceil(5 / notes.length) : 1;
  const slides = notes.map(note => ({
    note,
    project: linked(note, projects),
  }));
  const cards = Array.from({ length: copies }, () => slides).flat();
  const count = cards.length;
  const wrap = gsap.utils.wrap(-count / 2, count / 2);
  const toIndex = gsap.utils.wrap(0, count);

  const stage = useRef<HTMLDivElement>(null);
  const position = useRef({ value: 0 });
  const target = useRef(0);
  const drag = useRef({ id: -1, startX: 0, from: 0, lastX: 0, lastTime: 0, speed: 0, moved: false });
  const on = useMotion();
  const [active, setActive] = useState(0);
  const [visible, setVisible] = useState(false);
  const [focused, setFocused] = useState(false);
  const [dragging, setDragging] = useState(false);

  const place = () => {
    const elements = stage.current?.children;
    if (!elements) return;
    for (let i = 0; i < count; i++) {
      const card = elements[i] as HTMLElement;
      card.style.setProperty("--d", wrap(i - position.current.value).toFixed(4));
    }
  };

  const slideTo = (next: number) => {
    target.current = next;
    setActive(toIndex(next));
    gsap.to(position.current, {
      value: next,
      duration: on ? 1.1 : 0,
      ease: "power3.out",
      overwrite: true,
      onUpdate: place,
    });
  };

  const show = (index: number) => slideTo(target.current + wrap(index - toIndex(target.current)));
  const shown = active % notes.length;

  useEffect(() => {
    const element = stage.current;
    const tweened = position.current;
    if (!element) return;
    const watcher = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
      threshold: 0.35,
    });
    watcher.observe(element);
    return () => {
      watcher.disconnect();
      gsap.killTweensOf(tweened);
    };
  }, []);

  // The cards start as one stack and fan out the first time they are seen.
  useEffect(() => {
    const element = stage.current;
    if (!on || !element) return;
    const fan = gsap.fromTo(
      element,
      { "--spread": 0 },
      { "--spread": 1, duration: 1.6, ease: "power4.out", paused: true },
    );
    const watcher = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        fan.play();
        watcher.disconnect();
      },
      { threshold: 0.35 },
    );
    watcher.observe(element);
    return () => {
      watcher.disconnect();
      fan.kill();
      element.style.removeProperty("--spread");
    };
  }, [on]);

  const onDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || count < 2) return;
    gsap.killTweensOf(position.current);
    drag.current = {
      id: event.pointerId,
      startX: event.clientX,
      from: position.current.value,
      lastX: event.clientX,
      lastTime: event.timeStamp,
      speed: 0,
      moved: false,
    };
  };

  const onMove = (event: PointerEvent<HTMLDivElement>) => {
    const state = drag.current;
    if (state.id !== event.pointerId) return;
    const distance = event.clientX - state.startX;
    if (!state.moved) {
      if (Math.abs(distance) < 6) return;
      state.moved = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      setDragging(true);
    }
    const elapsed = event.timeStamp - state.lastTime;
    if (elapsed > 0) state.speed = (event.clientX - state.lastX) / elapsed;
    state.lastX = event.clientX;
    state.lastTime = event.timeStamp;
    const card = event.currentTarget.children[0] as HTMLElement;
    position.current.value = state.from - distance / card.offsetWidth;
    place();
  };

  const onEnd = (event: PointerEvent<HTMLDivElement>) => {
    const state = drag.current;
    if (state.id !== event.pointerId) return;
    state.id = -1;
    setDragging(false);
    if (state.moved) {
      // A quick flick moves one card even when the drag itself was short.
      const flick = Math.abs(state.speed) > 0.4 ? -Math.sign(state.speed) * 0.5 : 0;
      slideTo(Math.round(position.current.value + flick));
      return;
    }
    const card = (event.target as HTMLElement).closest<HTMLElement>("[data-index]");
    if (event.type === "pointerup" && card && !card.matches("a")) show(Number(card.dataset.index));
    else slideTo(target.current);
  };

  return (
    <div
      className="v2-carousel"
      data-paused={!visible || focused || dragging}
      onFocus={(event) => setFocused(event.target.matches(":focus-visible"))}
      onBlur={() => setFocused(false)}
      data-v2-reveal=""
    >
      <div className="v2-dots" hidden={notes.length < 2}>
        {slides.map(({ note, project }, index) => (
          <button
            key={note.id}
            type="button"
            aria-label={`${showLabel} ${note.design?.title || project?.title || note.name}`}
            aria-current={index === shown}
            onClick={() => show(index)}
          >
            {index === shown ? <span onAnimationEnd={() => slideTo(target.current + 1)} /> : null}
          </button>
        ))}
      </div>
      <div
        className="v2-note-stage"
        ref={stage}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onEnd}
        onPointerCancel={onEnd}
      >
        {cards.map(({ note, project }, index) => project || note.design ? (
          <a
            key={`${note.id}-${index}`}
            className={`v2-slide-project v2-card${note.design ? " hl-custom" : ""}`}
            href={project ? `${root}/work/${project.slug}` : undefined}
            draggable={false}
            data-index={index}
            data-highlight-id={note.id}
            data-fit={project?.card?.fit}
            tabIndex={index === active ? 0 : -1}
            aria-hidden={index !== active}
            style={{ "--d": wrap(index) } as CSSProperties}
            onClick={event => {
              if (event.detail && drag.current.moved) event.preventDefault();
            }}
          >
            {note.design ? <HighlightBody data={note.design} library={library} /> : project && <ProjectBody project={project} slider />}
          </a>
        ) : (
          <article
            className="v2-note"
            data-active={index === active}
            data-index={index}
            data-highlight-id={note.id}
            key={`${note.id}-${index}`}
            aria-hidden={index >= notes.length || undefined}
            style={{ "--d": wrap(index) } as CSSProperties}
          >
            <p>
              {words(note.text).map((word, wordIndex) => (
                <span
                  className="v2-note-word"
                  key={`${word}-${wordIndex}`}
                  style={{ "--i": wordIndex } as CSSProperties}
                >
                  {word}{" "}
                </span>
              ))}
            </p>
            <h3>{note.name}</h3>
            <span className="v2-note-role">{note.role}</span>
          </article>
        ))}
      </div>
    </div>
  );
}
