import { Field, FieldError, FieldLabel } from "@/ui/shadcn/field"
import { Input } from "@/ui/shadcn/input"
import { useId, useRef, useState, type ReactElement } from "react"
import EditorPopover from "@/features/hero/components/edit/popovers/EditorPopover"
import useBioFieldEditor from "./useBioFieldEditor"

interface EditableLinkProps {
  field: "email" | "githubUrl" | "linkedInUrl" | "instagramUrl"
  label: string
  value: string
  onSave: (value: string) => Promise<unknown>
  /** The hero's own button, which opens the editor */
  children: ReactElement
}

/** Edits a value the hero links to but does not show, in a popover. */
const EditableLink = ({
  field,
  label,
  value,
  onSave,
  children,
}: EditableLinkProps) => {
  const [open, setOpen] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const inputId = useId()
  const errorId = useId()

  const { draft, setDraft, isDirty, isPending, error, reset, save } =
    useBioFieldEditor({
      field,
      savedValue: value,
      onSave,
      onSaved: () => setOpen(false),
      onRejected: () => inputRef.current?.focus(),
    })

  return (
    <EditorPopover
      open={open}
      onOpenChange={setOpen}
      label={`${value ? "Edit" : "Add"} ${label}`}
      trigger={children}
      isDirty={isDirty}
      isPending={isPending}
      onReset={reset}
      onSubmit={save}
    >
      <Field data-invalid={!!error}>
        <FieldLabel htmlFor={inputId}>{label}</FieldLabel>
        <Input
          ref={inputRef}
          id={inputId}
          type={field === "email" ? "email" : "url"}
          value={draft}
          readOnly={isPending}
          onChange={(e) => setDraft(e.target.value)}
          aria-invalid={!!error}
          aria-describedby={error ? errorId : undefined}
          autoComplete="off"
        />
        {error && <FieldError id={errorId}>{error}</FieldError>}
      </Field>
    </EditorPopover>
  )
}

export default EditableLink
