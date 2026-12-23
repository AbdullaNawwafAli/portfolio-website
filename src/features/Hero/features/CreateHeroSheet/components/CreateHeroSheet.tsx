"use client"
import { Button } from "@/ui/shadcn/button"
import { FieldGroup } from "@/ui/shadcn/field"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/ui/shadcn/sheet"
import { toast } from "sonner"
import Image from "next/image"
import { useEffect, useState } from "react"
import { useAppForm } from "@/features/TanstackForm/hooks/hooks"
import { convertToBase64 } from "@/utils/fileUtils"
import { uploadFileToCloudinaryApi } from "@/services/cloudinary"
import { createBioDataDto } from "@/features/Hero/types/bioData"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import createBioQueryOptions from "@/features/Hero/hooks/createBioQueryOptions"
import { createHeroSchema } from "../schemas/createHeroSchema"
import {
  DEFAULT_GREETING,
  DEFAULT_ROLE_INTRO,
} from "@/features/Hero/constants/greeting"
import { createBioApi } from "@/features/Hero/services/bio"

export function CreateHeroSheet() {
  const [preview, setPreview] = useState<string | null>(null)
  const [open, setOpen] = useState(false)

  const queryClient = useQueryClient()

  const { mutate, isPending } = useMutation({
    mutationFn: (formValues: formValues) => heroCreate(formValues),
    onSuccess: () => {
      toast("Hero Set up Successfully")
      if (preview) URL.revokeObjectURL(preview)
      setPreview(null)
      setOpen(false)
      // Refetching replaces this sheet with the hero, so let it slide out first
      setTimeout(() => {
        queryClient.invalidateQueries({
          queryKey: createBioQueryOptions().queryKey,
        })
      }, 300)
    },
    onError: () => {
      toast.error("Failed to set up hero. Please try again.")
    },
  })

  const form = useAppForm({
    defaultValues: {
      heroPhoto: undefined as File | undefined,
      greeting: DEFAULT_GREETING,
      name: "",
      roleIntro: DEFAULT_ROLE_INTRO,
      nameSubtext: "",
      heroDescription: "",
      email: "",
      instagramUrl: "",
      linkedInUrl: "",
      githubUrl: "",
      resumePdf: undefined as File | undefined,
    },
    validators: {
      onChange: createHeroSchema,
    },
    onSubmit: async ({ value }) => {
      await mutate(value as formValues)
    },
  })

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview)
    }
  }, [preview])

  return (
    <div className="flex flex-wrap gap-2">
      <Sheet open={open} onOpenChange={setOpen}>
        <form
          id="bio-form"
          onSubmit={(e) => {
            e.preventDefault()
            form.handleSubmit()
          }}
        >
          <SheetTrigger asChild>
            <Button className="capitalize font-sans">Set Up Hero</Button>
          </SheetTrigger>
          <SheetContent side={"right"}>
            <SheetHeader>
              <SheetTitle>Create Hero</SheetTitle>
              <SheetDescription>
                Set up your initial hero here. Click save when you&apos;re done.
                You can add the work, skills and education later after this
                initial set up.
              </SheetDescription>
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
                <form.AppField name="greeting">
                  {(field) => <field.Input label="Greeting" />}
                </form.AppField>
                <form.AppField name="name">
                  {(field) => <field.Input label="Name" />}
                </form.AppField>

                <form.AppField name="roleIntro">
                  {(field) => <field.Input label="Text Before Role" />}
                </form.AppField>

                <form.AppField name="nameSubtext">
                  {(field) => <field.Input label="Role" />}
                </form.AppField>

                <form.AppField name="heroDescription">
                  {(field) => (
                    <field.InputGroupTextArea label="Hero Description" />
                  )}
                </form.AppField>
                <form.AppField name="email">
                  {(field) => <field.Input label="Email" />}
                </form.AppField>

                <form.AppField name="githubUrl">
                  {(field) => <field.Input label="GitHub URL" />}
                </form.AppField>

                <form.AppField name="linkedInUrl">
                  {(field) => <field.Input label="LinkedIn URL" />}
                </form.AppField>

                <form.AppField name="instagramUrl">
                  {(field) => <field.Input label="Instagram URL" />}
                </form.AppField>

                <form.AppField name="resumePdf">
                  {(field) => (
                    <field.FileInput
                      label="Resume PDF"
                      accept="application/pdf"
                    />
                  )}
                </form.AppField>
              </FieldGroup>
            </div>
            <SheetFooter>
              <div className="flex justify-between gap-2">
                <div className="w-full">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      form.reset()
                      if (preview) URL.revokeObjectURL(preview)
                      setPreview(null)
                    }}
                    className="w-full"
                  >
                    Reset
                  </Button>
                </div>
                <div className="w-full">
                  <Button
                    variant="outline"
                    type="submit"
                    form="bio-form"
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

interface formValues {
  heroPhoto: File
  greeting: string
  name: string
  roleIntro: string
  nameSubtext: string
  heroDescription: string
  email: string
  instagramUrl: string
  linkedInUrl: string
  githubUrl: string
  resumePdf: File
}

const heroCreate = async (value: formValues) => {
  if (value.heroPhoto && value.resumePdf) {
    const heroPicBase64 = await convertToBase64(value.heroPhoto)
    const resumePdfBase64 = await convertToBase64(value.resumePdf)

    const [{ publicId: heroPicPublicId }, { publicId: resumePdfPublicId }] =
      await Promise.all([
        uploadFileToCloudinaryApi(heroPicBase64),
        uploadFileToCloudinaryApi(resumePdfBase64),
      ])

    const createBioData: createBioDataDto = {
      greeting: value.greeting,
      name: value.name,
      roleIntro: value.roleIntro,
      nameSubtext: value.nameSubtext,
      heroDescription: value.heroDescription,
      email: value.email,
      bioPictureCloudinaryId: heroPicPublicId,
      resumePdfCloudinaryId: resumePdfPublicId,
      instagramUrl: value.instagramUrl,
      linkedInUrl: value.linkedInUrl,
      githubUrl: value.githubUrl,
    }

    const result = await createBioApi(createBioData)
    return result
  }
}
