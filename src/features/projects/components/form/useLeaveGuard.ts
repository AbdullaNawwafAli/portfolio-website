import { useUnsavedChangesWarning } from "@/ui/form/useUnsavedChangesWarning"
import { type MouseEvent, useRef, useState } from "react"

/**
 * Asks before a link leaves a form with unsaved changes. Put guardLink on the
 * links and dialogProps on a DiscardChangesDialog. Links opened in a new tab
 * are let through, since they lose nothing.
 */
export function useLeaveGuard(isDirty: boolean) {
  const [isLeaving, setIsLeaving] = useState(false)
  const leaveLink = useRef<HTMLAnchorElement>(null)
  useUnsavedChangesWarning(isDirty)

  const guardLink = (e: MouseEvent<HTMLAnchorElement>) => {
    const opensNewTab = e.ctrlKey || e.metaKey || e.shiftKey || e.altKey
    if (!isDirty || opensNewTab) return
    e.preventDefault()
    leaveLink.current = e.currentTarget
    setIsLeaving(true)
  }

  return {
    guardLink,
    dialogProps: {
      open: isLeaving,
      onKeepEditing: () => setIsLeaving(false),
      onClosed: () => leaveLink.current?.focus(),
    },
  }
}
