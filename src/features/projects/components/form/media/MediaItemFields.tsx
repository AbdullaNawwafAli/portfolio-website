import MoveButtons from "@/ui/MoveButtons"
import { Badge } from "@/ui/shadcn/badge"
import { Button } from "@/ui/shadcn/button"
import { Trash } from "lucide-react"
import type {
  MediaItemActions,
  ProjectMediaFormItem,
} from "./ProjectMediaField"
import { Field, FieldError, FieldLabel } from "@/ui/shadcn/field"
import { Input } from "@/ui/shadcn/input"

interface MediaItemButtonsProps {
  item: ProjectMediaFormItem
  index: number
  count: number
  actions: MediaItemActions
}

/** The buttons that make a media item the thumbnail, move it or remove it. */
export const MediaItemButtons = ({
  item,
  index,
  count,
  actions,
}: MediaItemButtonsProps) => {
  const name = item.alt.trim() || `item ${index + 1}`

  return (
    <div className="flex flex-wrap items-center gap-1">
      {item.isThumbnail ? (
        <Badge className="mr-auto h-8 rounded-none px-3 text-sm">
          Thumbnail
        </Badge>
      ) : (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="mr-auto pointer-coarse:h-11"
          onClick={actions.onChooseThumbnail}
          aria-label={`Use ${name} as thumbnail`}
        >
          Use as thumbnail
        </Button>
      )}
      <MoveButtons
        id={item.key}
        name={name}
        index={index}
        count={count}
        onMove={actions.onMove}
      />
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="pointer-coarse:size-11"
        onClick={actions.onRemove}
        aria-label={`Remove ${name}`}
      >
        <Trash />
      </Button>
    </div>
  )
}

interface MediaTextInputProps {
  id: string
  label: string
  placeholder?: string
  maxLength: number
  value: string
  onChange: (value: string) => void
  errors: Array<{ message?: string } | undefined>
}

/** A text field of one media item, such as its alt text. */
export const MediaTextInput = ({
  id,
  label,
  errors,
  onChange,
  ...props
}: MediaTextInputProps) => {
  const isInvalid = errors.length > 0

  return (
    <Field data-invalid={isInvalid} className="gap-1.5">
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Input
        id={id}
        className="pointer-coarse:h-11"
        autoComplete="off"
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={isInvalid}
        aria-describedby={isInvalid ? `${id}-error` : undefined}
        {...props}
      />
      <FieldError id={`${id}-error`} errors={errors} />
    </Field>
  )
}
