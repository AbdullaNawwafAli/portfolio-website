import ChevronOrnamentIcon from "@/ui/icons/ChevronOrnamentIcon"
import { Button } from "@/ui/shadcn/button"
import {
  SheetClose,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/ui/shadcn/sheet"
import { Plus } from "lucide-react"

interface ListHeaderProps {
  title: string
  noun: string
  /** Left out for visitors, and while the empty list has its own Add button */
  canAdd: boolean
  onAdd: () => void
}

/** The top of the sheet while it lists the entries. */
export const ListHeader = ({ title, noun, canAdd, onAdd }: ListHeaderProps) => (
  <SheetHeader className="flex-row items-center gap-2">
    <SheetClose asChild>
      <Button
        variant="ghost"
        size="icon"
        className="-ml-2 text-brand pointer-coarse:-ml-3 pointer-coarse:size-11"
        aria-label="Close"
      >
        <ChevronOrnamentIcon className="size-7" />
      </Button>
    </SheetClose>
    <SheetTitle className="entry-sheet-title">{title}</SheetTitle>
    {canAdd && (
      <Button
        size="sm"
        className="ml-auto pointer-coarse:h-11"
        data-entry-add
        onClick={onAdd}
        aria-label={`New ${noun}`}
      >
        New <Plus />
      </Button>
    )}
  </SheetHeader>
)

interface FormHeaderProps {
  /** The name of the list to go back to */
  listTitle: string
  /** Such as "New work entry" */
  heading: string
  formId: string
  isSaving: boolean
  onBack: () => void
}

/** The top of the sheet while an entry is added or edited. */
export const FormHeader = ({
  listTitle,
  heading,
  formId,
  isSaving,
  onBack,
}: FormHeaderProps) => (
  <SheetHeader className="flex-row items-center gap-2">
    <Button
      variant="ghost"
      size="icon"
      className="-ml-2 text-brand pointer-coarse:-ml-3 pointer-coarse:size-11"
      onClick={onBack}
      disabled={isSaving}
      aria-label={`Back to ${listTitle.toLowerCase()}`}
    >
      <ChevronOrnamentIcon className="size-7 -scale-x-100" />
    </Button>
    <SheetTitle className="entry-sheet-title">{heading}</SheetTitle>
    <SheetDescription className="sr-only">
      Fill in the details, then save.
    </SheetDescription>
    <Button
      type="submit"
      form={formId}
      size="sm"
      className="pointer-coarse:h-11"
      disabled={isSaving}
    >
      {isSaving ? "Saving..." : "Save"}
    </Button>
  </SheetHeader>
)
