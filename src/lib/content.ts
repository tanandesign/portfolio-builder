export const profile = {
  name: "Quang Tan An",
  shortName: "an",
  role: "Graphic Designer",
  location: "Ho Chi Minh City",
  age: "26",
  email: "quangtanan.design@gmail.com",
  phone: "(+84) 39 959 8010",
  behance: "https://behance.net/tannannn",
  linkedin: "https://linkedin.com/in/quangtanan",
  bio: "I’m a Ho Chi Minh City graphic designer working across campaign key visuals, branding, packaging, digital content, and visual production. I approach design from both creative and practical sides, so a campaign can live on a screen, a box, and a store floor.",
  goal: "My goal is to build campaign worlds that look sharp and still work in the real store — because great design should hold together from the key visual to the shelf.",
};

export type Project = {
  slug: string;
  number: string;
  title: string;
  category: string;
  year: string;
  client: string;
  cover: string;
  gallery: string[];
  overview: string;
  scope: string[];
  live?: string;
};

export const projects: Project[] = [
  {
    slug: "cool-for-school",
    number: "01",
    title: "Cool For School",
    category: "Campaign key visual",
    year: "2025",
    client: "Shondo",
    cover: "/work/covers/cool-kv.jpg",
    gallery: [
      "/work/cool-for-school-kv.jpg",
      "/work/covers/cool-kv.jpg",
    ],
    overview:
      "Cool For School is Shondo’s back-to-school campaign. A bold yellow wordmark, sticker graphics, and a sky-blue world connect the sandals with the energy of the new school year.",
    scope: [
      "Key Visual / Packaging / Social Media",
      "Event Layout / POSM / Visual Merchandising",
    ],
    live: "https://behance.net/tannannn",
  },
  {
    slug: "schools-in-the-box",
    number: "02",
    title: "School’s in the box",
    category: "Packaging",
    year: "2025",
    client: "Shondo",
    cover: "/work/covers/cool-pack.jpg",
    gallery: [
      "/work/cool-for-school-pack.jpg",
      "/work/covers/cool-pack.jpg",
    ],
    overview:
      "The Cool Kit brings the campaign graphics to life across a gift box, tote bag, drinkware, and socks. An oversized yellow wordmark, smiley face, and peace sign give the Shondo shoebox its back-to-school look.",
    scope: ["Packaging", "Merchandise", "In-store photography"],
    live: "https://behance.net/tannannn",
  },
  {
    slug: "cool-for-school-in-store",
    number: "03",
    title: "In-store display",
    category: "Retail display",
    year: "2025",
    client: "Shondo",
    cover: "/work/covers/cool-store.jpg",
    gallery: [
      "/work/cool-for-school-store.jpg",
      "/work/covers/cool-store.jpg",
    ],
    overview:
      "The 3D renders set the direction for Shondo’s in-store display, then the campaign moved from render to reality on the shop floor.",
    scope: ["3D Retail Visualization", "POSM", "Visual Merchandising"],
    live: "https://behance.net/tannannn",
  },
  {
    slug: "cool-for-school-social",
    number: "04",
    title: "Cool For School social",
    category: "Social media",
    year: "2025",
    client: "Shondo",
    cover: "/work/covers/cool-social.jpg",
    gallery: [
      "/work/cool-for-school-social.jpg",
      "/work/covers/cool-social.jpg",
    ],
    overview:
      "A visual, playful world for the back-to-school season, carried across product stills, lookbook frames, and social posts.",
    scope: ["Social Media", "Campaign Design", "Lookbook"],
    live: "https://behance.net/tannannn",
  },
  {
    slug: "ezi-diii",
    number: "05",
    title: "Ezi Diii",
    category: "Key visual and mascot",
    year: "2025",
    client: "Shondo",
    cover: "/work/covers/ezi-kv.jpg",
    gallery: ["/work/ezi-diii-kv.jpg", "/work/covers/ezi-kv.jpg"],
    overview:
      "Ezi Diii is a playful campaign by Shondo, bringing footwear and accessories together in a colourful visual world. Inspired by candy and collectible details, the campaign extends across digital content, packaging, merchandise, and physical spaces.",
    scope: [
      "Key Visual / Packaging / Social Media / Set Design",
      "Event Layout / POSM / Visual Merchandising",
    ],
    live: "https://behance.net/tannannn",
  },
  {
    slug: "ezi-diii-packaging",
    number: "06",
    title: "Ezi Diii packaging",
    category: "Packaging",
    year: "2025",
    client: "Shondo",
    cover: "/work/covers/ezi-pack.jpg",
    gallery: ["/work/ezi-diii-pack.jpg", "/work/covers/ezi-pack.jpg"],
    overview:
      "The Ezi Diii packaging brings the campaign’s playful identity to life through candy-inspired colours, bold typography, and a cheerful mascot. The main pouch and accessory packs create a cohesive unboxing experience.",
    scope: ["Packaging", "Merchandise"],
    live: "https://behance.net/tannannn",
  },
];

export const experience = [
  {
    company: "Shondo",
    role: "Senior / Leader Graphic Designer",
    period: "7/2024 – 1/2027",
    items: [
      "Key Visual, Packaging",
      "Merchandise & 3D Mockup Design",
      "Team Management & Workflow",
      "Photoshoot Production, Set Design",
      "Prop Design & Photo Retouching",
    ],
  },
  {
    company: "Shondo",
    role: "Junior Graphic Designer",
    period: "7/2022 – 5/2024",
    items: [
      "Key Visual Development",
      "Social Media Campaign Design",
      "Landing Page & Digital Marketing Design",
    ],
  },
  {
    company: "Luong Gia",
    role: "Fresher Graphic Designer",
    period: "2022",
    items: [
      "Social Media Design",
      "Packaging Design",
      "Product Photography & Retouching",
    ],
  },
  {
    company: "Le Du Group",
    role: "Intern Graphic Designer",
    period: "2021",
    items: [
      "E-commerce Visual Design",
      "Social Media & Advertising Banners",
      "Digital Marketing Assets",
    ],
  },
];

export const notes = [
  {
    text: "Cool For School is Shondo’s back-to-school campaign. A bold yellow wordmark, sticker graphics and a sky-blue world connect the sandals with the energy of the new school year.",
    name: "Cool For School",
    role: "Key visual · Shondo",
    href: "/work/cool-for-school",
  },
  {
    text: "The Cool Kit brings the campaign graphics to life across a gift box, tote bag, drinkware and socks, so the back-to-school look travels with the customer.",
    name: "School’s in the box",
    role: "Packaging · Shondo",
    href: "/work/schools-in-the-box",
  },
  {
    text: "The 3D renders set the direction for Shondo’s in-store display. From render to reality, the campaign had to hold up on the shop floor.",
    name: "In-store display",
    role: "Retail · Shondo",
    href: "/work/cool-for-school-in-store",
  },
  {
    text: "Ezi Diii brings footwear and accessories together in a colourful candy-inspired world. Bright blue, soft pink, and a cheerful mascot keep the sandals readable across digital and physical spaces.",
    name: "Ezi Diii",
    role: "Key visual · Shondo",
    href: "/work/ezi-diii",
  },
  {
    text: "Candy-inspired pouches, bold typography, and a cheerful mascot carry the Ezi Diii campaign onto packaging and small goods.",
    name: "Ezi Diii packaging",
    role: "Packaging · Shondo",
    href: "/work/ezi-diii-packaging",
  },
];

export function getProject(slug: string) {
  return projects.find((project) => project.slug === slug);
}
