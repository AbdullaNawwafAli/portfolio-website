import { type QueryKey, useQueryClient } from "@tanstack/react-query"
import { useEffect, useState } from "react"
import { createDeferredDelete } from "../utils/deferredDelete"

const UNDO_MS = 6000

interface DeferredDeleteHookOptions {
  queryKey: QueryKey
  deleteEntry: (id: string) => Promise<unknown>
  onError: () => void
}

/** Hides an entry straight away, but only deletes it once Undo has expired */
export default function useDeferredDelete<T extends { id: string }>({
  queryKey,
  deleteEntry,
  onError,
}: DeferredDeleteHookOptions) {
  const queryClient = useQueryClient()
  const [undoable, setUndoable] = useState<T | null>(null)
  const [hiddenIds, setHiddenIds] = useState<string[]>([])

  const show = (id: string) =>
    setHiddenIds((ids) => ids.filter((hiddenId) => hiddenId !== id))

  const [deferred] = useState(() =>
    createDeferredDelete<T>({
      delayMs: UNDO_MS,
      onUndoableChange: setUndoable,
      commit: async ({ id }) => {
        try {
          await deleteEntry(id)
          // A list request already under way could bring the entry back
          await queryClient.cancelQueries({ queryKey })
          queryClient.setQueryData<T[]>(queryKey, (entries) =>
            entries?.filter((entry) => entry.id !== id)
          )
          await queryClient.invalidateQueries({ queryKey })
        } catch {
          onError()
        } finally {
          show(id)
        }
      },
    })
  )

  // Leaving the page must not forget a delete that is still waiting
  useEffect(() => () => deferred.flush(), [deferred])

  return {
    undoable,
    hiddenIds,
    remove: (entry: T) => {
      setHiddenIds((ids) => [...ids, entry.id])
      deferred.schedule(entry)
    },
    undo: () => {
      const entry = deferred.undo()
      if (entry) show(entry.id)
      return entry
    },
  }
}
