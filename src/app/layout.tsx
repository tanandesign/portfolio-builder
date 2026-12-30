import type { Metadata } from "next";
import { Fraunces, Schibsted_Grotesk } from "next/font/google";
import "./globals.css";

const display = Fraunces({
  variable: "--font-display",
  subsets: ["latin", "vietnamese"],
  style: ["normal", "italic"],
});

const sans = Schibsted_Grotesk({
  variable: "--font-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Quang Tan An — Graphic Designer",
  description:
    "Portfolio of Quang Tan An, graphic designer in Ho Chi Minh City. Campaign key visuals, packaging, and in-store work for Shondo.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${sans.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full">
        <script
          dangerouslySetInnerHTML={{
            __html: "document.documentElement.classList.add('js');try{if(localStorage.getItem('v2-motion')==='off')document.documentElement.dataset.v2Motion='off';if(self===top){var t=localStorage.getItem('v2-theme');if(t==='dark'||t==='light')document.documentElement.dataset.v2Theme=t}}catch{}",
          }}
        />
        {children}
      </body>
    </html>
  );
}
