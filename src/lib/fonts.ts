import { Cinzel_Decorative, Alegreya_Sans } from "next/font/google"

export const cinzel = Cinzel_Decorative({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-cinzel",
  display: "swap",
})

export const alegreyaSans = Alegreya_Sans({
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "700"],
  variable: "--font-alegreya-sans",
})
