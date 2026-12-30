"use client";

import Lenis from "lenis";
import "lenis/dist/lenis.css";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const navRef = useRef<HTMLElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const portraitRef = useRef<HTMLImageElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.documentElement.classList.add("js");
  }, []);

  useEffect(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const nav = navRef.current;
    const cursor = cursorRef.current;
    const portrait = portraitRef.current;
    if (!nav) return;

    let motionSheet = document.getElementById("scroll-motion") as HTMLStyleElement | null;
    if (!motionSheet) {
      motionSheet = document.createElement("style");
      motionSheet.id = "scroll-motion";
      document.head.appendChild(motionSheet);
    }

    const paintScrollMotion = () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        motionSheet!.textContent = "";
        return;
      }
      const rules: string[] = [];

      document.querySelectorAll<HTMLElement>("[data-words]").forEach((block) => {
        const rect = block.getBoundingClientRect();
        const progress = Math.min(
          1,
          Math.max(0, (window.innerHeight * 0.82 - rect.top) / (rect.height + window.innerHeight * 0.28)),
        );
        block.querySelectorAll<HTMLElement>(".word").forEach((word, index, words) => {
          const lit = progress * words.length - index;
          const opacity = 0.16 + 0.84 * Math.min(1, Math.max(0, lit));
          const id = word.dataset.w;
          if (id) rules.push(`.word[data-w="${CSS.escape(id)}"]{opacity:${opacity}}`);
        });
      });

      document.querySelectorAll<HTMLElement>("[data-parallax]").forEach((node) => {
        const rect = node.getBoundingClientRect();
        const mid = rect.top + rect.height / 2 - window.innerHeight / 2;
        const travel = Math.min(
          1,
          Math.max(0, (window.innerHeight - rect.top) / (window.innerHeight + rect.height)),
        );
        const id = node.dataset.parallax;
        if (!id) return;
        const shift = `translateY(${mid * -0.07}px) scale(${1.08 - travel * 0.06})`;
        const safe = CSS.escape(id);
        const selector = node.classList.contains("case-hero")
          ? `[data-parallax="${safe}"] img`
          : `[data-parallax="${safe}"]`;
        rules.push(`${selector}{transform:${shift}}`);
      });

      const heroProgress = Math.min(1, Math.max(0, window.scrollY / window.innerHeight));
      rules.push(
        `.hero-block{opacity:${1 - heroProgress * 0.92};transform:translateY(${heroProgress * -84}px) scale(${1 - heroProgress * 0.05})}`,
      );
      rules.push(`.scroll-hint{opacity:${Math.max(0, 1 - heroProgress * 1.6)}}`);

      motionSheet!.textContent = rules.join("");
    };

    const lenis = !calm ? new Lenis() : null;
    let raf = 0;
    const loop = (time: number) => {
      lenis?.raf(time);
      if (!calm) paintScrollMotion();
      raf = requestAnimationFrame(loop);
    };
    if (lenis) raf = requestAnimationFrame(loop);
    else if (!calm) paintScrollMotion();

    const closeMenu = () => setOpen(false);

    const onHashClick = (event: Event) => {
      const link = (event.target as HTMLElement | null)?.closest("a[href^='#']") as
        | HTMLAnchorElement
        | null;
      if (!link) return;
      const id = link.getAttribute("href");
      if (!id || id === "#") return;
      const target = document.querySelector(id);
      if (!target) return;
      event.preventDefault();
      closeMenu();
      if (lenis) lenis.scrollTo(target as HTMLElement, { offset: -60 });
      else (target as HTMLElement).scrollIntoView();
    };
    document.addEventListener("click", onHashClick);

    let last = window.scrollY;
    const glow = document.querySelector<HTMLElement>("[data-glow]");
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) > 4) {
        nav.classList.toggle("hidden", y > last && y > 60);
        if (y > last) closeMenu();
        last = y;
      }
      if (!calm && glow && y < window.innerHeight * 1.2) {
        document.documentElement.style.setProperty("--hero-shift", `${-0.8 * y}px`);
      }
      if (!calm) paintScrollMotion();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    const seen = new IntersectionObserver(
      (items) => {
        items.forEach((item) => {
          if (item.isIntersecting) {
            item.target.classList.add("in");
            seen.unobserve(item.target);
          }
        });
      },
      { rootMargin: "60px 0px -5% 0px" },
    );
    document.querySelectorAll(".reveal, [data-reveal]").forEach((el) => seen.observe(el));

    let cursorX = 0;
    let cursorY = 0;
    let cursorTX = 0;
    let cursorTY = 0;
    let cursorOn = false;
    let cursorFrame = 0;
    const followCursor = () => {
      const k = calm ? 1 : 0.18;
      cursorX += (cursorTX - cursorX) * k;
      cursorY += (cursorTY - cursorY) * k;
      if (cursor) cursor.style.transform = `translate(${cursorX}px, ${cursorY}px)`;
      cursorFrame = requestAnimationFrame(followCursor);
    };

    let px = 0;
    let py = 0;
    let ptx = 0;
    let pty = 0;
    let portraitStarted = false;
    let portraitBefore = 0;
    let portraitFrame = 0;
    const glidePortrait = (now: number) => {
      const k = calm ? 1 : 1 - Math.exp(-(now - portraitBefore) / 220);
      portraitBefore = now;
      px += (ptx - px) * k;
      py += (pty - py) * k;
      if (portrait) portrait.style.transform = `translate(${px + 60}px, ${py - 150}px)`;
      portraitFrame = requestAnimationFrame(glidePortrait);
    };

    const onPointer = (event: PointerEvent) => {
      cursorTX = event.clientX;
      cursorTY = event.clientY;
      ptx = event.clientX;
      pty = event.clientY;
      if (fine && cursor && !cursorOn) {
        cursorOn = true;
        cursorX = cursorTX;
        cursorY = cursorTY;
        cursor.style.opacity = "1";
        followCursor();
      }
      if (fine && portrait && !portraitStarted) {
        portraitStarted = true;
        px = ptx;
        py = pty;
        portraitBefore = performance.now();
        glidePortrait(portraitBefore);
      }
      cursor?.classList.toggle(
        "big",
        Boolean((event.target as HTMLElement | null)?.closest("a:not(.project-title), button")),
      );
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    const hero = document.querySelector(".hero-block");
    const showPortrait = () => portrait?.classList.add("on");
    const hidePortrait = () => portrait?.classList.remove("on");
    if (fine && hero) {
      hero.addEventListener("pointerenter", showPortrait);
      hero.addEventListener("pointerleave", hidePortrait);
    }

    return () => {
      document.removeEventListener("click", onHashClick);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointer);
      hero?.removeEventListener("pointerenter", showPortrait);
      hero?.removeEventListener("pointerleave", hidePortrait);
      seen.disconnect();
      cancelAnimationFrame(raf);
      cancelAnimationFrame(cursorFrame);
      cancelAnimationFrame(portraitFrame);
      if (motionSheet) motionSheet.textContent = "";
      lenis?.destroy();
    };
  }, [pathname]);

  const home = pathname === "/v1";

  return (
    <>
      <header ref={navRef} className={`nav${open ? " open" : ""}`}>
        <Link className="logo serif it" href={home ? "#top" : "/v1"} aria-label="An, back to top">
          an
        </Link>
        <button
          className="burger"
          type="button"
          aria-label="Menu"
          aria-expanded={open}
          aria-controls="menu"
          onClick={() => setOpen((value) => !value)}
        >
          <span />
          <span />
          <span />
        </button>
        <nav id="menu">
          <a href={home ? "#works" : "/v1#works"}>
            <span className="wide">(MY WORK)</span>
            <span className="narrow">(SEE WORK)</span>
          </a>
          <a href={home ? "#about-me" : "/v1#about-me"}>
            <span className="wide">(ABOUT ME)</span>
            <span className="narrow">(ABOUT)</span>
          </a>
          <a href={home ? "#footer-contact" : "/v1#footer-contact"}>
            <span className="wide">(LET&apos;S TALK)</span>
            <span className="narrow">(CONTACT)</span>
          </a>
        </nav>
      </header>
      {children}
      {home ? (
        // Portrait follows the cursor while the hero title is hovered.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          ref={portraitRef}
          className="portrait"
          src="/about/portrait.jpg"
          width={150}
          height={150}
          alt=""
        />
      ) : null}
      <div ref={cursorRef} className="cursor" aria-hidden="true" />
    </>
  );
}
