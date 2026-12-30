import { Button } from "@/ui/shadcn/button"
import { useMutation } from "@tanstack/react-query"
import { Plus, X } from "lucide-react"
import { useEffect, useRef, useState, type FocusEvent } from "react"
import EditableText from "./EditableText"

interface TextProps {
  value: string
  isMissing: boolean
  onSave: (value: string) => Promise<unknown>
}

interface EditableOpenToProps {
  openTo: TextProps
  positions: TextProps
}

/**
 * What the Admin is open to: only a plus until there are positions to show.
 *
 * - Pressing the plus replaces it, so focus moves on to the text it reveals.
 * - The buttons have a hidden edge, which makes them easier to tap without
 *   moving the text.
 * - When focus leaves, it goes back to the plus once an untouched editor has
 *   closed. An editor with typed text stays open.
 */
const EditableOpenTo = ({ openTo, positions }: EditableOpenToProps) => {
  const [isAdding, setIsAdding] = useState(false)
  const groupRef = useRef<HTMLSpanElement>(null)
  const returnFocus = useRef(false)

  const backToPlus = () => {
    returnFocus.current = true
    setIsAdding(false)
  }

  const savePositions = (value: string) => {
    if (!value) backToPlus()
    return positions.onSave(value)
  }

  const { mutate: remove, isPending: isRemoving } = useMutation({
    mutationFn: () => savePositions(""),
  })

  useEffect(() => {
    if (!isAdding) return
    groupRef.current
      ?.querySelector<HTMLElement>('[data-hero-part="positions"]')
      ?.focus()
  }, [isAdding])

  if (!positions.value && !isAdding) {
    return (
      <>
        {" "}
        <Button
          variant="outline"
          size="icon-xs"
          className="relative rounded-full align-middle after:absolute after:-inset-2.5"
          aria-label="Add positions you are open to"
          title="Add positions you are open to"
          ref={(element) => {
            if (element && returnFocus.current) {
              returnFocus.current = false
              element.focus()
            }
          }}
          onClick={() => setIsAdding(true)}
        >
          <Plus />
        </Button>
      </>
    )
  }

  const handleBlur = (e: FocusEvent) => {
    if (e.currentTarget.contains(e.relatedTarget)) return
    setTimeout(() => {
      const group = groupRef.current
      if (!group || group.contains(document.activeElement)) return
      if (!group.querySelector("[data-hero-editor]")) setIsAdding(false)
    })
  }

  return (
    <span ref={groupRef} onBlur={handleBlur}>
      ,{" "}
      <EditableText
        field="openTo"
        label="Text before positions"
        placeholder="open to"
        {...openTo}
      />{" "}
      <span className="intro-positions">
        <EditableText
          field="positions"
          label="Positions"
          placeholder="Positions you want"
          {...positions}
          onSave={savePositions}
        />
      </span>
      <Button
        variant="ghost"
        size="icon-xs"
        className="relative ml-2 rounded-full align-middle after:absolute after:-inset-y-2.5 after:-right-2.5 after:left-0"
        aria-label="Remove positions you are open to"
        title="Remove"
        disabled={isRemoving}
        onClick={() => (positions.value ? remove() : backToPlus())}
      >
        <X />
      </Button>
    </span>
  )
}

export default EditableOpenTo
