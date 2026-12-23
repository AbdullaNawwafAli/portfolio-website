import { Button } from "@/ui/shadcn/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/shadcn/popover"
import { useState, type ReactElement } from "react"
import { useMutation } from "@tanstack/react-query"
import { changeResumePdfSchema } from "../schemas/changeResumePdfSchema"
import { useAppForm } from "@/features/TanstackForm/hooks/hooks"
import { toast } from "sonner"
import { convertToBase64 } from "@/utils/fileUtils"
import { overwriteFileToCloudinaryApi } from "@/services/cloudinary"
import Link from "next/link"

interface ChangeResumePopoverProps {
  resumePdfCloudinaryId: string
  /** The hero element that opens the popover */
  children: ReactElement
}

const ChangeResumePopover = ({
  resumePdfCloudinaryId,
  children,
}: ChangeResumePopoverProps) => {
  const [open, setOpen] = useState(false)
  const [pdfVersion, setPdfVersion] = useState(() => Date.now())

  const { mutate, isPending } = useMutation({
    mutationFn: async (resumePdf: File) =>
      overwriteFileToCloudinaryApi({
        resumePdfCloudinaryId,
        base64File: await convertToBase64(resumePdf),
      }),
    onSuccess: () => {
      toast("Resume PDF changed Successfully")
      setPdfVersion(Date.now())
      setOpen(false)
    },
    onError: () => {
      toast.error("Failed to change resume. Please try again.")
    },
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
          // Clicking away never drops a chosen file; Escape and Cancel do
          cancel()
        }
      }}
    >
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent
        className="w-80 max-w-[calc(100vw-2.5rem)]"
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
            <Button asChild size="sm" variant="link" className="ml-auto px-0">
              <Link
                href={`https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload/${resumePdfCloudinaryId}.pdf?v=${pdfVersion}`}
                target="_blank"
              >
                View current PDF
              </Link>
            </Button>
          </div>
        </form>
      </PopoverContent>
    </Popover>
  )
}

export default ChangeResumePopover
