"use client"

import type { ProjectMediaType } from "@/features/Projects/types/projectData"
import {
  addMedia,
  chooseThumbnail,
  removeMedia,
} from "@/features/Projects/utils/projectMedia"
import { focusMoveButton } from "@/ui/MoveButtons"
import { Button } from "@/ui/shadcn/button"
import {
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLegend,
  FieldSet,
} from "@/ui/shadcn/field"
import { Input } from "@/ui/shadcn/input"
import { moveItem } from "@/utils/moveItem"
import { Plus } from "lucide-react"
import { type ReactNode, useRef } from "react"
import { flushSync } from "react-dom"
import { toast } from "sonner"

export interface ProjectMediaFormItem {
  key: string
  /** Set for new media that still has to be uploaded */
  file: File | undefined
  /** Set for media that is already on Cloudinary */
  cloudinaryId: string | undefined
  type: ProjectMediaType
  description: string
  alt: string
  isThumbnail: boolean
}

export interface MediaItemActions {
  onMove: (to: number, direction: "up" | "down") => void
  onRemove: () => void
  onChooseThumbnail: () => void
}

interface ProjectMediaFieldProps {
  items: ProjectMediaFormItem[]
  onChange: (items: ProjectMediaFormItem[]) => void
  errors?: Array<{ message?: string } | undefined>
  renderItem: (index: number, actions: MediaItemActions) => ReactNode
}

export const altInputId = (key: string) => `media-${key}-alt`

const toFormItem = (file: File): ProjectMediaFormItem => ({
  key: crypto.randomUUID(),
  file,
  cloudinaryId: undefined,
  type: file.type.startsWith("video/") ? "vid" : "img",
  description: "",
  alt: "",
  isThumbnail: false,
})

const ProjectMediaField = ({
  items,
  onChange,
  errors,
  renderItem,
}: ProjectMediaFieldProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const hasErrors = !!errors?.length

  const addFiles = (files: File[]) => {
    const added = files
      .filter((file) => /^(image|video)\//.test(file.type))
      .map(toFormItem)
    if (added.length < files.length) {
      toast.error("Only images and videos can be added")
    }
    if (!added.length) return

    flushSync(() => onChange(addMedia(items, added)))
    document.getElementById(altInputId(added[0].key))?.focus()
  }

  return (
    <FieldSet className="gap-4">
      <FieldContent>
        <FieldLegend variant="label" className="mb-0">
          Photos and videos
        </FieldLegend>
        <FieldDescription>
          Shown in this order on the project page. The thumbnail stands for the
          project everywhere else.
        </FieldDescription>
      </FieldContent>

      {items.length > 0 && (
        <ul>
          {items.map((item, index) => (
            <li key={item.key} className="media-item">
              {renderItem(index, {
                onMove: (to, direction) => {
                  flushSync(() => onChange(moveItem(items, index, to)))
                  focusMoveButton(item.key, direction)
                },
                onRemove: () => {
                  flushSync(() => onChange(removeMedia(items, index)))
                  document.getElementById("add-media")?.focus()
                },
                onChooseThumbnail: () =>
                  onChange(chooseThumbnail(items, index)),
              })}
            </li>
          ))}
        </ul>
      )}

      <Input
        ref={fileInputRef}
        type="file"
        accept="image/*,video/*"
        multiple
        hidden
        onChange={(e) => {
          const files = [...(e.target.files ?? [])]
          // So that the same file can be chosen again after removing it
          e.target.value = ""
          addFiles(files)
        }}
      />
      <Button
        id="add-media"
        type="button"
        variant="outline"
        className="self-start pointer-coarse:h-11"
        onClick={() => fileInputRef.current?.click()}
        aria-invalid={hasErrors}
        aria-describedby={hasErrors ? "media-error" : undefined}
      >
        <Plus /> Add photos or videos
      </Button>
      <FieldError id="media-error" errors={errors} />
    </FieldSet>
  )
}

export default ProjectMediaField
