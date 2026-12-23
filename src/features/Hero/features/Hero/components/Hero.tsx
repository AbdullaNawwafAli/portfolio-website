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
import SkillSheet from "@/features/Hero/features/SkillSheet/components/SkillsSheet"
import WorkSheet from "@/features/Hero/features/WorkSheet/components/WorkSheet"
import createBioQueryOptions from "@/features/Hero/hooks/createBioQueryOptions"
import { useSuspenseQuery } from "@tanstack/react-query"

const Hero = () => {
  const { data, isPending } = useSuspenseQuery(
    createBioQueryOptions({ staleTime: 1000 * 60 * 5 })
  )
  const handleEmailCopyClick = async (email: string) => {
    await navigator.clipboard.writeText(email)
    toast.success("Email copied to clipboard")
  }

  if (!data) {
    return (
      <div className="hero-container">
        <div className="flex justify-center">Profile not set up yet.</div>
      </div>
    )
  }

  return (
    <div className="hero-container">
      <div className="hero-flex-wrapper">
        <div className="hero-inner">
          {/*Hero Image*/}
          <div className="hero-image-container">
            <CloudinaryImage
              src={data.bioPictureCloudinaryId as string}
              alt="Hero Image"
              width={500}
              height={500}
              className="hero-image"
            />
          </div>

          {/*Hero Description*/}
          <div className="hero-description-container">
            <div className="hero-content">
              {/* Name and Social Icons Row */}
              <div className="hero-name-row">
                <div className="hero-name">{data?.name}</div>
                <div className="hero-social-row">
                  <div className="hero-name-subtext">{data?.nameSubtext}</div>

                  {[...Array(3).keys()].map((key) => (
                    <div key={key} className="hero-spacer" />
                  ))}

                  <div className="hero-social-button">
                    <Button
                      variant={"ghost"}
                      onClick={() => handleEmailCopyClick(data.email as string)}
                      className="cursor-pointer"
                    >
                      <Mail />
                    </Button>
                  </div>
                  <div className="hero-social-button">
                    <Button asChild variant={"ghost"}>
                      <Link href={data.githubUrl} target="_blank">
                        <GithubIcon />
                      </Link>
                    </Button>
                  </div>
                  <div className="hero-social-button">
                    <Button asChild variant={"ghost"}>
                      <Link href={data.linkedInUrl} target="_blank">
                        <LinkedinIcon />
                      </Link>
                    </Button>
                  </div>
                  <div className="hero-social-button">
                    <Button asChild variant={"ghost"}>
                      <Link href={data.instagramUrl} target="_blank">
                        <InstagramIcon />
                      </Link>
                    </Button>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="hero-body-container">
                <div className="hero-description-text">
                  {data.heroDescription}
                </div>

                {/* Bottom Buttons Row */}
                <div className="hero-bottom-row">
                  <div className="hero-nav-button">
                    <WorkSheet displayMode />
                  </div>
                  <div className="hero-nav-button">
                    <SkillSheet displayMode />
                  </div>
                  <div className="hero-nav-button">
                    <EducationSheet displayMode />
                  </div>
                  <div className="hero-nav-button">
                    <Button
                      variant={"ghost"}
                      onClick={() => {
                        window.location.href = `/api/cloudinary/pdf-download?publicId=${data.resumePdfCloudinaryId}`
                      }}
                    >
                      Resume <ArrowDownToLine />
                    </Button>
                  </div>
                  {[...Array(4).keys()].map((key) => (
                    <div key={key} className="hero-spacer" />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Hero
