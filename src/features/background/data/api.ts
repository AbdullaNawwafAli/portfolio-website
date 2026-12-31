import { requestJson } from "@/lib/requestJson"
import { type QueryKey, queryOptions } from "@tanstack/react-query"
import type {
  EducationData,
  EducationInput,
  SkillGroupData,
  SkillGroupInput,
  WorkData,
  WorkInput,
} from "./schemas"

/** Makes the calls for one kind of entry, which all work the same way. */
const createEntryApi = <TData extends { id: string }, TInput>(
  name: "work" | "education" | "skills"
) => {
  const path = `/api/${name}`

  return {
    /** Shared by the pages that prefetch the entries and the components that read them. */
    query: queryOptions<TData[], Error, TData[], QueryKey>({
      queryKey: [name],
      queryFn: () =>
        requestJson<TData[]>(`/api/${name}`, {
          failure: `Failed to get ${name}`,
        }),
      staleTime: 1000 * 60 * 5,
    }),

    /** Replaces the entry with this id, or adds one without an id. Returns its id. */
    save: async (input: TInput, id?: string) => {
      const saved = await requestJson<{ id: string }>(path, {
        method: id ? "PUT" : "POST",
        body: id ? { id, updatedData: input } : input,
        failure: `Failed to save ${name}`,
      })
      return saved.id
    },

    remove: (id: string) =>
      requestJson(path, {
        method: "DELETE",
        body: { id },
        failure: `Failed to delete ${name}`,
      }),
  }
}

export const workApi = createEntryApi<WorkData, WorkInput>("work")
export const educationApi = createEntryApi<EducationData, EducationInput>(
  "education"
)
export const skillsApi = createEntryApi<SkillGroupData, SkillGroupInput>(
  "skills"
)
