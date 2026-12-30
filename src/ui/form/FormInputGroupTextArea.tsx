import FormBase, { type FormControlProps, useControl } from "./FormBase"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupText,
  InputGroupTextarea,
} from "@/ui/shadcn/input-group"
import { cn } from "@/utils/shadcn"

interface FormInputGroupTextAreaProps extends FormControlProps {
  maxLength?: number
}

/** A multi-line text field, which can count its characters. */
const FormInputGroupTextArea = ({
  maxLength,
  ...props
}: FormInputGroupTextAreaProps) => {
  const { field, isInvalid } = useControl<string>()
  return (
    <FormBase label={props.label}>
      <InputGroup>
        <InputGroupTextarea
          id={field.name}
          name={field.name}
          value={field.state.value}
          onChange={(e) => field.handleChange(e.target.value)}
          placeholder={props.placeholder}
          rows={6}
          className={cn("min-h-24 resize-none", props.className)}
          aria-invalid={isInvalid}
        />
        {maxLength && (
          <InputGroupAddon align="block-end">
            <InputGroupText className="tabular-nums">
              {field.state.value.length}/{maxLength} characters
            </InputGroupText>
          </InputGroupAddon>
        )}
      </InputGroup>
    </FormBase>
  )
}

export default FormInputGroupTextArea
