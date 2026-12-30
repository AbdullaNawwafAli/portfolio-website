"use client"
import { findLocation, type Location } from "@/lib/locations/locations"
import { cn } from "@/utils/shadcn"
import { useMemo, useSyncExternalStore } from "react"

const MINUTE = 60_000

/** Calls back at the start of every minute, and on returning to a paused tab */
const subscribe = (onChange: () => void) => {
  let timer: ReturnType<typeof setTimeout>
  const tick = () => {
    onChange()
    timer = setTimeout(tick, MINUTE - (Date.now() % MINUTE))
  }
  timer = setTimeout(tick, MINUTE - (Date.now() % MINUTE))
  document.addEventListener("visibilitychange", onChange)

  return () => {
    clearTimeout(timer)
    document.removeEventListener("visibilitychange", onChange)
  }
}

/**
 * No time while rendering on the server, as it would be out of date by the time
 * the page is shown.
 */
const getServerTime = () => null

/** The time where the Admin is, whatever time zone the Visitor is in */
const LocalTime = ({ location: label }: { location: string }) => {
  const location = findLocation(label)
  return location ? <Clock {...location} /> : null
}

/**
 * The current time in a city. It is hidden until the time is known, but keeps
 * its space so that nothing moves.
 */
const Clock = ({ city, timeZone }: Location) => {
  const formatter = useMemo(
    () =>
      new Intl.DateTimeFormat("en-US", {
        timeZone,
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      }),
    [timeZone]
  )
  const time = useSyncExternalStore(
    subscribe,
    () => formatter.format(Date.now()),
    getServerTime
  )

  return (
    <p className={cn("intro-subtext", !time && "invisible")}>
      It&apos;s currently{" "}
      <span className="intro-time">{time ?? "12:00 PM"}</span> in {city}
    </p>
  )
}

export default LocalTime
