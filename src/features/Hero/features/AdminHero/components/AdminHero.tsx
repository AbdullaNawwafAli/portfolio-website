"use client"
import { ArrowDownToLine, ChevronRight, Mail } from "lucide-react"
import GithubIcon from "@/ui/icons/GithubIcon"
import InstagramIcon from "@/ui/icons/InstagramIcon"
import LinkedinIcon from "@/ui/icons/LinkedinIcon"
import CloudinaryImage from "@/ui/CloudinaryImage"
import { Button } from "@/ui/shadcn/button"
import { EditHeroSheet } from "./EditHeroSheet"
import { CreateHeroSheet } from "@/features/Hero/features/CreateHeroSheet/components/CreateHeroSheet"
import ChangeHeroPhotoSheet from "./ChangeHeroPhotoSheet"
import { useState } from "react"
import ChangeResumePDFSheet from "./ChangeResumePDFSheet"
import WorkSheet from "@/features/Hero/features/WorkSheet/components/WorkSheet"
import EducationSheet from "@/features/Hero/features/EducationSheet/components/EducationSheet"
import SkillSheet from "@/features/Hero/features/SkillSheet/components/SkillsSheet"
import { useQuery } from "@tanstack/react-query"
import createBioQueryOptions from "@/features/Hero/hooks/createBioQueryOptions"

const AdminHero = () => {
  const { data, isPending } = useQuery(
    createBioQueryOptions({ staleTime: 1000 * 60 * 5 })
  )
  const [imgVersion, setImgVersion] = useState<number | undefined>(undefined)

  if (!data)
    return (
      <div className="hero-container">
        <div></div>
        <div className="flex justify-center">
          <CreateHeroSheet />
        </div>
      </div>
    )

  return (
    <div className="hero-container">
      <div className="hero-flex-wrapper">
        <div className="hero-inner">
          {/*Hero Image*/}
          <div className="hero-image-container">
            <div className="w-full h-full relative  group">
              <CloudinaryImage
                src={data.bioPictureCloudinaryId}
                alt="Hero Image"
                width={500}
                height={500}
                className="w-full h-auto object-cover transition-opacity duration-300 group-hover:opacity-30"
                version={imgVersion}
              />
              <div className=" flex gap-2 duration-300 opacity-0 absolute top-1/2 left-1/2  group-hover:opacity-100 transition-all color-bg  text-center -translate-x-1/2 -translate-y-1/2">
                <ChangeHeroPhotoSheet
                  bioPictureCloudinaryId={data.bioPictureCloudinaryId}
                  onUploadSuccess={() => {
                    setImgVersion(Date.now())
                  }}
                />
              </div>
            </div>
          </div>

          {/*Hero Description*/}
          <div className="hero-description-container">
            <div className="hero-content">
              {/* Name and Social Icons Row */}
              <div className="hero-name-row">
                <div className="hero-name">
                  {data.name}
                  <EditHeroSheet data={data} />
                </div>
                <div className="hero-social-row">
                  <div className="hero-name-subtext">{data.nameSubtext}</div>

                  {[...Array(3).keys()].map((key) => (
                    <div key={key} className="hero-spacer" />
                  ))}

                  <div className="hero-social-button">
                    <Button variant={"ghost"} disabled>
                      <Mail />
                    </Button>
                  </div>
                  <div className="hero-social-button">
                    <Button variant={"ghost"} disabled>
                      <GithubIcon />
                    </Button>
                  </div>
                  <div className="hero-social-button">
                    <Button variant={"ghost"} disabled>
                      <LinkedinIcon />
                    </Button>
                  </div>
                  <div className="hero-social-button">
                    <Button variant={"ghost"} disabled>
                      <InstagramIcon />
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
                    <WorkSheet />
                  </div>
                  <div className="hero-nav-button">
                    <SkillSheet />
                  </div>
                  <div className="hero-nav-button">
                    <EducationSheet />
                  </div>
                  <div className="hero-nav-button">
                    <ChangeResumePDFSheet
                      resumePdfCloudinaryId={data.resumePdfCloudinaryId}
                    />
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

export default AdminHero
