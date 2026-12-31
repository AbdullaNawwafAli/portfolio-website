import { useFormContext } from "@/ui/form/useAppForm"
import { FieldGroup } from "@/ui/shadcn/field"
import { useStore } from "@tanstack/react-form"
import { type ReactNode, useLayoutEffect, useRef } from "react"

export interface EntryFormProps<T> {
  /** Left out when adding a new entry */
  entry?: T
  /** Ties the form to the Save button in the sheet's footer */
  formId: string
  onDirtyChange: (isDirty: boolean) => void
  /** Runs the request, which returns the saved entry's id, and closes the form */
  onSave: (request: () => Promise<string>) => Promise<void>
}

interface EntryFormFrameProps extends Pick<
  EntryFormProps<unknown>,
  "formId" | "onDirtyChange"
> {
  /** The fields */
  children: ReactNode
}

/**
 * The form around the fields of any entry. Goes inside form.AppForm.
 *
 * - It takes focus when it appears, which can be after the sheet has opened it,
 *   since its code is loaded the first time.
 * - Unsaved changes are reported in a layout effect, to be in time for the next
 *   key press, which may be Escape.
 */
const EntryForm = ({
  formId,
  onDirtyChange,
  children,
}: EntryFormFrameProps) => {
  const form = useFormContext()
  const formRef = useRef<HTMLFormElement>(null)
  const isDirty = useStore(form.store, (state) => !state.isDefaultValue)

  useLayoutEffect(() => onDirtyChange(isDirty), [isDirty, onDirtyChange])
  useLayoutEffect(() => {
    formRef.current
      ?.querySelector<HTMLElement>("input, textarea")
      ?.focus({ preventScroll: true })
  }, [])

  return (
    <form
      ref={formRef}
      id={formId}
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        form.handleSubmit()
      }}
    >
      <FieldGroup>{children}</FieldGroup>
    </form>
  )
}

export default EntryForm
