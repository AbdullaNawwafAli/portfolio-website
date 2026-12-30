import { isAdmin } from "@/features/auth/isAdmin"
import { NextResponse } from "next/server"
import z from "zod"

/**
 * Guards API writes. Returns a 401 response to send back, or null when the
 * request comes from the signed-in admin.
 */
async function requireAdmin() {
  if (await isAdmin()) return null

  return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
}

type ParsedBody<T> =
  { data: T; invalid: null } | { data: null; invalid: NextResponse }

/**
 * Validates a JSON request body. Returns either the parsed data, or a 400
 * response to send back.
 */
async function parseBody<T extends z.ZodType>(
  request: Request,
  schema: T
): Promise<ParsedBody<z.output<T>>> {
  const body = await request.json().catch(() => undefined)
  const result = schema.safeParse(body)

  if (result.success) return { data: result.data, invalid: null }

  return {
    data: null,
    invalid: NextResponse.json(
      {
        message: "Invalid request",
        errors: z.flattenError(result.error).fieldErrors,
      },
      { status: 400 }
    ),
  }
}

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
