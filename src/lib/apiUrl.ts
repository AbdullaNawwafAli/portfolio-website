/**
 * The browser can use a relative path, but fetches made while rendering on the
 * server need an absolute URL.
 */
export function apiUrl(path: string) {
  if (typeof window !== "undefined") return path
  return `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000"}${path}`
}
