/** The path of the page that is loading, or null. Kept outside React because Next.js reports
    navigations outside it, and so that the loader shows without waiting for the new page. */
let pendingPath: string | null = null
const listeners = new Set<() => void>()

/** Changes the pending path and tells the listeners. */
const setPendingPath = (path: string | null) => {
  if (path === pendingPath) return
  pendingPath = path
  listeners.forEach((listener) => listener())
}

/** Marks a page as loading. */
export const startNavigation = (url: string) =>
  setPendingPath(new URL(url, window.location.href).pathname)

/** Marks the page as loaded. */
export const endNavigation = () => setPendingPath(null)

/** Returns the path of the page that is loading, or null. */
export const getPendingPath = () => pendingPath

/**
 * Calls back when a page starts or finishes loading. Returns a function that
 * stops it.
 */
export const subscribeToNavigation = (listener: () => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
