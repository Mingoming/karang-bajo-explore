import {
  Caveat,
  DM_Sans,
  DM_Serif_Display,
  Geist_Mono,
  Inter,
} from "next/font/google";

const serif = DM_Serif_Display({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-dm-serif",
});
const sans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans" });
const accent = Inter({
  style: "italic",
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-accent",
});
const mono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  preload: false,
});
const hand = Caveat({
  subsets: ["latin"],
  variable: "--font-caveat",
  preload: false,
});

/** Also needed on Sheet and Dialog content, which render outside the shell. */
export const publicFonts = [serif, sans, accent, mono, hand]
  .map((font) => font.variable)
  .join(" ");
