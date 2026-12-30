import { requestJson } from "@/lib/requestJson"
import { queryOptions, type UseQueryOptions } from "@tanstack/react-query"
import type {
  WorkData,
  createWorkDataDto,
  deleteWorkDataDto,
  updateWorkDataDto,
} from "./types"

const PATH = "/api/work"

/** Fetches every Work Entry. */
export const getWorkApi = () =>
  requestJson<WorkData[]>(PATH, { failure: "Failed to get work" })

/** Creates a Work Entry and returns its id. */
export const createWorkApi = (body: createWorkDataDto) =>
  requestJson<{ id: string }[]>(PATH, {
    method: "POST",
    body,
    failure: "Failed to create work",
  })

/** Replaces the content of a Work Entry. */
export const updateWorkApi = (body: updateWorkDataDto) =>
  requestJson(PATH, { method: "PUT", body, failure: "Failed to update work" })

/** Deletes a Work Entry. */
export const deleteWorkApi = (body: deleteWorkDataDto) =>
  requestJson(PATH, {
    method: "DELETE",
    body,
    failure: "Failed to delete work",
  })

/** The query for every Work Entry, shared by the pages that prefetch it and the components that read it. */
export function createWorkQueryOptions<TData = WorkData[], TError = Error>(
  options?: Omit<
    UseQueryOptions<WorkData[], TError, TData>,
    "queryKey" | "queryFn"
  >
) {
  return queryOptions({
    ...options,
    queryKey: ["work"],
    queryFn: () => getWorkApi(),
  })
}
