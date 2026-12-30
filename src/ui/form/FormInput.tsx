import { Input } from "@/ui/shadcn/input"
import FormBase, { type FormControlProps, useControl } from "./FormBase"

/** A single-line text field. */
const FormInput = (props: FormControlProps) => {
  const { field, isInvalid } = useControl<string>()

  return (
    <FormBase label={props.label}>
      <Input
        id={field.name}
        name={field.name}
        type={props.type || "text"}
        value={field.state.value}
        onChange={(e) => field.handleChange(e.target.value)}
        aria-invalid={isInvalid}
        placeholder={props.placeholder}
        className={props.className}
        autoComplete={props.autoComplete ?? "off"}
      />
    </FormBase>
  )
}

export default FormInput
