import useBioFieldEditor from "../hooks/useBioFieldEditor"
import { editHeroFormSchema } from "../schemas/editHeroSchema"
import { Button } from "@/ui/shadcn/button"
import { cn } from "@/utils/shadcn"
import { useId, useRef, useState, type KeyboardEvent } from "react"
import EditablePencil from "./EditablePencil"

interface EditableTextProps {
  field:
    | "greeting"
    | "name"
    | "roleIntro"
    | "nameSubtext"
    | "basedIn"
    | "country"
    | "openTo"
    | "positions"
    | "heroDescription"
  label: string
  value: string
  /** Shown while there is no value */
  placeholder: string
  /** Point it out, after trying to publish without it */
  isMissing: boolean
  onSave: (value: string) => Promise<unknown>
}

/**
 * Hero text that turns into a text box when clicked. It is made of spans because
 * it sits inside headings and paragraphs, where a form is not allowed.
 */
const EditableText = (props: EditableTextProps) => {
  const { field, label, value, placeholder, isMissing } = props
  const [isEditing, setIsEditing] = useState(false)
  const returnFocus = useRef(false)

  if (isEditing) {
    return (
      <TextEditor
        {...props}
        onClose={({ keepFocus }) => {
          returnFocus.current = keepFocus
          setIsEditing(false)
        }}
      />
    )
  }

  return (
    <span
      // A real button cannot wrap mid-line the way the public hero's text does
      role="button"
      tabIndex={0}
      aria-label={
        value
          ? `Edit ${label.toLowerCase()}: ${value}`
          : `Add ${label.toLowerCase()}${isMissing ? " (missing)" : ""}`
      }
      data-hero-part={field}
      data-empty={!value || undefined}
      data-missing={isMissing || undefined}
      className="editable"
      ref={(element) => {
        if (element && returnFocus.current) {
          returnFocus.current = false
          element.focus()
        }
      }}
      onClick={() => setIsEditing(true)}
      onKeyDown={(e) => {
        if (e.key !== "Enter" && e.key !== " ") return
        e.preventDefault()
        setIsEditing(true)
      }}
    >
      {value || placeholder}
      <EditablePencil />
    </span>
  )
}

interface TextEditorProps extends EditableTextProps {
  onClose: (options: { keepFocus: boolean }) => void
}

const TextEditor = ({
  field,
  label,
  value,
  placeholder,
  onSave,
  onClose,
}: TextEditorProps) => {
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const errorId = useId()
  const maxLength = editHeroFormSchema.shape[field].maxLength

  const { draft, setDraft, isDirty, isPending, error, save } =
    useBioFieldEditor({
      field,
      savedValue: value,
      onSave,
      onSaved: () => onClose({ keepFocus: true }),
      onRejected: () => inputRef.current?.focus(),
    })

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape" && !isPending) {
      onClose({ keepFocus: true })
    }
  }

  const handleInputKeyDown = (e: KeyboardEvent) => {
    if (e.key !== "Enter") return
    // Hero text is a single paragraph, so Enter saves instead of adding a line
    e.preventDefault()
    // This Enter only confirms a word being composed (229 is for Safari)
    if (e.nativeEvent.isComposing || e.keyCode === 229) return
    save()
  }

  return (
    <span
      className="editable-editor"
      data-hero-editor
      onKeyDown={handleKeyDown}
      onBlur={(e) => {
        // Clicking away closes an untouched editor but never drops typed text
        if (isDirty || isPending) return
        if (e.currentTarget.contains(e.relatedTarget)) return
        onClose({ keepFocus: false })
      }}
    >
      <textarea
        ref={inputRef}
        autoFocus
        rows={1}
        value={draft}
        placeholder={placeholder}
        readOnly={isPending}
        aria-label={label}
        aria-invalid={!!error}
        aria-describedby={error ? errorId : undefined}
        className="editable-input"
        onFocus={(e) => {
          const end = e.target.value.length
          e.target.setSelectionRange(end, end)
        }}
        onChange={(e) => setDraft(e.target.value.replace(/\s*\n\s*/g, " "))}
        onKeyDown={handleInputKeyDown}
      />
      <span className="editable-footer">
        <Button size="sm" onClick={save} disabled={isPending}>
          {isPending ? "Saving..." : "Save"}
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => onClose({ keepFocus: true })}
          disabled={isPending}
        >
          Cancel
        </Button>
        {maxLength && (
          <span
            className={cn(
              "tabular-nums",
              draft.trim().length > maxLength && "text-destructive"
            )}
          >
            {draft.trim().length}/{maxLength}
          </span>
        )}
        {error && (
          <span id={errorId} role="alert" className="text-destructive">
            {error}
          </span>
        )}
      </span>
    </span>
  )
}

export default EditableText
