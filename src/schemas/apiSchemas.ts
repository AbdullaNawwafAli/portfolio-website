import z from "zod"

export const deleteByIdSchema = z.object({ id: z.uuid() })

// Dates arrive as ISO strings. z.coerce would turn null into 1970, so the
// optional version has to let null through first.
export const apiDateSchema = z.iso.datetime().transform((v) => new Date(v))

export const apiOptionalDateSchema = apiDateSchema
  .nullish()
  .transform((v) => v ?? null)

export const cloudinaryIdSchema = z.string().min(1).max(255)
