import { Button } from "@/ui/shadcn/button"
import { FieldGroup } from "@/ui/shadcn/field"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/ui/shadcn/sheet"
import { SquarePen } from "lucide-react"
import { useState } from "react"
import { useMutation } from "@tanstack/react-query"
import { changeResumePdfSchema } from "../schemas/changeResumePdfSchema"
import { useAppForm } from "@/features/TanstackForm/hooks/hooks"
import { toast } from "sonner"
import { convertToBase64 } from "@/utils/fileUtils"
import { overwriteFileToCloudinaryApi } from "@/services/cloudinary"
import { overwriteFileToCloudinaryDto } from "@/types/cloudinaryData"
import Link from "next/link"

interface ChangeResumePDFSheetProps {
  resumePdfCloudinaryId: string
}

const ChangeResumePDFSheet = ({
  resumePdfCloudinaryId,
}: ChangeResumePDFSheetProps) => {
  const [open, setOpen] = useState(false)
  const [pdfVersion, setPdfVersion] = useState(() => Date.now())

  const { mutate, isPending } = useMutation({
    mutationFn: ({
      resumePdfCloudinaryId,
      base64File,
    }: overwriteFileToCloudinaryDto) =>
      overwriteFileToCloudinaryApi({
        resumePdfCloudinaryId,
        base64File,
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
    onSubmit: async ({ value }) => {
      if (value.resumePdf) {
        const ResumePDFBase64 = await convertToBase64(value.resumePdf)
        await mutate({ resumePdfCloudinaryId, base64File: ResumePDFBase64 })
      }
    },
  })
  return (
    <div className="flex flex-wrap gap-2">
      <Sheet open={open} onOpenChange={setOpen}>
        <form
          id="change-resume-form"
          onSubmit={(e) => {
            e.preventDefault()
            form.handleSubmit()
          }}
        >
          <SheetTrigger asChild>
            <Button variant="ghost" className="hero-link">
              Resume <SquarePen />
            </Button>
          </SheetTrigger>
          <SheetContent side={"right"}>
            <SheetHeader>
              <SheetTitle>Change Resume PDF</SheetTitle>
            </SheetHeader>
            <div className="no-scrollbar overflow-y-auto p-4 flex flex-col gap-2 ">
              <FieldGroup>
                <form.AppField name="resumePdf">
                  {(field) => (
                    <field.FileInput
                      label="Resume PDF"
                      accept="application/pdf"
                    />
                  )}
                </form.AppField>
              </FieldGroup>
              <Button asChild className="w-full" variant={"outline"}>
                <Link
                  href={`https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload/${resumePdfCloudinaryId}.pdf?v=${pdfVersion}`}
                  target="_blank"
                >
                  View Current PDF
                </Link>
              </Button>
            </div>
            <SheetFooter>
              <div className="flex justify-between gap-2">
                <div className="w-full">
                  <Button
                    variant="outline"
                    form="change-resume-form"
                    type="submit"
                    className="w-full"
                    disabled={isPending}
                  >
                    {isPending ? "Submitting..." : "Submit"}
                  </Button>
                </div>
              </div>

              <SheetClose asChild>
                <Button variant="outline">Cancel</Button>
              </SheetClose>
            </SheetFooter>
          </SheetContent>
        </form>
      </Sheet>
    </div>
  )
}

export default ChangeResumePDFSheet
