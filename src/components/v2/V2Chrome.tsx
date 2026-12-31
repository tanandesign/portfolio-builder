"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { V2Cursor } from "@/components/v2/V2Cursor";
import { setMotion, useMotion } from "@/components/v2/useMotion";
import { setTheme, useThemeChoice } from "@/components/v2/useTheme";
import { type Language, LANGUAGES } from "@/lib/languages";
import { isWeb, type SiteLink, type Theme, toHref } from "@/lib/site";

gsap.registerPlugin(ScrollTrigger);

const sections = ["work", "about", "experience", "contact"] as const;

type Props = {
  language: Language;
  /** `slugs` maps this language's project addresses to the other language's. */
  languages: { code: Language; root: string; slugs: Record<string, string> }[];
  theme: Theme;
  name: string;
  role: string;
  city: string;
  timeZone: string;
  links: SiteLink[];
  font: string;
  children: React.ReactNode;
};

export function V2Chrome({
  language,
  languages,
  theme,
  name,
  role,
  city,
  timeZone,
  links,
  font,
  children,
}: Props) {
  const { ui } = LANGUAGES[language];
  const root = languages.find(({ code }) => code === language)?.root ?? "";
  const pathname = usePathname();
  const motion = useMotion();
  const dark = (useThemeChoice() || theme) === "dark";
  const [open, setOpen] = useState(false);
  const [clock, setClock] = useState("");
  const headerRef = useRef<HTMLElement>(null);
  const [lightNav, setLightNav] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const page = document.documentElement;
    const before = page.lang;
    page.lang = language;
    return () => {
      page.lang = before;
    };
  }, [language]);

  useEffect(() => {
    document.body.classList.add("v2-body");
    const tick = () => {
      setClock(
        new Intl.DateTimeFormat("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
          timeZone,
        }).format(new Date()),
      );
    };
    tick();
    const timer = window.setInterval(tick, 30000);
    return () => {
      document.body.classList.remove("v2-body");
      window.clearInterval(timer);
    };
  }, [timeZone]);

  useEffect(() => {
    document.documentElement.dataset.v2Motion = motion ? "on" : "off";
  }, [motion]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    const lenis = motion ? new Lenis({ respectReducedMotion: false }) : null;
    lenisRef.current = lenis;
    const raf = (time: number) => lenis?.raf(time * 1000);
    if (lenis) {
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);
    }

    let lastBlur = -1;
    const onScroll = () => {
      const blur = Math.min(1, Math.max(0, window.scrollY / 120));
      if (blur !== lastBlur) {
        headerRef.current?.style.setProperty("--nav-glass", String(blur));
        lastBlur = blur;
      }
      setScrolled(window.scrollY > window.innerHeight * 0.8);
      setLightNav(Array.from(document.querySelectorAll(".v2-craft")).some(el=>{
        const rect=el.getBoundingClientRect();
        return rect.top<72 && rect.bottom>72;
      }));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    const onHashClick = (event: MouseEvent) => {
      const link = (event.target as HTMLElement | null)?.closest<HTMLAnchorElement>("a[href*='#']");
      if (!link) return;
      const url = new URL(link.href, window.location.href);
      if (url.pathname !== window.location.pathname || !url.hash) return;
      const target = document.querySelector<HTMLElement>(url.hash);
      if (!target) return;
      event.preventDefault();
      setOpen(false);
      if (lenis) lenis.scrollTo(target, { offset: -24 });
      else target.scrollIntoView();
    };
    document.addEventListener("click", onHashClick);

    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("click", onHashClick);
      gsap.ticker.remove(raf);
      lenis?.destroy();
      lenisRef.current = null;
    };
  }, [pathname, motion]);

  const home = pathname === "/" || pathname === `/${language}`;
  const slug = pathname.match(/\/work\/([^/]+)/)?.[1] ?? "";
  const switcher =
    languages.length > 1
      ? languages.map(({ code, root: target, slugs }) => (
          <Link
            key={code}
            href={slugs[slug] ? `${target}/work/${slugs[slug]}` : target || "/"}
            hrefLang={code}
            lang={code}
            title={LANGUAGES[code].label}
            aria-label={LANGUAGES[code].label}
            aria-current={code === language || undefined}
          >
            {LANGUAGES[code].short}
          </Link>
        ))
      : null;

  return (
    <div className="v2" lang={language} data-theme={theme} style={{ fontFamily: `${font}, sans-serif` }}>
      <header ref={headerRef} className={`v2-nav${lightNav && !open ? " flip" : ""}`}>
        <Link className="v2-logo" href={root || "/"} aria-label={`${name}, ${ui.home}`}>
          <span className="v2-logo-mark" aria-hidden="true" />
          <span className="v2-logo-name">{name}</span>
        </Link>
        <div className="v2-nav-right">
          {switcher ? (
            <div className="v2-langs" role="group" aria-label={ui.language}>
              {switcher}
            </div>
          ) : null}
          <button
            className="v2-theme"
            type="button"
            aria-label={dark ? ui.toLight : ui.toDark}
            title={dark ? ui.toLight : ui.toDark}
            onClick={() => setTheme(dark ? "light" : "dark", motion)}
          >
            <svg
              viewBox="0 0 20 20"
              width="20"
              height="20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              {dark ? (
                <>
                  <circle cx="10" cy="10" r="3.4" />
                  <path d="M10 2v1.8M10 16.2V18M2 10h1.8M16.2 10H18M4.3 4.3l1.3 1.3M14.4 14.4l1.3 1.3M15.7 4.3l-1.3 1.3M5.6 14.4l-1.3 1.3" />
                </>
              ) : (
                <path d="M16.8 11.9A7 7 0 0 1 8.1 3.2a7 7 0 1 0 8.7 8.7Z" />
              )}
            </svg>
          </button>
          <button
            className="v2-menu-btn"
            type="button"
            aria-expanded={open}
            aria-controls="v2-menu"
            onClick={() => setOpen((value) => !value)}
          >
            <span />
            <span />
            {open ? ui.close : ui.menu}
          </button>
          <p className="v2-status">{role}</p>
        </div>
      </header>
      <div className="v2-menu" id="v2-menu" data-open={open}>
        <nav>
          {sections.map((section) => {
            const hash = `#${section}`;
            return (
              <a key={section} href={home ? hash : `${root || "/"}${hash}`} onClick={() => setOpen(false)}>
                {ui[section]}
              </a>
            );
          })}
        </nav>
        <div className="v2-menu-social">
          {switcher ? (
            <div className="v2-langs" role="group" aria-label={ui.language}>
              {switcher}
            </div>
          ) : null}
          <p>{ui.social}</p>
          {links
            .filter((link) => isWeb(toHref(link.url)))
            .map((link) => (
              <a key={link.id} href={toHref(link.url)} target="_blank" rel="noopener noreferrer">
                {link.label || link.url}
              </a>
            ))}
          <button type="button" aria-pressed={motion} onClick={() => setMotion(!motion)}>
            {motion ? ui.motionOn : ui.motionOff}
          </button>
        </div>
      </div>
      {children}
      <div className="v2-veil" aria-hidden="true" />
      <button
        className="v2-top"
        type="button"
        aria-label={ui.backToTop}
        title={ui.backToTop}
        data-show={scrolled && !open}
        onClick={() => {
          if (lenisRef.current) lenisRef.current.scrollTo(0);
          else window.scrollTo(0, 0);
        }}
      >
        <svg viewBox="0 0 20 20" width="20" height="20" fill="none" aria-hidden="true">
          <path d="M10 16V4M4.5 9.5 10 4l5.5 5.5" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      </button>
      {home ? (
        <p className="v2-clock">
          {[clock, city].filter(Boolean).join(" ")}
        </p>
      ) : null}
      {motion ? <V2Cursor view={ui.view} /> : null}
    </div>
  );
}
