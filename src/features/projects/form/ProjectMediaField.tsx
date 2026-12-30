"use client"

import type { ProjectMediaType } from "@/features/projects/types"
import {
  addMedia,
  chooseThumbnail,
  removeMedia,
} from "@/features/projects/utils/projectMedia"
import { type Direction, focusMoveButton } from "@/ui/MoveButtons"
import { Button } from "@/ui/shadcn/button"
import {
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLegend,
  FieldSet,
} from "@/ui/shadcn/field"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/ui/shadcn/empty"
import { Input } from "@/ui/shadcn/input"
import { moveItem } from "@/utils/moveItem"
import { CircleAlert, Images, Plus, Star } from "lucide-react"
import { type DragEvent, type ReactNode, useRef, useState } from "react"
import { flushSync } from "react-dom"
import { toast } from "sonner"
import ProjectMediaPreview from "./ProjectMediaPreview"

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
  onMove: (to: number, direction: Direction) => void
  onRemove: () => void
  onChooseThumbnail: () => void
}

interface ProjectMediaFieldProps {
  items: ProjectMediaFormItem[]
  onChange: (items: ProjectMediaFormItem[]) => void
  /** The key of the item being edited */
  selectedKey: string | undefined
  onSelect: (key: string) => void
  errors?: Array<{ message?: string } | undefined>
  /** Marks the items that still need alt text, once a save was refused */
  showMissing: boolean
  /** The item's fields and buttons */
  renderItem: (index: number, actions: MediaItemActions) => ReactNode
}

/** The id of a media item's alt text field, for giving it focus. */
export const altInputId = (key: string) => `media-${key}-alt`

/** Whether a media item still needs its alt text. */
export const isMissingAlt = (item: ProjectMediaFormItem) => !item.alt.trim()

/** Turns a chosen file into a new media item. */
const toFormItem = (file: File): ProjectMediaFormItem => ({
  key: crypto.randomUUID(),
  file,
  cloudinaryId: undefined,
  type: file.type.startsWith("video/") ? "vid" : "img",
  description: "",
  alt: "",
  isThumbnail: false,
})

/** Whether files are being dragged, rather than text or a link. */
const hasFiles = (e: DragEvent) => e.dataTransfer.types.includes("Files")

/**
 * Adds, orders, describes and removes the Media of a Project.
 *
 * - The file input is emptied after each choice, so that the same file can be
 *   chosen again after removing it.
 * - The fields of every item stay on the page, hidden, so that none loses its
 *   errors.
 * - While there is no Media, the after element of the button makes the whole
 *   area clickable.
 */
