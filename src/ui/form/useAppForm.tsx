import { createFormHook, createFormHookContexts } from "@tanstack/react-form"
import FormCheckbox from "./fields/FormCheckbox"
import FormInput, { FormInputGroupTextArea } from "./fields/FormInput"
import FormFileInput from "./fields/FormFileInput"
import FormDatePicker from "./fields/FormDatePicker"
import FormSearchableSelect from "./fields/FormSearchableSelect"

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
