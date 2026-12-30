import { apiUrl } from "./apiUrl"

interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "DELETE"
  /** Sent as JSON */
  body?: unknown
  /** The error message for a refused request, or a function that makes the error */
  failure: string | ((res: Response) => Error | Promise<Error>)
}

/** Calls this site's own API and returns its JSON, or throws when it is refused. */
export async function requestJson<T>(
  path: string,
  { method = "GET", body, failure }: RequestOptions
): Promise<T> {
  const res = await fetch(apiUrl(path), {
    method,
    ...(body !== undefined && {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),
  })

  if (!res.ok) {
    throw typeof failure === "string" ? new Error(failure) : await failure(res)
  }

  return res.json()
}
