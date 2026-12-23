"use client"
import { ArrowDownToLine, Mail } from "lucide-react"
import CrescentIcon from "@/ui/icons/CrescentIcon"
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
import createWorkQueryOptions from "@/features/Hero/features/WorkSheet/hooks/createWorkQueryOptions"
import createBioQueryOptions from "@/features/Hero/hooks/createBioQueryOptions"
import { useQuery, useSuspenseQuery } from "@tanstack/react-query"

const Hero = () => {
  const { data } = useSuspenseQuery(
    createBioQueryOptions({ staleTime: 1000 * 60 * 5 })
  )

  const { data: currentWork } = useQuery(
    createWorkQueryOptions({
      staleTime: 1000 * 60 * 5,
      select: (work) => work.find((entry) => entry.finishDate === null),
    })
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
      <section className="intro-container">
        <p className="hero-empty">This portfolio is being set up.</p>
      </section>
    )
  }

  return (
    <section className="intro-container">
      <div className="intro-main">
        <div className="intro-text">
          <h1>
            <span className="intro-greeting">Hello goodman, my name is</span>{" "}
            <span className="intro-name">{data.name}</span>
          </h1>
          <p className="intro-subtext">
            and I am a <span className="intro-role">{data.nameSubtext}</span>
          </p>

          <div className="intro-links">
            <Button asChild variant="ghost" size="icon" className="intro-link">
              <Link href={data.githubUrl} target="_blank" aria-label="GitHub">
                <GithubIcon />
              </Link>
            </Button>
            <Button asChild variant="ghost" size="icon" className="intro-link">
              <Link
                href={data.linkedInUrl}
                target="_blank"
                aria-label="LinkedIn"
              >
                <LinkedinIcon />
              </Link>
            </Button>
            <Button asChild variant="ghost" size="icon" className="intro-link">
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

        <div className="intro-photo">
          <CrescentIcon className="intro-crescent" />
          <div className="intro-photo-frame">
            <CloudinaryImage
              src={data.bioPictureCloudinaryId}
              alt={data.name}
              width={640}
              height={640}
              sizes="(min-width: 768px) 285px, 208px"
              preload
              className="hero-image"
            />
          </div>
        </div>
      </div>

      <div className="intro-details">
        {currentWork && (
          <p className="intro-current-role">
            Currently {currentWork.jobTitle} at {currentWork.companyName}
          </p>
        )}
        <p className="intro-description">{data.heroDescription}</p>
        <div className="intro-actions">
          <div className="hero-links">
            <WorkSheet displayMode />
            <SkillsSheet displayMode />
            <EducationSheet displayMode />
          </div>
          <div className="intro-contact">
            <Button
              variant="outline"
              className="bio-action"
              aria-label="Copy email"
              title="Copy email"
              onClick={() => handleEmailCopyClick(data.email)}
            >
              Email <Mail />
            </Button>
            <Button asChild className="bio-action intro-resume">
              <a
                href={`/api/cloudinary/pdf-download?publicId=${encodeURIComponent(data.resumePdfCloudinaryId)}`}
                download
              >
                Resume <ArrowDownToLine />
              </a>
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Hero
