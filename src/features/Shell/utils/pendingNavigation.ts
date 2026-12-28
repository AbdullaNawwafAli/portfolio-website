/** The path of the page that is loading, or null. Kept outside React because Next.js reports
    navigations outside it, and so that the loader shows without waiting for the new page. */
let pendingPath: string | null = null
const listeners = new Set<() => void>()

const setPendingPath = (path: string | null) => {
  if (path === pendingPath) return
  pendingPath = path
  listeners.forEach((listener) => listener())
}

export const startNavigation = (url: string) =>
  setPendingPath(new URL(url, window.location.href).pathname)

export const endNavigation = () => setPendingPath(null)

export const getPendingPath = () => pendingPath

export const subscribeToNavigation = (listener: () => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
