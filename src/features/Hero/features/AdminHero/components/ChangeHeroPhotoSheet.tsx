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
import { useEffect, useState } from "react"
import Image from "next/image"
import { useMutation } from "@tanstack/react-query"
import { changeHeroPhotoSchema } from "../schemas/changeHeroPhotoSchema"
import { useAppForm } from "@/features/TanstackForm/hooks/hooks"
import { toast } from "sonner"
import { convertToBase64 } from "@/utils/fileUtils"
import { overwriteFileToCloudinaryApi } from "@/services/cloudinary"
import { overwriteFileToCloudinaryDto } from "@/types/cloudinaryData"

interface ChangeHeroPhotoSheetProps {
  bioPictureCloudinaryId: string
  onUploadSuccess: () => void
}

const ChangeHeroPhotoSheet = ({
  bioPictureCloudinaryId,
  onUploadSuccess,
}: ChangeHeroPhotoSheetProps) => {
  const [preview, setPreview] = useState<string | null>(null)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview)
    }
  }, [preview])

  const { mutate, isPending } = useMutation({
    mutationFn: ({
      bioPictureCloudinaryId,
      base64File,
    }: overwriteFileToCloudinaryDto) =>
      overwriteFileToCloudinaryApi({
        bioPictureCloudinaryId,
        base64File,
      }),
    onSuccess: () => {
      toast("Hero Photo Changed Successfully")

      if (preview) URL.revokeObjectURL(preview)
      setPreview(null)
      onUploadSuccess()
      setOpen(false)
    },
    onError: () => {
      toast.error("Failed to change photo. Please try again.")
    },
  })

  const form = useAppForm({
    defaultValues: {
      heroPhoto: undefined as File | undefined,
    },
    validators: {
      onChange: changeHeroPhotoSchema,
    },
    onSubmit: async ({ value }) => {
      if (value.heroPhoto) {
        const heroPicBase64 = await convertToBase64(value.heroPhoto)
        await mutate({ bioPictureCloudinaryId, base64File: heroPicBase64 })
      }
    },
  })
  return (
    <div className="flex flex-wrap gap-2">
      <Sheet
        open={open}
        onOpenChange={(val) => {
          if (!val && preview) {
            URL.revokeObjectURL(preview)
            setPreview(null)
          }
          setOpen(val)
        }}
      >
        <form
          id="hero-photo-form"
          onSubmit={(e) => {
            e.preventDefault()
            form.handleSubmit()
          }}
        >
          <SheetTrigger asChild>
            <Button
              variant="secondary"
              size="icon"
              aria-label="Change photo"
              title="Change photo"
            >
              <SquarePen />
            </Button>
          </SheetTrigger>
          <SheetContent side={"right"}>
            <SheetHeader>
              <SheetTitle>Change Hero Photo</SheetTitle>
            </SheetHeader>
            <div className="no-scrollbar overflow-y-auto p-4">
              <FieldGroup>
                {preview && (
                  <Image
                    src={preview}
                    alt="Hero photo preview"
                    width={400}
                    height={400}
                  />
                )}

                <form.AppField
                  name="heroPhoto"
                  validators={{
                    onChange: ({ value }) => {
                      if (value) {
                        if (preview) URL.revokeObjectURL(preview)
                        const objectUrl = URL.createObjectURL(value)
                        setPreview(objectUrl)
                      } else {
                        if (preview) URL.revokeObjectURL(preview)
                        setPreview(null)
                      }
                    },
                  }}
                >
                  {(field) => (
                    <field.FileInput label="Hero Photo" accept="image/*" />
                  )}
                </form.AppField>
              </FieldGroup>
            </div>
            <SheetFooter>
              <div className="flex justify-between gap-2">
                <div className="w-full">
                  <Button
                    variant="outline"
                    type="submit"
                    form="hero-photo-form"
                    className="w-full"
                    disabled={isPending}
                  >
                    {isPending ? "Submitting..." : "Submit"}
                  </Button>
                </div>
              </div>

              <SheetClose asChild>
                <Button
                  variant="outline"
                  onClick={() => {
                    if (preview) URL.revokeObjectURL(preview)
                    setPreview(null)
                  }}
                >
                  Cancel
                </Button>
              </SheetClose>
            </SheetFooter>
          </SheetContent>
        </form>
      </Sheet>
    </div>
  )
}

export default ChangeHeroPhotoSheet
