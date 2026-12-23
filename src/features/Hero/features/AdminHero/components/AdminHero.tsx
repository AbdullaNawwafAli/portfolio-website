"use client"
import CloudinaryImage from "@/ui/CloudinaryImage"
import GithubIcon from "@/ui/icons/GithubIcon"
import InstagramIcon from "@/ui/icons/InstagramIcon"
import LinkedinIcon from "@/ui/icons/LinkedinIcon"
import { Button } from "@/ui/shadcn/button"
import { Skeleton } from "@/ui/shadcn/skeleton"
import { CreateHeroSheet } from "@/features/Hero/features/CreateHeroSheet/components/CreateHeroSheet"
import HeroLayout from "@/features/Hero/components/HeroLayout"
import ChangeHeroPhotoSheet from "./ChangeHeroPhotoSheet"
import ChangeResumePopover from "./ChangeResumePopover"
import EditableLink from "./EditableLink"
import EditablePencil from "./EditablePencil"
import EditableText from "./EditableText"
import { ArrowDownToLine, Mail } from "lucide-react"
import { useState } from "react"
import WorkSheet from "@/features/Hero/features/WorkSheet/components/WorkSheet"
import EducationSheet from "@/features/Hero/features/EducationSheet/components/EducationSheet"
import SkillsSheet from "@/features/Hero/features/SkillSheet/components/SkillsSheet"
import { useQuery } from "@tanstack/react-query"
import createBioQueryOptions from "@/features/Hero/hooks/createBioQueryOptions"

const socialLinks = [
  { field: "githubUrl", name: "GitHub", Icon: GithubIcon },
  { field: "linkedInUrl", name: "LinkedIn", Icon: LinkedinIcon },
  { field: "instagramUrl", name: "Instagram", Icon: InstagramIcon },
] as const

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
      <section className="intro-container">
        <div className="hero-empty">
          <p>Set up your hero to publish the portfolio.</p>
          <CreateHeroSheet />
        </div>
      </section>
    )
  }

  return (
    <div className="relative w-full">
      <p className="editable-hint">Tap anything to edit</p>
      <HeroLayout
        greeting={
          <EditableText
            field="greeting"
            label="Greeting"
            value={data.greeting}
          />
        }
        name={<EditableText field="name" label="Name" value={data.name} />}
        roleIntro={
          <EditableText
            field="roleIntro"
            label="Text before role"
            value={data.roleIntro}
          />
        }
        role={
          <EditableText
            field="nameSubtext"
            label="Role"
            value={data.nameSubtext}
          />
        }
        socialLinks={socialLinks.map(({ field, name, Icon }) => (
          <EditableLink
            key={field}
            field={field}
            label={`${name} URL`}
            value={data[field]}
          >
            <Button
              variant="ghost"
              size="icon"
              className="intro-link editable"
              aria-label={`Edit ${name} URL`}
            >
              <Icon />
              <EditablePencil />
            </Button>
          </EditableLink>
        ))}
        photo={
          <ChangeHeroPhotoSheet
            bioPictureCloudinaryId={data.bioPictureCloudinaryId}
            onUploadSuccess={() => setImgVersion(Date.now())}
          >
            <button
              type="button"
              className="editable editable-photo"
              aria-label="Change photo"
            >
              <CloudinaryImage
                src={data.bioPictureCloudinaryId}
                alt={data.name}
                width={640}
                height={640}
                sizes="(min-width: 768px) 285px, 208px"
                preload
                className="hero-image"
                version={imgVersion}
              />
              <EditablePencil />
            </button>
          </ChangeHeroPhotoSheet>
        }
        description={
          <EditableText
            field="heroDescription"
            label="Description"
            value={data.heroDescription}
          />
        }
        background={
          <>
            <WorkSheet />
            <SkillsSheet />
            <EducationSheet />
          </>
        }
        contact={
          <>
            <EditableLink field="email" label="Email" value={data.email}>
              <Button
                variant="outline"
                className="bio-action editable"
                aria-label="Edit email"
              >
                Email <Mail />
                <EditablePencil />
              </Button>
            </EditableLink>
            <ChangeResumePopover
              resumePdfCloudinaryId={data.resumePdfCloudinaryId}
            >
              <Button
                className="bio-action intro-resume editable"
                aria-label="Change resume"
              >
                Resume <ArrowDownToLine />
                <EditablePencil />
              </Button>
            </ChangeResumePopover>
          </>
        }
      />
    </div>
  )
}

export default AdminHero
