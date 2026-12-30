"use client"
import { focusFirstInvalid } from "@/features/Hero/features/EntrySheet/utils/focusFirstInvalid"
import { useAppForm } from "@/features/TanstackForm/hooks/hooks"
import { Button } from "@/ui/shadcn/button"
import { FieldError, FieldGroup } from "@/ui/shadcn/field"
import { useState } from "react"
import { loginSchema } from "../schemas/loginSchema"
import { login } from "../server/actions/auth"

const FORM_ID = "login-form"

const LoginForm = () => {
  const [refusal, setRefusal] = useState<string>()

  const form = useAppForm({
    defaultValues: { name: "", password: "" },
    validators: { onSubmit: loginSchema },
    // Otherwise an error that no longer applies would block logging in
    canSubmitWhenInvalid: true,
    onSubmitInvalid: () => focusFirstInvalid(FORM_ID),
    onSubmit: async ({ value }) => {
      setRefusal(undefined)
      setRefusal(await login(value))
    },
  })

  return (
    <form
      id={FORM_ID}
      noValidate
      className="w-full max-w-sm"
      onSubmit={(e) => {
        e.preventDefault()
        form.handleSubmit()
      }}
    >
      <FieldGroup>
        <form.AppField name="name">
          {(field) => <field.Input label="Name" autoComplete="username" />}
        </form.AppField>
        <form.AppField name="password">
          {(field) => (
            <field.Input
              label="Password"
              type="password"
              autoComplete="current-password"
            />
          )}
        </form.AppField>
        {refusal && <FieldError>{refusal}</FieldError>}
        <form.Subscribe selector={(state) => state.isSubmitting}>
          {(isSubmitting) => (
            <Button
              type="submit"
              className="self-start"
              disabled={isSubmitting}
            >
              LOGIN
            </Button>
          )}
        </form.Subscribe>
      </FieldGroup>
    </form>
  )
}

export default LoginForm
