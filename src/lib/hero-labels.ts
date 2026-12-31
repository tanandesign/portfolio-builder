export type LabelOptions = {
  custom: boolean;
  x: number;
  y: number;
  sweep: "off" | "right" | "left";
  duration: number;
};
type Pair = Record<"kicker" | "scroll", LabelOptions>;
export type HeroLabels = Record<"desktop" | "mobile", Pair>;

export function cleanLabels(input?: unknown): HeroLabels {
  function label(device: keyof HeroLabels, key: keyof Pair): LabelOptions {
    const value = (input as HeroLabels | undefined)?.[device]?.[key];
    const limit = (n: number | undefined, fallback: number, min=0, max=100) =>
      typeof n === "number" && Number.isFinite(n) ? Math.max(min, Math.min(n,max)) : fallback;
    return {
      custom: value?.custom === true,
      x: limit(value?.x,key === "kicker" ? 0 : 100),
      y: limit(value?.y,0),
      sweep: value?.sweep === "left" || value?.sweep === "right" ? value.sweep : "off",
      duration: limit(value?.duration,3,1,10),
    };
  }
  const pair = (device: keyof HeroLabels) => ({
    kicker: label(device,"kicker"), scroll: label(device,"scroll"),
  });
  return { desktop: pair("desktop"), mobile: pair("mobile") };
}

// Only validated numbers and fixed CSS tokens enter the inline stylesheet.
export function labelCSS(input?: HeroLabels) {
  const labels = cleanLabels(input);
  return (["desktop","mobile"] as const).map(device => {
    const pair = labels[device];
    const mobile = device === "mobile";
    const start = mobile ? 120 : 140;
    const rules = (["kicker","scroll"] as const).map(key => {
      const v = pair[key];
      const selector = ".v2-hero-copy > .v2-" + key;
      // Move the anchor across the usable space, accounting for the text's own width.
      const position = v.custom ? `${selector}{
        position:absolute; grid-area:auto; z-index:2; width:max-content; max-width:88%;
        left:calc(6% + ${v.x * .88}%);
        top:calc(${start}px + (100% - ${start + 56}px) * ${v.y / 100});
        translate:-${v.x}% -${v.y}%;
      }` : "";
      const sweep = v.sweep === "off" ? "" : `
        @media (prefers-reduced-motion:no-preference) {
          html:not([data-v2-motion="off"]) ${selector} > span {
            background-image:linear-gradient(110deg, rgb(var(--ink) / .55) 40%, rgb(var(--ink)) 50%, rgb(var(--ink) / .55) 60%);
            background-size:300% 100%;
            background-clip:text;
            -webkit-background-clip:text;
            color:transparent;
            animation:hero-light-sweep ${v.duration}s ease-in-out infinite ${v.sweep === "left" ? "reverse" : "normal"};
          }
        }`;
      return position + sweep;
    }).join("");
    return `@media (${mobile ? "max-width:809px" : "min-width:810px"}){${rules}}`;
  }).join("");
}

/** Inherit coordinates at render time so existing sites and unsaved previews agree. */
export function positionedLabels(hero: { labels?: HeroLabels; followEnglish?: boolean },
  english?: { labels?: HeroLabels }) {
  const result = cleanLabels(hero.labels);
  if (!english || hero.followEnglish === false) return result;
  const source = cleanLabels(english.labels);
  for (const device of ["desktop", "mobile"] as const) {
    for (const key of ["kicker", "scroll"] as const) {
      const { custom, x, y } = source[device][key];
      Object.assign(result[device][key], { custom, x, y });
    }
  }
  return result;
}
