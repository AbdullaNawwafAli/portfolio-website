"use client"
import { Button } from "@/ui/shadcn/button"
import { useQuery } from "@tanstack/react-query"
import { ArrowRight } from "lucide-react"
import Link from "next/link"
import ProjectCard from "./card/ProjectCard"
import { projectsQuery } from "@/features/projects/data/api"
import { splitFeatured } from "@/features/projects/utils/projectOrder"

/**
 * The Featured Projects on the home page. Nothing is shown when there are none,
 * as the hero stands on its own.
 */
const FeaturedProjects = () => {
  const { data } = useQuery({
    ...projectsQuery,
    select: (projects) => splitFeatured(projects).featured,
  })

  if (!data?.length) return null

  return (
    <section className="flex flex-col gap-8">
      <div className="projects-header">
        <h2 className="text-3xl font-bold text-brand md:text-5xl">
          Featured projects
        </h2>
        <Button asChild variant="branch" size="flush">
          <Link href="/projects">
            All projects <ArrowRight />
          </Link>
        </Button>
      </div>
      <div className="projects-grid">
        {data.map((project, index) => (
          <ProjectCard data={project} number={index + 1} key={project.id} />
        ))}
      </div>
    </section>
  )
}

export default FeaturedProjects
