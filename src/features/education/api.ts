import { requestJson } from "@/lib/requestJson"
import { queryOptions, type UseQueryOptions } from "@tanstack/react-query"
import type {
  EducationData,
  createEducationDataDto,
  deleteEducationDataDto,
  updateEducationDataDto,
} from "./types"

const PATH = "/api/education"

/** Fetches every Education Entry. */
export const getEducationApi = () =>
  requestJson<EducationData[]>(PATH, { failure: "Failed to get education" })

/** Creates an Education Entry and returns its id. */
export const createEducationApi = (body: createEducationDataDto) =>
  requestJson<{ id: string }[]>(PATH, {
    method: "POST",
    body,
    failure: "Failed to create education",
  })

/** Replaces the content of an Education Entry. */
export const updateEducationApi = (body: updateEducationDataDto) =>
  requestJson(PATH, {
    method: "PUT",
    body,
    failure: "Failed to update education",
  })

/** Deletes an Education Entry. */
export const deleteEducationApi = (body: deleteEducationDataDto) =>
  requestJson(PATH, {
    method: "DELETE",
    body,
    failure: "Failed to delete education",
  })

/** The query for every Education Entry, shared by the pages that prefetch it and the components that read it. */
export function createEducationQueryOptions<
  TData = EducationData[],
  TError = Error,
>(
  options?: Omit<
    UseQueryOptions<EducationData[], TError, TData>,
    "queryKey" | "queryFn"
  >
) {
  return queryOptions({
    ...options,
    queryKey: ["education"],
    queryFn: () => getEducationApi(),
  })
}
