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
import HeroLayout from "@/features/Hero/components/HeroLayout"
import LocalTime from "@/features/Hero/components/LocalTime"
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
      <section className="intro-container">
        <p className="hero-empty">This portfolio is being set up.</p>
      </section>
    )
  }

  return (
    <HeroLayout
      greeting={data.greeting}
      name={data.name}
      roleIntro={data.roleIntro}
      role={data.nameSubtext}
      openTo={
        data.positions && (
          <>
            , {data.openTo}{" "}
            <span className="intro-positions">{data.positions}</span>
          </>
        )
      }
      basedIn={data.basedIn}
      location={data.location}
      localTime={<LocalTime location={data.location} />}
      socialLinks={
        <>
          <Button asChild variant="ghost" size="icon" className="intro-link">
            <Link href={data.githubUrl} target="_blank" aria-label="GitHub">
              <GithubIcon />
            </Link>
          </Button>
          <Button asChild variant="ghost" size="icon" className="intro-link">
            <Link href={data.linkedInUrl} target="_blank" aria-label="LinkedIn">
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
        </>
      }
      photo={
        <CloudinaryImage
          src={data.bioPictureCloudinaryId}
          alt={data.name}
          width={640}
          height={640}
          sizes="(min-width: 768px) 285px, 208px"
          preload
          className="hero-image"
        />
      }
      description={data.heroDescription}
      background={
        <>
          <WorkSheet displayMode />
          <SkillsSheet displayMode />
          <EducationSheet displayMode />
        </>
      }
      contact={
        <>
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
              Résumé <ArrowDownToLine />
            </a>
          </Button>
        </>
      }
    />
  )
}

export default Hero
