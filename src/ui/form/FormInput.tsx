import { Input } from "@/ui/shadcn/input"
import { useFieldContext } from "./useAppForm"
import FormBase, { FormControlProps } from "./FormBase"

/** A single-line text field. */
const FormInput = (props: FormControlProps) => {
  const field = useFieldContext<string>()
  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid

  return (
    <FormBase {...props}>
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
