import { heroFileSchemas } from "@/features/hero/data/schemas"
import { useAppForm } from "@/ui/form/useAppForm"
import { useStore } from "@tanstack/react-form"
import { useMutation } from "@tanstack/react-query"
import { type ReactElement, type ReactNode, useState } from "react"
import EditorPopover from "./EditorPopover"

interface ChangeFilePopoverProps {
  part: keyof typeof heroFileSchemas
  /** Names the popover, such as "Change photo" */
  title: string
  /** Names the file field */
  label: string
  accept: string
  onSave: (file: File) => Promise<unknown>
  /** Shows the chosen file before it is saved */
  renderPreview?: (file: File) => ReactNode
  /** Shows which file is in use, if there is one */
  currentFile?: ReactNode
  /** The hero element that opens the popover */
  children: ReactElement
}

/** Replaces the hero's photo or resume. */
const ChangeFilePopover = ({
  part,
  title,
  label,
  accept,
  onSave,
  renderPreview,
  currentFile,
  children,
}: ChangeFilePopoverProps) => {
  const [open, setOpen] = useState(false)

  const { mutate, isPending } = useMutation({
    mutationFn: onSave,
    onSuccess: () => setOpen(false),
  })

  const form = useAppForm({
    defaultValues: {
      heroPhoto: undefined as File | undefined,
      resumePdf: undefined as File | undefined,
    },
    onSubmit: ({ value, formApi }) => {
      const file = value[part]
      if (file) mutate(file, { onSuccess: () => formApi.reset() })
    },
  })
  const file = useStore(form.store, (state) => state.values[part])

  return (
    <EditorPopover
      open={open}
      onOpenChange={setOpen}
      label={title}
      trigger={children}
      footer={currentFile}
      isDirty={!!file}
      isPending={isPending}
      onReset={() => form.reset()}
      onSubmit={() => form.handleSubmit()}
    >
      {file && renderPreview?.(file)}
      <form.AppField
        name={part}
        validators={{ onChange: heroFileSchemas[part] }}
      >
        {(field) => <field.FileInput label={label} accept={accept} />}
      </form.AppField>
    </EditorPopover>
  )
}

export default ChangeFilePopover
