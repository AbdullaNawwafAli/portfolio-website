interface DeferredDeleteOptions<T> {
  delayMs: number
  /** Really deletes the entry, once it can no longer be undone */
  commit: (entry: T) => void
  /** The entry that can still be undone, or null */
  onUndoableChange: (entry: T | null) => void
}

/**
 * Holds a delete back for a moment so it can be undone. Only the latest delete
 * can be undone: starting another one commits the one before it.
 */
export function createDeferredDelete<T>({
  delayMs,
  commit,
  onUndoableChange,
}: DeferredDeleteOptions<T>) {
  let waiting: { entry: T; timer: ReturnType<typeof setTimeout> } | null = null

  const stopWaiting = () => {
    if (!waiting) return null
    clearTimeout(waiting.timer)
    const { entry } = waiting
    waiting = null
    onUndoableChange(null)
    return entry
  }

  /** Commits the waiting delete now */
  const flush = () => {
    const entry = stopWaiting()
    if (entry !== null) commit(entry)
  }

  return {
    flush,
    schedule: (entry: T) => {
      flush()
      waiting = { entry, timer: setTimeout(flush, delayMs) }
      onUndoableChange(entry)
    },
    /** Cancels the waiting delete and returns its entry */
    undo: stopWaiting,
  }
}
