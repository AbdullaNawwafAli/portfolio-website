import FormBase, { type FormControlProps, useControl } from "@/ui/form/FormBase"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/ui/shadcn/input-group"
import { X } from "lucide-react"
import { useRef } from "react"

interface FormFileInputProps extends FormControlProps {
  accept?: string
}

/** A file field, with a button that empties it. */
const FormFileInput = ({ accept, ...props }: FormFileInputProps) => {
  const { field, isInvalid } = useControl<File | undefined>()
  const inputRef = useRef<HTMLInputElement>(null)

  return (
    <FormBase label={props.label}>
      <InputGroup>
        <InputGroupInput
          id={field.name}
          type={"file"}
          accept={accept}
          ref={inputRef}
          name={field.name}
          onBlur={field.handleBlur}
          onChange={(e) => {
            field.handleChange(e.target.files?.[0])
          }}
          aria-invalid={isInvalid}
          autoComplete="off"
        />
        {field.state.value && (
          <InputGroupAddon
            align="inline-end"
            onClick={() => {
              field.handleChange(undefined)
              if (inputRef.current) inputRef.current.value = ""
            }}
          >
            <InputGroupButton variant={"outline"} aria-label="Clear file">
              <X />
            </InputGroupButton>
          </InputGroupAddon>
        )}
      </InputGroup>
    </FormBase>
  )
}

export default FormFileInput
