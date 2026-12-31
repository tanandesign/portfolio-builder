import type { Content } from "./site";

type Banner = {
  scale: number;
  color: string;
  contain: boolean;
  screen: boolean;
};
export type Background = Record<"desktop" | "mobile", Banner>;

export function cleanBackground(value?: unknown): Background {
  function read(key: keyof Background): Banner {
    const b = (value as Background | undefined)?.[key];
    return {
      scale: typeof b?.scale === "number" && Number.isFinite(b.scale)
        ? Math.min(250, Math.max(10, Math.round(b.scale))) : 100,
      color: typeof b?.color === "string" && /^#[a-f0-9]{6}$/i.test(b.color) ? b.color : "",
      contain: b?.contain === true,
      screen: b?.screen === true,
    };
  }
  return { desktop: read("desktop"), mobile: read("mobile") };
}

export function bannerCSS(hero: Content["hero"]) {
  const config = cleanBackground(hero.background);
  const dim = Math.min(90, Math.max(0, Number(hero.dim) || 0));
  return (["desktop","mobile"] as const).map(key => {
    const b = config[key];
    return `@media (${key === "desktop" ? "width > 809px" : "max-width: 809px"}) {
      ${b.color ? `.v2-hero { background-color:${b.color} }
        .v2-hero-back { --page:${b.color}; background-color:${b.color} }
        .v2-hero-back .v2-glow { display:none }` : ""}
      .v2-hero-back .v2-banner { --dim:${dim}% !important; overflow:hidden; background-color:var(--page) }
      .v2-hero-back .v2-banner img {
        object-fit:${b.contain ? "contain" : "cover"};
        transform:scale(${b.scale / 100});
        transform-origin:center;
        mix-blend-mode:${b.screen ? "screen" : "normal"};
      }
    }`;
  }).join("");
}
