import { Checkbox } from "@/ui/shadcn/checkbox"
import { Field, FieldLabel } from "@/ui/shadcn/field"
import { useFieldContext } from "@/ui/form/useAppForm"

/** A checkbox field, with its label beside it. */
const FormCheckbox = ({ label }: { label: string }) => {
  const field = useFieldContext<boolean>()

  return (
    <Field orientation="horizontal" className="w-fit">
      <Checkbox
        id={field.name}
        name={field.name}
        checked={field.state.value}
        onBlur={field.handleBlur}
        onCheckedChange={(checked) => field.handleChange(checked === true)}
      />
      <FieldLabel htmlFor={field.name} className="cursor-pointer py-1">
        {label}
      </FieldLabel>
    </Field>
  )
}

export default FormCheckbox
