"use client"
import { useSuspenseQuery } from "@tanstack/react-query"
import dynamic from "next/dynamic"
import { bioQuery } from "@/features/hero/data/api"
import HeroView from "./HeroView"

/** Loaded on its own, so that Visitors don't download the editor. */
const HeroEditor = dynamic(
  () => import("@/features/hero/components/edit/HeroEditor")
)

/** The hero, which the Admin edits in place. */
const Hero = ({ isAdmin }: { isAdmin: boolean }) => {
  const { data } = useSuspenseQuery(bioQuery)

  if (isAdmin) return <HeroEditor bio={data} />
  if (data) return <HeroView bio={data} />

  return (
    <section className="intro-container">
      <p className="hero-empty">This portfolio is being set up.</p>
    </section>
  )
}

export default Hero
