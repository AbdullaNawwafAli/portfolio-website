import { requestJson } from "@/lib/requestJson"
import { queryOptions } from "@tanstack/react-query"
import type { BioData, createBioDataDto, updateBioDataDto } from "./schemas"

const PATH = "/api/bio"

/** Fetches the Bio, or null when there is none yet. */
export const getBioApi = () =>
  requestJson<BioData | null>(PATH, {
    failure: (res) => new Error(`Failed to fetch bio: ${res.status}`),
  })

/** Creates the Bio and returns its id. */
export const createBioApi = (createBioData: createBioDataDto) =>
  requestJson<{ id: string }[]>(PATH, {
    method: "POST",
    body: { createBioData },
    failure: "Failed to create bio",
  })

/** Replaces the text and links of the Bio, and any file that is given. */
export const updateBioApi = ({ id, updatedData }: updateBioDataDto) =>
  requestJson(PATH, {
    method: "PUT",
    body: { id, updatedData },
    failure: "Failed to update bio",
  })

/** The query for the Bio, shared by the pages that prefetch it and the components that read it. */
export const bioQuery = queryOptions({
  queryKey: ["bio"],
  queryFn: getBioApi,
  staleTime: 1000 * 60 * 5,
})
