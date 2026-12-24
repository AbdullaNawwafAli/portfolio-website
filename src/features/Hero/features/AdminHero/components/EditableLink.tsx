import useBioFieldEditor from "../hooks/useBioFieldEditor"
import { Button } from "@/ui/shadcn/button"
import { Field, FieldError, FieldLabel } from "@/ui/shadcn/field"
import { Input } from "@/ui/shadcn/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/shadcn/popover"
import { useId, useRef, useState, type ReactElement } from "react"

interface EditableLinkProps {
  field: "email" | "githubUrl" | "linkedInUrl" | "instagramUrl"
  label: string
  value: string
  onSave: (value: string) => Promise<unknown>
  /** The hero's own button, which opens the editor */
  children: ReactElement
}

/** Edits a value the hero links to but does not show, in a popover */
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

  const cancel = () => {
    if (isPending) return
    reset()
    setOpen(false)
  }

  return (
    <Popover
      open={open}
      onOpenChange={(nextOpen) => {
        if (nextOpen) {
          reset()
          setOpen(true)
        } else if (!isDirty) {
          // Clicking away never drops typed text; Escape and Cancel do
          cancel()
        }
      }}
    >
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent
        className="w-80 max-w-[calc(100vw-2.5rem)]"
        data-hero-editor
        aria-label={`${value ? "Edit" : "Add"} ${label}`}
        onEscapeKeyDown={(e) => {
          e.preventDefault()
          cancel()
        }}
      >
        <form
          noValidate
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault()
            save()
          }}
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
          <div className="flex gap-2">
            <Button type="submit" size="sm" disabled={isPending}>
              {isPending ? "Saving..." : "Save"}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={cancel}
              disabled={isPending}
            >
              Cancel
            </Button>
          </div>
        </form>
      </PopoverContent>
    </Popover>
  )
}

export default EditableLink
