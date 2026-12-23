import { NextResponse } from "next/server"
import z from "zod"

type ParsedBody<T> =
  { data: T; invalid: null } | { data: null; invalid: NextResponse }

/**
 * Validates a JSON request body. Returns either the parsed data, or a 400
 * response to send back.
 */
export async function parseBody<T extends z.ZodType>(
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
