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
import { SquarePen } from "lucide-react"
import { toast } from "sonner"
import { updateBioApi } from "@/features/Hero/services/bio"
import { BioData, updateBioDataDto } from "@/features/Hero/types/bioData"
import { editHeroFormSchema } from "../schemas/editHeroSchema"
import { useState } from "react"
import createBioQueryOptions from "@/features/Hero/hooks/createBioQueryOptions"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useAppForm } from "@/features/TanstackForm/hooks/hooks"

interface EditHeroSheetProps {
  data: BioData
}

export function EditHeroSheet({ data }: EditHeroSheetProps) {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()

  const { mutate, isPending } = useMutation({
    mutationFn: ({ id, updatedData }: updateBioDataDto) =>
      updateBioApi({ id, updatedData }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: createBioQueryOptions().queryKey,
      })
      toast("Bio updated successfully")
      setOpen(false)
    },
    onError: () => {
      toast.error("Failed to update bio. Please try again.")
    },
  })

  const form = useAppForm({
    defaultValues: {
      name: data.name,
      nameSubtext: data.nameSubtext,
      heroDescription: data.heroDescription,
      email: data.email,
      instagramUrl: data.instagramUrl,
      linkedInUrl: data.linkedInUrl,
      githubUrl: data.githubUrl,
    },
    validators: {
      onChange: editHeroFormSchema,
    },
    onSubmit: async ({ value }) => {
      await mutate({ id: data.id, updatedData: value })
    },
  })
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
            <Button variant="outline">
              Edit Bio <SquarePen />
            </Button>
          </SheetTrigger>
          <SheetContent side={"right"}>
            <SheetHeader>
              <SheetTitle>Edit Bio</SheetTitle>
              <SheetDescription>
                Make changes to your Bio here. Click save when you&apos;re done.
                You cannot change the profile picture or edit the work, skills
                and education data here.
              </SheetDescription>
            </SheetHeader>
            <div className="no-scrollbar overflow-y-auto p-4">
              <FieldGroup>
                <form.AppField name="name">
                  {(field) => <field.Input label="Name" />}
                </form.AppField>

                <form.AppField name="nameSubtext">
                  {(field) => <field.Input label="Sub Text" />}
                </form.AppField>

                <form.AppField name="heroDescription">
                  {(field) => (
                    <field.InputGroupTextArea
                      label="Hero Description"
                      maxLength={200}
                    />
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
              </FieldGroup>
            </div>
            <SheetFooter>
              <div className="flex justify-between gap-2">
                <div className="w-full">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => form.reset()}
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
