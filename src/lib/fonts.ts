import { Alegreya, Alegreya_SC, Cinzel_Decorative } from "next/font/google"

export const cinzel = Cinzel_Decorative({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-cinzel",
  display: "swap",
})

export const alegreya = Alegreya({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-alegreya",
})

/** Small capitals, for the resume button and the dates in the sheets. */
export const alegreyaSC = Alegreya_SC({
  subsets: ["latin"],
  display: "swap",
  weight: "500",
  variable: "--font-alegreya-sc",
})
