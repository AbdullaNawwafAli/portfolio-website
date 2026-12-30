import { deleteByIdSchema } from "@/schemas/apiSchemas"
import {
  type CloudinaryFile,
  deleteCloudinaryFiles,
} from "@/server/cloudinary/deleteCloudinaryFiles"
import { NextResponse } from "next/server"
import z from "zod"
import { adminRoute, notFoundResponse, publicRoute } from "./routes"

/** What changing something returns, or null when it doesn't exist */
type Changed = Promise<{ id: string; removedFiles?: CloudinaryFile[] } | null>

interface Update<TInput> {
  id: string
  updatedData: TInput
}

/**
 * What the body of an update has to match. The type is spelled out because
 * TypeScript can't work it out for a schema that isn't known yet.
 */
const updateSchema = <T extends z.ZodType>(schema: T) =>
  z.object({ id: z.uuid(), updatedData: schema }) as unknown as z.ZodType<
    Update<z.output<T>>
  >

interface CrudRoutesOptions<T extends z.ZodType> {
  /** What one of them is called, in lower case: "work entry" */
  noun: string
  /** What its content has to match */
  schema: T
  list: () => Promise<unknown>
  create: (input: z.output<T>) => Promise<{ id: string }>
  update: (change: Update<z.output<T>>) => Changed
  remove: (target: { id: string }) => Changed
  /** Answers errors that the Admin can solve */
  explainError?: (error: unknown) => NextResponse | undefined
}

/**
 * Makes the handlers for content that anyone can list, and only the Admin can
 * add, replace and delete. Files that are no longer used are deleted too.
 */
export const crudRoutes = <T extends z.ZodType>({
  noun,
  schema,
  list,
  create,
  update,
  remove,
  explainError,
}: CrudRoutesOptions<T>) => ({
  GET: publicRoute({ load: list, failure: `Error fetching ${noun}` }),

  POST: adminRoute({
    schema,
    failure: `Error creating ${noun}`,
    explainError,
    handle: async (input) =>
      NextResponse.json(await create(input), { status: 201 }),
  }),

  PUT: adminRoute({
    schema: updateSchema(schema),
    failure: `Error updating ${noun}`,
    explainError,
    handle: (change) => answerChange(update(change)),
  }),

  DELETE: adminRoute({
    schema: deleteByIdSchema,
    failure: `Error deleting ${noun}`,
    handle: (target) => answerChange(remove(target)),
  }),
})

/** Answers with the id of what was changed, after deleting its unused files. */
const answerChange = async (change: Changed) => {
  const changed = await change
  if (!changed) return notFoundResponse()
  if (changed.removedFiles) await deleteCloudinaryFiles(changed.removedFiles)

  return NextResponse.json({ id: changed.id })
}
