import { Geist, Geist_Mono, Oswald, Roboto } from "next/font/google";
// Next fetches the licensed Latin subsets at build time, never from the visitor's browser.
const geist = Geist({ variable: "--portfolio-geist", subsets: ["latin"], display: "swap", preload: false });
const mono = Geist_Mono({ variable: "--portfolio-geist-mono", subsets: ["latin"], display: "swap", preload: false });
const oswald = Oswald({ variable: "--portfolio-oswald", subsets: ["latin"], display: "swap" });
const roboto = Roboto({ variable: "--portfolio-roboto", weight: ["400", "500", "600", "700"], subsets: ["latin"], display: "swap", preload: false });
export const fontVariables = `${geist.variable} ${mono.variable} ${oswald.variable} ${roboto.variable}`;
