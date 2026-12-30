import {
  Archivo,
  Be_Vietnam_Pro,
  Bricolage_Grotesque,
  Fraunces,
  Hanken_Grotesk,
  Inter,
  Lexend,
  Lora,
  Manrope,
  Montserrat,
  Oswald,
  Playfair_Display,
  Plus_Jakarta_Sans,
  Space_Grotesk,
  Unbounded,
} from "next/font/google";

// Every font here covers Vietnamese. Nothing is preloaded: the browser only
// downloads the font a page actually uses.
const inter = Inter({ subsets: ["latin", "vietnamese"], preload: false });
const beVietnam = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600"],
  preload: false,
});
const montserrat = Montserrat({ subsets: ["latin", "vietnamese"], preload: false });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin", "vietnamese"], preload: false });
const manrope = Manrope({ subsets: ["latin", "vietnamese"], preload: false });
const hanken = Hanken_Grotesk({ subsets: ["latin", "vietnamese"], preload: false });
const spaceGrotesk = Space_Grotesk({ subsets: ["latin", "vietnamese"], preload: false });
const lexend = Lexend({ subsets: ["latin", "vietnamese"], preload: false });
const archivo = Archivo({ subsets: ["latin", "vietnamese"], preload: false });
const bricolage = Bricolage_Grotesque({ subsets: ["latin", "vietnamese"], preload: false });
const unbounded = Unbounded({ subsets: ["latin", "vietnamese"], preload: false });
const oswald = Oswald({ subsets: ["latin", "vietnamese"], preload: false });
const playfair = Playfair_Display({ subsets: ["latin", "vietnamese"], preload: false });
const lora = Lora({ subsets: ["latin", "vietnamese"], preload: false });
const fraunces = Fraunces({ subsets: ["latin", "vietnamese"], preload: false });

export type FontChoice = { id: string; label: string; family: string };

export const fonts: FontChoice[] = [
  { id: "inter", label: "Inter", family: inter.style.fontFamily },
  { id: "naserra", label: "1FTV Naserra", family: "Naserra, sans-serif" },
  { id: "be-vietnam-pro", label: "Be Vietnam Pro", family: beVietnam.style.fontFamily },
  { id: "montserrat", label: "Montserrat", family: montserrat.style.fontFamily },
  { id: "plus-jakarta-sans", label: "Plus Jakarta Sans", family: jakarta.style.fontFamily },
  { id: "manrope", label: "Manrope", family: manrope.style.fontFamily },
  { id: "hanken-grotesk", label: "Hanken Grotesk", family: hanken.style.fontFamily },
  { id: "space-grotesk", label: "Space Grotesk", family: spaceGrotesk.style.fontFamily },
  { id: "lexend", label: "Lexend", family: lexend.style.fontFamily },
  { id: "archivo", label: "Archivo", family: archivo.style.fontFamily },
  { id: "bricolage-grotesque", label: "Bricolage Grotesque", family: bricolage.style.fontFamily },
  { id: "unbounded", label: "Unbounded", family: unbounded.style.fontFamily },
  { id: "oswald", label: "Oswald", family: oswald.style.fontFamily },
  { id: "playfair-display", label: "Playfair Display", family: playfair.style.fontFamily },
  { id: "lora", label: "Lora", family: lora.style.fontFamily },
  { id: "fraunces", label: "Fraunces", family: fraunces.style.fontFamily },
];

export const fontFamily = (id: string) =>
  (fonts.find((font) => font.id === id) ?? fonts[0]).family;
