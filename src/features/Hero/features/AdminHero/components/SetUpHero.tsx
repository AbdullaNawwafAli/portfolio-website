import { Button } from "@/ui/shadcn/button"
import { useEffect, useRef, useState } from "react"
import usePublishHero from "../hooks/usePublishHero"
import {
  EMPTY_HERO_DRAFT,
  getMissingHeroParts,
  HERO_PARTS,
  type HeroDraft,
} from "../utils/heroDraft"
import EditableHero from "./EditableHero"
import LocalPhoto from "./LocalPhoto"

/** The hero before there is a Bio: filled in place, then published in one go */
const SetUpHero = () => {
  const [draft, setDraft] = useState<HeroDraft>(EMPTY_HERO_DRAFT)
  const [hasTriedPublishing, setHasTriedPublishing] = useState(false)
  const [hasOpenEditor, setHasOpenEditor] = useState(false)
  const heroRef = useRef<HTMLDivElement>(null)
  const { mutate, isPending } = usePublishHero()

  const missing = getMissingHeroParts(draft)
  const isDirty = draft !== EMPTY_HERO_DRAFT

  useEffect(() => {
    if (!isDirty) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener("beforeunload", warn)
    return () => window.removeEventListener("beforeunload", warn)
  }, [isDirty])

  const change = async (update: (current: HeroDraft) => HeroDraft) => {
    setDraft(update)
  }

  const publish = () => {
    if (isPending) return
    setHasTriedPublishing(true)

    // Untouched editors close when focus leaves them, so an open one has
    // something typed or chosen that publishing would drop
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
        // Going back to the open editor answers the message about it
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

export default SetUpHero
