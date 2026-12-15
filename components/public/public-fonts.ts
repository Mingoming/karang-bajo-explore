import { Alegreya_Sans, Source_Sans_3 } from "next/font/google";

const heading = Alegreya_Sans({
  weight: "800",
  subsets: ["latin"],
  variable: "--font-alegreya-sans",
});
const body = Source_Sans_3({
  subsets: ["latin"],
  variable: "--font-source-sans",
});

/** Also needed on Sheet and Dialog content, which render outside the shell. */
export const publicFonts = `${heading.variable} ${body.variable}`;
