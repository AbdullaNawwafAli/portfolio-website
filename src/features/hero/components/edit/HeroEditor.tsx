import type { BioData } from "@/features/hero/data/schemas"
import CloudinaryImage from "@/ui/CloudinaryImage"
import { Button } from "@/ui/shadcn/button"
import Link from "next/link"
import {
  useReplaceBioFile,
  useUpdateBioField,
  usePublishHero,
} from "./useSaveBio"
import EditableHero, { LocalPhoto } from "./EditableHero"
import { useUnsavedChangesWarning } from "@/ui/form/useUnsavedChangesWarning"
import { useRef, useState } from "react"
import {
  EMPTY_HERO_DRAFT,
  getMissingHeroParts,
  HERO_PARTS,
  type HeroDraft,
} from "./heroDraft"

/**
 * The hero for the Admin: editable once there is a Bio, and to be set up until
 * then.
 */
const HeroEditor = ({ bio }: { bio: BioData | null }) =>
  bio ? <SavedHero bio={bio} /> : <SetUpHero />

/** The hero of an existing Bio, where each part saves on its own. */
const SavedHero = ({ bio }: { bio: BioData }) => {
  const { bioPictureCloudinaryId, resumePdfCloudinaryId } = bio
  const updateField = useUpdateBioField()
  const replacePhoto = useReplaceBioFile("bioPictureCloudinaryId", "Photo")
  const replaceResume = useReplaceBioFile("resumePdfCloudinaryId", "Resume")

  return (
    <EditableHero
      fields={bio}
      photo={
        <CloudinaryImage
          src={bioPictureCloudinaryId}
          alt={bio.name}
          width={640}
          height={640}
          sizes="(min-width: 768px) 285px, 208px"
          preload
          className="hero-image"
        />
      }
      currentResume={
        <Button asChild size="sm" variant="link" className="ml-auto px-0">
          <Link
            href={`https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload/${resumePdfCloudinaryId}.pdf`}
            target="_blank"
          >
            View current PDF
          </Link>
        </Button>
      }
      onSaveField={(field, value) => updateField.mutateAsync({ field, value })}
      onSavePhoto={replacePhoto.mutateAsync}
      onSaveResume={replaceResume.mutateAsync}
    />
  )
}

/**
 * The hero before there is a Bio: filled in place, then published in one go.
 * Untouched editors close when focus leaves them, so one that is still open
 * holds something that publishing would drop. Publishing then points it out
 * instead, until the Admin goes back to the hero.
 */
const SetUpHero = () => {
  const [draft, setDraft] = useState<HeroDraft>(EMPTY_HERO_DRAFT)
  const [hasTriedPublishing, setHasTriedPublishing] = useState(false)
  const [hasOpenEditor, setHasOpenEditor] = useState(false)
  const heroRef = useRef<HTMLDivElement>(null)
  const { mutate, isPending } = usePublishHero()

  const missing = getMissingHeroParts(draft)
  const isDirty = draft !== EMPTY_HERO_DRAFT

  useUnsavedChangesWarning(isDirty)

  const change = async (update: (current: HeroDraft) => HeroDraft) => {
    setDraft(update)
  }

  const publish = () => {
    if (isPending) return
    setHasTriedPublishing(true)

    const openEditor = document.querySelector<HTMLElement>(
      '[data-hero-editor]:not([data-state="closed"])'
    )
    setHasOpenEditor(!!openEditor)
    if (openEditor) {
      openEditor.querySelector<HTMLElement>("textarea, input")?.focus()
      return
    }

    if (missing.length > 0) {
      heroRef.current
        ?.querySelector<HTMLElement>(`[data-hero-part="${missing[0].part}"]`)
        ?.focus()
      return
    }

    mutate(draft)
  }

  let problem = ""
  if (hasOpenEditor) {
    problem = "Save or cancel the part you are editing first."
  } else if (hasTriedPublishing && missing.length > 0) {
    problem = `Still needed: ${missing.map(({ label }) => label).join(", ")}`
  }

  return (
    <div className="w-full">
      <div className="hero-setup-bar">
        <div>
          <h2 className="font-semibold">Set up your hero</h2>
          <p className="text-sm text-muted-foreground tabular-nums">
            {HERO_PARTS.length - missing.length} of {HERO_PARTS.length} filled
            in
          </p>
        </div>
        <p role="status" className="hero-setup-problem">
          {problem}
        </p>
        <Button onClick={publish} disabled={isPending}>
          {isPending ? "Publishing..." : "Publish hero"}
        </Button>
      </div>
      <div
        ref={heroRef}
        inert={isPending}
        onClickCapture={() => setHasOpenEditor(false)}
        onKeyDownCapture={() => setHasOpenEditor(false)}
      >
        <EditableHero
          fields={draft.fields}
          photo={
            draft.heroPhoto ? (
              <LocalPhoto
                file={draft.heroPhoto}
                alt={draft.fields.name || "Chosen photo"}
              />
            ) : null
          }
          currentResume={
            draft.resumePdf ? (
              <p className="text-sm wrap-anywhere text-muted-foreground">
                Chosen: {draft.resumePdf.name}
              </p>
            ) : null
          }
          missingParts={
            hasTriedPublishing ? missing.map(({ part }) => part) : []
          }
          onSaveField={(field, value) =>
            change((current) => ({
              ...current,
              fields: { ...current.fields, [field]: value },
            }))
          }
          onSavePhoto={(heroPhoto) =>
            change((current) => ({ ...current, heroPhoto }))
          }
          onSaveResume={(resumePdf) =>
            change((current) => ({ ...current, resumePdf }))
          }
        />
      </div>
    </div>
  )
}

export default HeroEditor
