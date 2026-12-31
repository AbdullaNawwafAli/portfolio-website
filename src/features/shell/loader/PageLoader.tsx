"use client"
import {
  endNavigation,
  getPendingPath,
  subscribeToNavigation,
} from "./pendingNavigation"
import { usePathname } from "next/navigation"
import { useEffect, useSyncExternalStore } from "react"

/**
 * Tints the current page while the next one loads, with the logo and a growing
 * branch on top. The navigation ends when the path changes, which is only once
 * the new page is shown. After a redirect, that can be another page than the
 * one asked for.
 */
const PageLoader = () => {
  const pathname = usePathname()
  const pendingPath = useSyncExternalStore(
    subscribeToNavigation,
    getPendingPath,
    () => null
  )
  const isLoading = pendingPath !== null && pendingPath !== pathname

  useEffect(() => endNavigation, [pathname])

  return (
    <>
      <span role="status" className="sr-only">
        {isLoading && "Loading page"}
      </span>
      {isLoading && (
        <div className="page-loader" aria-hidden="true">
          <div className="page-loader-mark">
            <span className="page-loader-logo" />
            <span className="page-loader-branch" />
          </div>
        </div>
      )}
    </>
  )
}

export default PageLoader
