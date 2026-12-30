import { ReactNode } from "react"

export interface FormControlProps {
  label: string
  description?: string
  type?: string
  placeholder?: string
  /** For browsers and password managers. Off by default. */
  autoComplete?: string
  /** For the control itself, where it takes one */
  className?: string
}

export interface FormBaseProps extends FormControlProps {
  children: ReactNode
  horizontal?: boolean
  controlFirst?: boolean
}

import React from "react"
import { useFieldContext } from "../hooks/hooks"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/ui/shadcn/field"

/**
 * A field's label, control and error. Controls don't call handleBlur, because it removes
 * the error of a refused save, and what is below then moves just as it is clicked.
 */
const FormBase = ({
  label,
  description,
  children,
  controlFirst,
  horizontal,
}: FormBaseProps) => {
  const field = useFieldContext()
  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid

  const labelElement = (
    <>
      <FieldLabel htmlFor={field.name}>{label}</FieldLabel>
      {description && <FieldDescription>{description}</FieldDescription>}
    </>
  )

  const errorElement = isInvalid && (
    <FieldError errors={field.state.meta.errors} />
  )

  return (
    <Field
      data-invalid={isInvalid}
      orientation={horizontal ? "horizontal" : undefined}
    >
      {controlFirst ? (
        <>
          <>
            {children}
            <FieldContent>
              {labelElement} {errorElement}
            </FieldContent>
          </>
        </>
      ) : (
        <>
          <FieldContent>{labelElement}</FieldContent>
          {children}
          {errorElement}
        </>
      )}
    </Field>
  )
}

export default FormBase
