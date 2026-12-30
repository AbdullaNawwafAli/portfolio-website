import { requestJson } from "@/lib/requestJson"
import { queryOptions, type UseQueryOptions } from "@tanstack/react-query"
import type { BioData, createBioDataDto, updateBioDataDto } from "./types"

const PATH = "/api/bio"

/** Fetches the Bio. */
export const getBioApi = () =>
  requestJson<BioData>(PATH, {
    failure: (res) => new Error(`Failed to fetch bio: ${res.status}`),
  })

/** Creates the Bio and returns its id. */
export const createBioApi = (createBioData: createBioDataDto) =>
  requestJson<{ id: string }[]>(PATH, {
    method: "POST",
    body: { createBioData },
    failure: "Failed to create bio",
  })

/** Replaces the text and links of the Bio. */
export const updateBioApi = ({ id, updatedData }: updateBioDataDto) =>
  requestJson(PATH, {
    method: "PUT",
    body: { id, updatedData },
    failure: "Failed to update bio",
  })

/** The query for the Bio, shared by the pages that prefetch it and the components that read it. */
export function createBioQueryOptions<TData = BioData, TError = Error>(
  options?: Omit<
    UseQueryOptions<BioData, TError, TData>,
    "queryKey" | "queryFn"
  >
) {
  return queryOptions({
    ...options,
    queryKey: ["bio"],
    queryFn: () => getBioApi(),
  })
}
