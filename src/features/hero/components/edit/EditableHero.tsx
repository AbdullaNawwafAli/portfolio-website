import HeroLayout, {
  socialLinks,
} from "@/features/hero/components/view/HeroLayout"
import LocalTime from "@/features/hero/components/view/LocalTime"
import BackgroundSheets from "@/features/background/components/BackgroundSheets"
import type { updatedBioDataDto } from "@/features/hero/data/schemas"
import type { BioField } from "@/features/hero/data/bioFields"
import { Button } from "@/ui/shadcn/button"
import { ArrowDownToLine, ImagePlus, Mail } from "lucide-react"
import { type ReactNode, useCallback } from "react"
import type { HeroPart } from "./heroDraft"
import ChangeFilePopover from "./popovers/ChangeFilePopover"
import EditableLink from "./fields/EditableLink"
import EditableLocation from "./fields/EditableLocation"
import EditableOpenTo from "./fields/EditableOpenTo"
import EditableText, { EditablePencil } from "./fields/EditableText"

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
        openTo={
          <EditableOpenTo
            openTo={textProps("openTo")}
            positions={textProps("positions")}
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
          <ChangeFilePopover
            part="heroPhoto"
            title="Change photo"
            label="Hero Photo"
            accept="image/*"
            onSave={onSavePhoto}
            renderPreview={(file) => (
              <div className="mx-auto size-48 overflow-hidden rounded-full bg-muted">
                <LocalPhoto file={file} alt="New photo preview" />
              </div>
            )}
          >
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
          </ChangeFilePopover>
        }
        description={
          <EditableText
            field="heroDescription"
            label="Description"
            placeholder="A short description of you and your work"
            {...textProps("heroDescription")}
          />
        }
        background={<BackgroundSheets isAdmin />}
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
            <ChangeFilePopover
              part="resumePdf"
              title="Change resume"
              label="Resume PDF"
              accept="application/pdf"
              currentFile={currentResume}
              onSave={onSaveResume}
            >
              <Button
                className="bio-action intro-resume editable"
                {...buttonProps("resumePdf", !!currentResume, "resume")}
              >
                Résumé <ArrowDownToLine />
                <EditablePencil />
              </Button>
            </ChangeFilePopover>
          </>
        }
      />
    </div>
  )
}

interface LocalPhotoProps {
  file: File
  alt: string
}

/** A photo that has been chosen but not uploaded, cropped like the hero's */
export const LocalPhoto = ({ file, alt }: LocalPhotoProps) => {
  const showFile = useCallback(
    (img: HTMLImageElement) => {
      const objectUrl = URL.createObjectURL(file)
      img.src = objectUrl
      return () => URL.revokeObjectURL(objectUrl)
    },
    [file]
  )

  return (
    // eslint-disable-next-line @next/next/no-img-element -- a local file has nothing to optimize
    <img ref={showFile} alt={alt} className="hero-image" />
  )
}

export default EditableHero
