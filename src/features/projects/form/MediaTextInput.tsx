import { Field, FieldError, FieldLabel } from "@/ui/shadcn/field"
import { Input } from "@/ui/shadcn/input"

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
const MediaTextInput = ({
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

export default MediaTextInput
