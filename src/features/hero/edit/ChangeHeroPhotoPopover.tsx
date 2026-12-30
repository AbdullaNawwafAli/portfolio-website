import { Button } from "@/ui/shadcn/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/shadcn/popover"
import { useState, type ReactElement } from "react"
import { useMutation } from "@tanstack/react-query"
import { changeHeroPhotoSchema } from "@/features/hero/schemas"
import LocalPhoto from "./LocalPhoto"
import { useAppForm } from "@/ui/form/useAppForm"

interface ChangeHeroPhotoPopoverProps {
  onSave: (photo: File) => Promise<unknown>
  /** The hero element that opens the popover */
  children: ReactElement
}

/**
 * Replaces the hero photo, with a preview first. Clicking away never drops a
 * chosen file; only Escape and Cancel do.
 */
const ChangeHeroPhotoPopover = ({
  onSave,
  children,
}: ChangeHeroPhotoPopoverProps) => {
  const [open, setOpen] = useState(false)

  const { mutate, isPending } = useMutation({
    mutationFn: onSave,
    onSuccess: () => setOpen(false),
  })

  const form = useAppForm({
    defaultValues: {
      heroPhoto: undefined as File | undefined,
    },
    validators: {
      onChange: changeHeroPhotoSchema,
    },
    onSubmit: ({ value, formApi }) => {
      if (!value.heroPhoto) return
      mutate(value.heroPhoto, { onSuccess: () => formApi.reset() })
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
        } else if (!form.state.values.heroPhoto) {
          cancel()
        }
      }}
    >
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent
        className="w-80 max-w-[calc(100vw-2.5rem)]"
        data-hero-editor
        aria-label="Change photo"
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
          <form.AppField name="heroPhoto">
            {(field) => (
              <>
                {field.state.value && (
                  <div className="mx-auto size-48 overflow-hidden rounded-full bg-muted">
                    <LocalPhoto
                      file={field.state.value}
                      alt="New photo preview"
                    />
                  </div>
                )}
                <field.FileInput label="Hero Photo" accept="image/*" />
              </>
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
          </div>
        </form>
      </PopoverContent>
    </Popover>
  )
}

export default ChangeHeroPhotoPopover
