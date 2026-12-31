"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";
import { useMotion } from "@/components/v2/useMotion";
import { useThemeChoice } from "@/components/v2/useTheme";

gsap.registerPlugin(useGSAP, ScrollTrigger, CustomEase);

/**
 * Scroll motion for one V2 page. It lives in the page, not the layout, so it
 * only touches the DOM after that page has hydrated.
 * Hero and case titles enter with CSS keyframes (.v2-intro) instead.
 */
export function V2Motion({ children,editing }: { editing?:boolean;children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const on = useMotion() && !editing;
  const theme = useThemeChoice();

  useGSAP(
    () => {
      const scope = root.current;
      if (!on || !scope) return;

      const ease = CustomEase.create("midu", "0.44,0,0.56,1");
      const all = (selector: string) => gsap.utils.toArray<HTMLElement>(selector, scope);

      // Hero layers drift at different speeds as the page scrolls away.
      for (const hero of scope.querySelectorAll(".v2-hero")) {
        const leave = { trigger: hero, start: "top top", end: "bottom top", scrub: true };
        const drift = (amount: number) => () => window.innerHeight * amount;
        gsap.to(hero.querySelector(".v2-hero-copy"), { y: drift(0.2), ease: "none", scrollTrigger: { ...leave } });
        gsap.to(hero.querySelector(".v2-hero-back"), { y: drift(0.4), ease: "none", scrollTrigger: { ...leave } });
      }

      all("[data-v2-words]").forEach((heading) => {
        if (heading.closest(".v2-intro")) return;
        gsap.fromTo(
          heading.querySelectorAll(".v2-word"),
          { opacity: 0.001, filter: "blur(4px)", y: 10 },
          {
            opacity: 1,
            filter: "blur(0px)",
            y: 0,
            duration: 1.2,
            stagger: 0.05,
            ease,
            scrollTrigger: { trigger: heading, start: "top 85%", once: true },
          },
        );
      });

      const reveals = all("[data-v2-reveal]");
      if (reveals.length) {
        gsap.set(reveals, { opacity: 0, y: 35 });
        ScrollTrigger.batch(reveals, {
          start: "top 90%",
          once: true,
          onEnter: (items) =>
            gsap.to(items, { opacity: 1, y: 0, duration: 1, stagger: 0.1, ease: "power3.out" }),
        });
      }

      all("[data-v2-zoom]").forEach((frame) => {
        gsap.fromTo(
          frame,
          { y: -80, scale: 0.9 },
          {
            y: 0,
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: frame.parentElement,
              start: "top bottom",
              end: "center center",
              scrub: true,
            },
          },
        );
      });

      // Images travel inside their frame, so the frame never covers its text.
      all("[data-v2-drift]").forEach((layer) => {
        gsap.fromTo(
          layer,
          { yPercent: -6, scale: 1.16 },
          {
            yPercent: 6,
            scale: 1.16,
            ease: "none",
            scrollTrigger: {
              trigger: layer.parentElement,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );
      });

      all(".v2-craft-card").forEach((card, index) => {
        gsap.fromTo(
          card,
          { y: index % 2 ? 150 : 70 },
          {
            y: 0,
            ease: "none",
            scrollTrigger: {
              trigger: card.closest(".v2-craft-grid"),
              start: "top bottom",
              end: "center center",
              scrub: 0.6,
            },
          },
        );
      });

      for (const giant of scope.querySelectorAll(".v2-giant")) {
        gsap.fromTo(
          giant,
          { yPercent: 45, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: giant.closest(".v2-contact")?.querySelector(".v2-contact-grid"),
              start: "bottom bottom",
              endTrigger: giant.closest(".v2-contact"),
              end: "bottom bottom",
              scrub: true,
            },
          },
        );
      }

      // Late images and fonts move everything below them.
      const refresh = gsap.delayedCall(0.2, () => ScrollTrigger.refresh()).pause();
      const onLoad = () => refresh.restart(true);
      scope.addEventListener("load", onLoad, true);
      document.fonts.ready.then(onLoad);
      return () => {
        refresh.kill();
        scope.removeEventListener("load", onLoad, true);
      };
    },
    { scope: root, dependencies: [on], revertOnUpdate: true },
  );

  // The page turns to the opposite theme as the craft section arrives. On its own,
  // so switching the theme picks up new colours without replaying everything else.
  useGSAP(
    () => {
      const page = root.current?.closest(".v2");
      if (!on || !page || !root.current?.querySelector(".v2-craft")) return;
      const { backgroundColor, color } = getComputedStyle(page);
      for(const craft of root.current.querySelectorAll(".v2-craft")) gsap.from(craft, {
        backgroundColor,
        color,
        duration: 0.8,
        ease: "midu",
        scrollTrigger: {
          trigger: craft,
          start: "top 65%",
          toggleActions: "play none none reverse",
        },
      });
    },
    { scope: root, dependencies: [on, theme], revertOnUpdate: true },
  );

  return <div ref={root}>{children}</div>;
}
