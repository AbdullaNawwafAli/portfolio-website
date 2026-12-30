import { NextResponse } from "next/server"
import type z from "zod"
import { parseBody } from "./parseBody"
import { requireAdmin } from "./requireAdmin"

interface PublicRouteOptions {
  load: () => Promise<unknown>
  /** The message sent when loading fails */
  failure: string
}

/** Makes a GET handler that anyone can call. */
export const publicRoute =
  ({ load, failure }: PublicRouteOptions) =>
  async () => {
    try {
      return NextResponse.json(await load())
    } catch {
      return NextResponse.json({ message: failure }, { status: 500 })
    }
  }

interface AdminRouteOptions<T extends z.ZodType> {
  /** What the request body has to match */
  schema: T
  handle: (data: z.output<T>) => Promise<NextResponse>
  /** The message sent when handling fails */
  failure: string
  /** Answers errors that the Admin can solve. The rest get the failure message. */
  explainError?: (error: unknown) => NextResponse | undefined
}

/**
 * Makes a handler that only the Admin can call. Answers with 401 when signed
 * out, 400 for a bad body and 500 when handling fails.
 */
export const adminRoute =
  <T extends z.ZodType>({
    schema,
    handle,
    failure,
    explainError,
  }: AdminRouteOptions<T>) =>
  async (req: Request) => {
    const unauthorized = await requireAdmin()
    if (unauthorized) return unauthorized

    const { data, invalid } = await parseBody(req, schema)
    if (invalid) return invalid

    try {
      return await handle(data)
    } catch (error) {
      return (
        explainError?.(error) ??
        NextResponse.json({ message: failure }, { status: 500 })
      )
    }
  }

/** The answer to a change of something that doesn't exist. */
export const notFoundResponse = () =>
  NextResponse.json({ message: "Not found" }, { status: 404 })
