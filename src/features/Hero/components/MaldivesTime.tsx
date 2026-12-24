"use client"
import { cn } from "@/utils/shadcn"
import { useSyncExternalStore } from "react"

const MINUTE = 60_000

const formatter = new Intl.DateTimeFormat("en-US", {
  timeZone: "Indian/Maldives",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
})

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

const getTime = () => formatter.format(Date.now())
// The server's time would be out of date by the time the page is shown
const getServerTime = () => null

/** The Admin's local time, whatever time zone the Visitor is in */
const MaldivesTime = () => {
  const time = useSyncExternalStore(subscribe, getTime, getServerTime)

  return (
    // Hidden until the time is known, but keeps its space so nothing moves
    <p className={cn("intro-subtext", !time && "invisible")}>
      It&apos;s currently{" "}
      <span className="intro-time">{time ?? "12:00 PM"}</span> in the Maldives
    </p>
  )
}

export default MaldivesTime
