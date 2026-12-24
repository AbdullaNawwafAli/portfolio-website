import {
  getBioFieldError,
  type BioField,
} from "@/features/Hero/utils/bioFields"
import { useMutation } from "@tanstack/react-query"
import { useState } from "react"

interface BioFieldEditorOptions {
  field: BioField
  savedValue: string
  onSave: (value: string) => Promise<unknown>
  onSaved: () => void
  /** The save was refused or failed, and the typed text is still there */
  onRejected: () => void
}

/** The draft, validation and saving shared by the inline and popover editors */
export default function useBioFieldEditor({
  field,
  savedValue,
  onSave,
  onSaved,
  onRejected,
}: BioFieldEditorOptions) {
  const [draft, setDraft] = useState(savedValue)
  const [hasTriedSaving, setHasTriedSaving] = useState(false)
  const { mutate, isPending } = useMutation({ mutationFn: onSave })

  const value = draft.trim()
  const error = getBioFieldError(field, value)
  const isDirty = value !== savedValue

  const reset = () => {
    setDraft(savedValue)
    setHasTriedSaving(false)
  }

  const save = () => {
    if (isPending) return
    if (!isDirty) return onSaved()

    setHasTriedSaving(true)
    if (error) return onRejected()
    mutate(value, { onSuccess: onSaved, onError: onRejected })
  }

  return {
    draft,
    setDraft,
    isDirty,
    isPending,
    // Only complain once the Admin has tried to save
    error: hasTriedSaving ? error : null,
    reset,
    save,
  }
}
