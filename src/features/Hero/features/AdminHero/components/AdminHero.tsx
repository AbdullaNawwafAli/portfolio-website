"use client"
import CloudinaryImage from "@/ui/CloudinaryImage"
import { Skeleton } from "@/ui/shadcn/skeleton"
import { EditHeroSheet } from "./EditHeroSheet"
import { CreateHeroSheet } from "@/features/Hero/features/CreateHeroSheet/components/CreateHeroSheet"
import ChangeHeroPhotoSheet from "./ChangeHeroPhotoSheet"
import { useState, type CSSProperties } from "react"
import ChangeResumePDFSheet from "./ChangeResumePDFSheet"
import WorkSheet from "@/features/Hero/features/WorkSheet/components/WorkSheet"
import EducationSheet from "@/features/Hero/features/EducationSheet/components/EducationSheet"
import SkillsSheet from "@/features/Hero/features/SkillSheet/components/SkillsSheet"
import { useQuery } from "@tanstack/react-query"
import createBioQueryOptions from "@/features/Hero/hooks/createBioQueryOptions"

const AdminHero = () => {
  const { data, isPending, isError } = useQuery(
    createBioQueryOptions({ staleTime: 1000 * 60 * 5 })
  )
  const [imgVersion, setImgVersion] = useState<number | undefined>(undefined)

  if (isPending) return <Skeleton className="h-96 w-full" />

  if (isError) {
    return <p>The hero could not be loaded. Please refresh the page.</p>
  }

  if (!data) {
    return (
      <section className="hero-container">
        <div className="hero-empty">
          <p>Set up your hero to publish the portfolio.</p>
          <CreateHeroSheet />
        </div>
      </section>
    )
  }

  return (
    <section
      className="hero-container"
      style={{ "--name-length": data.name.length } as CSSProperties}
    >
      <div className="hero-image-container">
        <CloudinaryImage
          src={data.bioPictureCloudinaryId}
          alt={data.name}
          width={800}
          height={1000}
          sizes="(min-width: 768px) 20vw, 50vw"
          preload
          className="hero-image"
          version={imgVersion}
        />
        <div className="absolute right-2 bottom-2">
          <ChangeHeroPhotoSheet
            bioPictureCloudinaryId={data.bioPictureCloudinaryId}
            onUploadSuccess={() => {
              setImgVersion(Date.now())
            }}
          />
        </div>
      </div>

      <div className="hero-intro">
        <h1 className="hero-name">{data.name}</h1>
        <p className="hero-name-subtext">{data.nameSubtext}</p>
      </div>

      <div className="hero-body">
        <p className="hero-description-text">{data.heroDescription}</p>
        <EditHeroSheet data={data} />

        <div className="hero-links">
          <WorkSheet />
          <SkillsSheet />
          <EducationSheet />
          <ChangeResumePDFSheet
            resumePdfCloudinaryId={data.resumePdfCloudinaryId}
          />
        </div>
      </div>
    </section>
  )
}

export default AdminHero
