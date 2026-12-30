import { Button } from "@/ui/shadcn/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/shadcn/popover"
import { useState, type ReactElement, type ReactNode } from "react"
import { useMutation } from "@tanstack/react-query"
import { changeResumePdfSchema } from "@/features/hero/schemas"
import { useAppForm } from "@/ui/form/useAppForm"

interface ChangeResumePopoverProps {
  /** Shows which resume is in use, if there is one */
  currentResume: ReactNode
  onSave: (resume: File) => Promise<unknown>
  /** The hero element that opens the popover */
  children: ReactElement
}

/**
 * Replaces the resume. Clicking away never drops a chosen file; only Escape and
 * Cancel do.
 */
const ChangeResumePopover = ({
  currentResume,
  onSave,
  children,
}: ChangeResumePopoverProps) => {
  const [open, setOpen] = useState(false)

  const { mutate, isPending } = useMutation({
    mutationFn: onSave,
    onSuccess: () => setOpen(false),
  })

  const form = useAppForm({
    defaultValues: {
      resumePdf: undefined as File | undefined,
    },
    validators: {
      onChange: changeResumePdfSchema,
    },
    onSubmit: ({ value, formApi }) => {
      if (!value.resumePdf) return
      mutate(value.resumePdf, { onSuccess: () => formApi.reset() })
    },
  })

  const cancel = () => {
    if (isPending) return
    form.reset()
    setOpen(false)
  }

  return (
    <Popover
      open={open}
      onOpenChange={(nextOpen) => {
        if (nextOpen) {
          setOpen(true)
        } else if (!form.state.values.resumePdf) {
          cancel()
        }
      }}
    >
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent
        className="w-80 max-w-[calc(100vw-2.5rem)]"
        data-hero-editor
        aria-label="Change resume"
        onEscapeKeyDown={(e) => {
          e.preventDefault()
          cancel()
        }}
      >
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault()
            form.handleSubmit()
          }}
        >
          <form.AppField name="resumePdf">
            {(field) => (
              <field.FileInput label="Resume PDF" accept="application/pdf" />
            )}
          </form.AppField>
          <div className="flex flex-wrap items-center gap-2">
            <Button type="submit" size="sm" disabled={isPending}>
              {isPending ? "Saving..." : "Save"}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={cancel}
              disabled={isPending}
            >
              Cancel
            </Button>
            {currentResume}
          </div>
        </form>
      </PopoverContent>
    </Popover>
  )
}

export default ChangeResumePopover
