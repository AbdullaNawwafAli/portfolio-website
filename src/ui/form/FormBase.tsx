import { Field, FieldContent, FieldError, FieldLabel } from "@/ui/shadcn/field"
import type { ReactNode } from "react"
import { useFieldContext } from "./useAppForm"

export interface FormControlProps {
  label: string
  type?: string
  placeholder?: string
  /** For browsers and password managers. Off by default. */
  autoComplete?: string
  /** For the control itself, where it takes one */
  className?: string
}

interface FormBaseProps {
  label: string
  children: ReactNode
}

/** The field a control belongs to, and whether to show it as invalid. */
export const useControl = <T,>() => {
  const field = useFieldContext<T>()
  const { isTouched, isValid } = field.state.meta
  return { field, isInvalid: isTouched && !isValid }
}

/**
 * A field's label, control and error. Controls don't call handleBlur, because it removes
 * the error of a refused save, and what is below then moves just as it is clicked.
 */
const FormBase = ({ label, children }: FormBaseProps) => {
  const { field, isInvalid } = useControl()

  return (
    <Field data-invalid={isInvalid}>
      <FieldContent>
        <FieldLabel htmlFor={field.name}>{label}</FieldLabel>
      </FieldContent>
      {children}
      {isInvalid && <FieldError errors={field.state.meta.errors} />}
    </Field>
  )
}

export default FormBase
