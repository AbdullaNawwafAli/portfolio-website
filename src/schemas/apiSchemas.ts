import z from "zod"

/** A change that replaces the whole content of something */
export interface Update<TInput> {
  id: string
  updatedData: TInput
}

export const deleteByIdSchema = z.object({ id: z.uuid() })

/** A date, which arrives as an ISO string. */
export const apiDateSchema = z.iso.datetime().transform((v) => new Date(v))

/**
 * A date that can be left out. Null is let through first, because z.coerce
 * would turn it into 1970.
 */
export const apiOptionalDateSchema = apiDateSchema
  .nullish()
  .transform((v) => v ?? null)

export const cloudinaryIdSchema = z.string().min(1).max(255)