const ProjectMediaField = ({
  items,
  onChange,
  selectedKey,
  onSelect,
  errors,
  showMissing,
  renderItem,
}: ProjectMediaFieldProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isDropping, setIsDropping] = useState(false)
  const hasErrors = !!errors?.length
  const selected = items.find((item) => item.key === selectedKey) ?? items[0]

  const addFiles = (files: File[]) => {
    const added = files
      .filter((file) => /^(image|video)\//.test(file.type))
      .map(toFormItem)
    if (added.length < files.length) {
      toast.error("Only images and videos can be added")
    }
    if (!added.length) return

    flushSync(() => {
      onChange(addMedia(items, added))
      onSelect(added[0].key)
    })
    document.getElementById(altInputId(added[0].key))?.focus()
  }

  const addButtonProps = {
    id: "add-media",
    type: "button",
    variant: "outline",
    onClick: () => fileInputRef.current?.click(),
    "aria-invalid": hasErrors,
    "aria-describedby": hasErrors ? "media-error" : undefined,
  } as const

  return (
    <FieldSet
      className="min-w-0 gap-4"
      onDragOver={(e) => {
        if (!hasFiles(e)) return
        e.preventDefault()
        setIsDropping(true)
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsDropping(false)
        }
      }}
      onDrop={(e) => {
        if (!hasFiles(e)) return
        e.preventDefault()
        setIsDropping(false)
        addFiles([...e.dataTransfer.files])
      }}
    >
      <FieldContent>
        <FieldLegend variant="label" className="mb-0">
          Photos and videos
        </FieldLegend>
        <FieldDescription>
          Shown in this order on the project page. The thumbnail stands for the
          project everywhere else.
        </FieldDescription>
      </FieldContent>

      <Input
        ref={fileInputRef}
        type="file"
        accept="image/*,video/*"
        multiple
        hidden
        onChange={(e) => {
          const files = [...(e.target.files ?? [])]
          e.target.value = ""
          addFiles(files)
        }}
      />

      {selected ? (
        <div className="project-form-columns">
          <div className="project-form-main">
            <div
              className="project-media-frame project-form-frame"
              data-dropping={isDropping || undefined}
            >
              <ProjectMediaPreview key={selected.key} item={selected} large />
            </div>
            <div className="project-form-strip">
              <ul className="project-media-strip no-scrollbar">
                {items.map((item, index) => (
                  <MediaThumb
                    key={item.key}
                    item={item}
                    index={index}
                    isSelected={item === selected}
                    isMissing={showMissing && isMissingAlt(item)}
                    onSelect={() => onSelect(item.key)}
                  />
                ))}
              </ul>
              <Button
                {...addButtonProps}
                className="my-1 h-16 w-24 shrink-0"
                aria-label="Add photos or videos"
              >
                <Plus /> Add
              </Button>
            </div>
          </div>

          {items.map((item, index) => (
            <div
              key={item.key}
              className="project-form-side"
              hidden={item !== selected}
            >
              {renderItem(index, {
                onMove: (to, direction) => {
                  flushSync(() => onChange(moveItem(items, index, to)))
                  focusMoveButton(item.key, direction)
                },
                onRemove: () => {
                  const next = removeMedia(items, index)
                  flushSync(() => {
                    onChange(next)
                    const neighbour = next[Math.min(index, next.length - 1)]
                    if (neighbour) onSelect(neighbour.key)
                  })
                  document.getElementById("add-media")?.focus()
                },
                onChooseThumbnail: () =>
                  onChange(chooseThumbnail(items, index)),
              })}
            </div>
          ))}
        </div>
      ) : (
        <Empty
          className="project-form-drop"
          data-dropping={isDropping || undefined}
          data-invalid={hasErrors || undefined}
        >
          <EmptyHeader>
            <EmptyMedia>
              <Images className="size-8 text-muted-foreground" />
            </EmptyMedia>
            <EmptyTitle>Add photos and videos</EmptyTitle>
            <EmptyDescription>
              Drop files here, or choose them from your device.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button
              {...addButtonProps}
              className="after:absolute after:inset-0 pointer-coarse:h-11"
            >
              Choose files
            </Button>
          </EmptyContent>
        </Empty>
      )}
      <FieldError id="media-error" errors={errors} />
    </FieldSet>
  )
}

interface MediaThumbProps {
  item: ProjectMediaFormItem
  index: number
  isSelected: boolean
  isMissing: boolean
  onSelect: () => void
}

/** A small picture that opens a media item for editing. */
const MediaThumb = ({
  item,
  index,
  isSelected,
  isMissing,
  onSelect,
}: MediaThumbProps) => (
  <li className="shrink-0">
    <Button
      type="button"
      variant="ghost"
      className="project-media-thumb"
      data-invalid={isMissing || undefined}
      onClick={onSelect}
      aria-current={isSelected}
      aria-label={[
        `Edit ${item.alt.trim() || `item ${index + 1}`}`,
        item.isThumbnail && "thumbnail",
        isMissing && "needs alt text",
      ]
        .filter(Boolean)
        .join(", ")}
    >
      <ProjectMediaPreview item={item} />
      {item.isThumbnail && (
        <span className="project-media-thumb-mark left-1">
          <Star className="size-3.5 fill-current" />
        </span>
      )}
      {isMissing && (
        <span className="project-media-thumb-mark right-1">
          <CircleAlert className="size-3.5" />
        </span>
      )}
    </Button>
  </li>
)

export default ProjectMediaField
