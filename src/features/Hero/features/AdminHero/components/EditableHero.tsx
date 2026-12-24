import HeroLayout from "@/features/Hero/components/HeroLayout"
import LocalTime from "@/features/Hero/components/LocalTime"
import EducationSheet from "@/features/Hero/features/EducationSheet/components/EducationSheet"
import SkillsSheet from "@/features/Hero/features/SkillSheet/components/SkillsSheet"
import WorkSheet from "@/features/Hero/features/WorkSheet/components/WorkSheet"
import type { updatedBioDataDto } from "@/features/Hero/types/bioData"
import type { BioField } from "@/features/Hero/utils/bioFields"
import GithubIcon from "@/ui/icons/GithubIcon"
import InstagramIcon from "@/ui/icons/InstagramIcon"
import LinkedinIcon from "@/ui/icons/LinkedinIcon"
import { Button } from "@/ui/shadcn/button"
import { ArrowDownToLine, ImagePlus, Mail } from "lucide-react"
import type { ReactNode } from "react"
import type { HeroPart } from "../utils/heroDraft"
import ChangeHeroPhotoPopover from "./ChangeHeroPhotoPopover"
import ChangeResumePopover from "./ChangeResumePopover"
import EditableLink from "./EditableLink"
import EditableLocation from "./EditableLocation"
import EditablePencil from "./EditablePencil"
import EditableText from "./EditableText"

const socialLinks = [
  { field: "githubUrl", name: "GitHub", Icon: GithubIcon },
  { field: "linkedInUrl", name: "LinkedIn", Icon: LinkedinIcon },
  { field: "instagramUrl", name: "Instagram", Icon: InstagramIcon },
] as const

interface EditableHeroProps {
  fields: updatedBioDataDto
  /** Null until a photo has been chosen */
  photo: ReactNode
  /** Shows which resume is in use. Null until one has been chosen */
  currentResume: ReactNode
  /** Empty parts to point out, after trying to publish without them */
  missingParts?: readonly HeroPart[]
  onSaveField: (field: BioField, value: string) => Promise<unknown>
  onSavePhoto: (photo: File) => Promise<unknown>
  onSaveResume: (resume: File) => Promise<unknown>
}

/** The hero with every part editable, for both setting it up and changing it */
const EditableHero = ({
  fields,
  photo,
  currentResume,
  missingParts = [],
  onSaveField,
  onSavePhoto,
  onSaveResume,
}: EditableHeroProps) => {
  const textProps = (field: BioField) => ({
    value: fields[field],
    isMissing: missingParts.includes(field),
    onSave: (value: string) => onSaveField(field, value),
  })

  const linkProps = (field: BioField) => ({
    value: fields[field],
    onSave: (value: string) => onSaveField(field, value),
  })

  const buttonProps = (part: HeroPart, isFilled: boolean, label: string) => {
    const isMissing = missingParts.includes(part)
    return {
      "aria-label": `${isFilled ? "Edit" : "Add"} ${label}${isMissing ? " (missing)" : ""}`,
      "data-hero-part": part,
      "data-empty": !isFilled || undefined,
      "data-missing": isMissing || undefined,
    }
  }

  return (
    <div className="relative w-full">
      <p className="editable-hint">Tap anything to edit</p>
      <HeroLayout
        greeting={
          <EditableText
            field="greeting"
            label="Greeting"
            placeholder="Your greeting"
            {...textProps("greeting")}
          />
        }
        name={
          <EditableText
            field="name"
            label="Name"
            placeholder="Your name"
            {...textProps("name")}
          />
        }
        roleIntro={
          <EditableText
            field="roleIntro"
            label="Text before role"
            placeholder="and I am a"
            {...textProps("roleIntro")}
          />
        }
        role={
          <EditableText
            field="nameSubtext"
            label="Role"
            placeholder="Your role"
            {...textProps("nameSubtext")}
          />
        }
        basedIn={
          <EditableText
            field="basedIn"
            label="Text before city"
            placeholder="Based in"
            {...textProps("basedIn")}
          />
        }
        location={
          <EditableLocation {...linkProps("location")}>
            <button
              type="button"
              className="editable"
              {...buttonProps(
                "location",
                !!fields.location,
                `city: ${fields.location}`
              )}
            >
              {fields.location}
              <EditablePencil />
            </button>
          </EditableLocation>
        }
        localTime={<LocalTime location={fields.location} />}
        openTo={
          <EditableText
            field="openTo"
            label="Text before positions"
            placeholder="open to"
            {...textProps("openTo")}
          />
        }
        positions={
          <EditableText
            field="positions"
            label="Positions"
            placeholder="Positions you want (optional)"
            {...textProps("positions")}
          />
        }
        socialLinks={socialLinks.map(({ field, name, Icon }) => (
          <EditableLink
            key={field}
            field={field}
            label={`${name} URL`}
            {...linkProps(field)}
          >
            <Button
              variant="ghost"
              size="icon"
              className="intro-link editable"
              {...buttonProps(field, !!fields[field], `${name} URL`)}
            >
              <Icon />
              <EditablePencil />
            </Button>
          </EditableLink>
        ))}
        photo={
          <ChangeHeroPhotoPopover onSave={onSavePhoto}>
            <button
              type="button"
              className="editable editable-photo"
              {...buttonProps("heroPhoto", !!photo, "photo")}
            >
              {photo ?? (
                <span className="editable-photo-empty">
                  <ImagePlus />
                  Add photo
                </span>
              )}
              <EditablePencil />
            </button>
          </ChangeHeroPhotoPopover>
        }
        description={
          <EditableText
            field="heroDescription"
            label="Description"
            placeholder="A short description of you and your work"
            {...textProps("heroDescription")}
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
            <EditableLink field="email" label="Email" {...linkProps("email")}>
              <Button
                variant="outline"
                className="bio-action editable"
                {...buttonProps("email", !!fields.email, "email")}
              >
                Email <Mail />
                <EditablePencil />
              </Button>
            </EditableLink>
            <ChangeResumePopover
              currentResume={currentResume}
              onSave={onSaveResume}
            >
              <Button
                className="bio-action intro-resume editable"
                {...buttonProps("resumePdf", !!currentResume, "resume")}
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

export default EditableHero
