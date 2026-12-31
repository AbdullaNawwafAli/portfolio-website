import { createDeferredDelete } from "@/features/background/components/sheet/undo/deferredDelete"
import { afterEach, beforeEach, describe, expect, jest, test } from "bun:test"

describe("deferred delete", () => {
  let committed: string[]
  let undoable: string | null

  const create = () =>
    createDeferredDelete<string>({
      delayMs: 1000,
      commit: (entry) => committed.push(entry),
      onUndoableChange: (entry) => (undoable = entry),
    })

  beforeEach(() => {
    jest.useFakeTimers()
    committed = []
    undoable = null
  })
  afterEach(() => {
    jest.useRealTimers()
  })

  test("deletes only once the delay is over", () => {
    create().schedule("a")
    jest.advanceTimersByTime(999)
    expect(committed).toEqual([])
    expect(undoable).toBe("a")
    jest.advanceTimersByTime(1)
    expect(committed).toEqual(["a"])
    expect(undoable).toBeNull()
  })

  test("undo stops the delete and returns the entry", () => {
    const deferred = create()
    deferred.schedule("a")
    expect(deferred.undo()).toBe("a")
    jest.advanceTimersByTime(5000)
    expect(committed).toEqual([])
    expect(undoable).toBeNull()
    expect(deferred.undo()).toBeNull()
  })

  test("a second delete commits the first and can still be undone", () => {
    const deferred = create()
    deferred.schedule("a")
    deferred.schedule("b")
    expect(committed).toEqual(["a"])
    expect(undoable).toBe("b")
    expect(deferred.undo()).toBe("b")
    jest.advanceTimersByTime(5000)
    expect(committed).toEqual(["a"])
  })

  test("flush commits once, and only what is waiting", () => {
    const deferred = create()
    deferred.flush()
    expect(committed).toEqual([])
    deferred.schedule("a")
    deferred.flush()
    jest.advanceTimersByTime(5000)
    expect(committed).toEqual(["a"])
  })
})
