import { Field, FieldLabel } from "@/ui/shadcn/field"
import { useFieldContext } from "../hooks/hooks"

const FormCheckbox = ({ label }: { label: string }) => {
  const field = useFieldContext<boolean>()

  return (
    <Field orientation="horizontal" className="w-fit">
      <input
        type="checkbox"
        id={field.name}
        name={field.name}
        className="size-4 shrink-0 cursor-pointer"
        checked={field.state.value}
        onBlur={field.handleBlur}
        onChange={(e) => field.handleChange(e.target.checked)}
      />
      <FieldLabel htmlFor={field.name} className="cursor-pointer py-1">
        {label}
      </FieldLabel>
    </Field>
  )
}

export default FormCheckbox
