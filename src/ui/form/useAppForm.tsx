import { createFormHook, createFormHookContexts } from "@tanstack/react-form"
import FormCheckbox from "./FormCheckbox"
import FormInput from "./FormInput"
import FormInputGroupTextArea from "./FormInputGroupTextArea"
import FormFileInput from "./FormFileInput"
import FormDatePicker from "./FormDatePicker"
import FormSearchableSelect from "./FormSearchableSelect"

const { fieldContext, formContext, useFieldContext, useFormContext } =
  createFormHookContexts()

const { useAppForm, withFieldGroup } = createFormHook({
  fieldComponents: {
    Input: FormInput,
    InputGroupTextArea: FormInputGroupTextArea,
    FileInput: FormFileInput,
    DatePicker: FormDatePicker,
    Checkbox: FormCheckbox,
    SearchableSelect: FormSearchableSelect,
  },
  formComponents: {},
  fieldContext,
  formContext,
})

export { useAppForm, useFieldContext, useFormContext, withFieldGroup }
