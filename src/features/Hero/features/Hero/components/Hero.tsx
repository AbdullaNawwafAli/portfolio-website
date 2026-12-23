"use client"
import { ArrowDownToLine, Mail } from "lucide-react"
import GithubIcon from "@/ui/icons/GithubIcon"
import InstagramIcon from "@/ui/icons/InstagramIcon"
import LinkedinIcon from "@/ui/icons/LinkedinIcon"
import CloudinaryImage from "@/ui/CloudinaryImage"
import { Button } from "@/ui/shadcn/button"
import { toast } from "sonner"
import Link from "next/link"
import EducationSheet from "@/features/Hero/features/EducationSheet/components/EducationSheet"
import SkillsSheet from "@/features/Hero/features/SkillSheet/components/SkillsSheet"
import WorkSheet from "@/features/Hero/features/WorkSheet/components/WorkSheet"
import createBioQueryOptions from "@/features/Hero/hooks/createBioQueryOptions"
import { useSuspenseQuery } from "@tanstack/react-query"

const Hero = () => {
  const { data } = useSuspenseQuery(
    createBioQueryOptions({ staleTime: 1000 * 60 * 5 })
  )
  const handleEmailCopyClick = async (email: string) => {
    try {
      await navigator.clipboard.writeText(email)
      toast.success("Email copied to clipboard")
    } catch {
      toast.error(`Could not copy. The address is ${email}`)
    }
  }

  if (!data) {
    return (
      <section className="hero-container">
        <p className="hero-empty">This portfolio is being set up.</p>
      </section>
    )
  }

  return (
    <section className="hero-container">
      <div className="hero-image-container">
        <CloudinaryImage
          src={data.bioPictureCloudinaryId}
          alt={data.name}
          width={800}
          height={1000}
          sizes="(min-width: 768px) 30vw, 75vw"
          preload
          className="hero-image"
        />
      </div>

      <div className="hero-content">
        <div>
          <h1 className="hero-name">{data.name}</h1>
          <p className="hero-name-subtext">{data.nameSubtext}</p>
        </div>

        <div className="flex flex-col gap-6">
          <p className="hero-description-text">{data.heroDescription}</p>

          <div className="hero-links">
            <WorkSheet displayMode />
            <SkillsSheet displayMode />
            <EducationSheet displayMode />
            <Button asChild variant={"ghost"} className="hero-link">
              <a
                href={`/api/cloudinary/pdf-download?publicId=${encodeURIComponent(data.resumePdfCloudinaryId)}`}
                download
              >
                Resume <ArrowDownToLine />
              </a>
            </Button>
          </div>

          <div className="hero-links">
            <Button
              variant={"ghost"}
              size="icon"
              className="hero-social-button"
              onClick={() => handleEmailCopyClick(data.email)}
              aria-label="Copy email address"
            >
              <Mail />
            </Button>
            <Button
              asChild
              variant={"ghost"}
              size="icon"
              className="hero-social-button"
            >
              <Link href={data.githubUrl} target="_blank" aria-label="GitHub">
                <GithubIcon />
              </Link>
            </Button>
            <Button
              asChild
              variant={"ghost"}
              size="icon"
              className="hero-social-button"
            >
              <Link
                href={data.linkedInUrl}
                target="_blank"
                aria-label="LinkedIn"
              >
                <LinkedinIcon />
              </Link>
            </Button>
            <Button
              asChild
              variant={"ghost"}
              size="icon"
              className="hero-social-button"
            >
              <Link
                href={data.instagramUrl}
                target="_blank"
                aria-label="Instagram"
              >
                <InstagramIcon />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Hero
