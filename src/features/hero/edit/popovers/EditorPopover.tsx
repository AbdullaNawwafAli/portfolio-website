import { Button } from "@/ui/shadcn/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/shadcn/popover"
import type { ReactElement, ReactNode } from "react"

interface EditorPopoverProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Names the popover, such as "Change photo" */
  label: string
  /** The hero element that opens the popover */
  trigger: ReactElement
  /** The fields */
  children: ReactNode
  /** Goes beside the buttons */
  footer?: ReactNode
  isDirty: boolean
  isPending: boolean
  onReset: () => void
  onSubmit: () => void
}

/**
 * A popover for editing a part of the hero. Clicking away never drops a change;
 * only Escape and Cancel do.
 */
const EditorPopover = ({
  open,
  onOpenChange,
  label,
  trigger,
  children,
  footer,
  isDirty,
  isPending,
  onReset,
  onSubmit,
}: EditorPopoverProps) => {
  const cancel = () => {
    if (isPending) return
    onReset()
    onOpenChange(false)
  }

  return (
    <Popover
      open={open}
      onOpenChange={(nextOpen) => {
        if (nextOpen) {
          onReset()
          onOpenChange(true)
        } else if (!isDirty) {
          cancel()
        }
      }}
    >
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent
        className="w-80 max-w-[calc(100vw-2.5rem)]"
        data-hero-editor
        aria-label={label}
        onEscapeKeyDown={(e) => {
          e.preventDefault()
          cancel()
        }}
      >
        <form
          noValidate
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault()
            onSubmit()
          }}
        >
          {children}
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
            {footer}
          </div>
        </form>
      </PopoverContent>
    </Popover>
  )
}

export default EditorPopover
