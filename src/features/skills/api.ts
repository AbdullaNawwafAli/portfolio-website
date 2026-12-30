import { requestJson } from "@/lib/requestJson"
import { queryOptions, type UseQueryOptions } from "@tanstack/react-query"
import type {
  SkillGroupData,
  createSkillGroupDataDto,
  deleteSkillGroupDataDto,
  updateSkillGroupDataDto,
} from "./types"

const PATH = "/api/skills"

/** Fetches every Skill Group. */
export const getSkillsApi = () =>
  requestJson<SkillGroupData[]>(PATH, { failure: "Failed to get skills" })

/** Creates a Skill Group and returns its id. */
export const createSkillsApi = (body: createSkillGroupDataDto) =>
  requestJson<{ id: string }>(PATH, {
    method: "POST",
    body,
    failure: "Failed to create skills",
  })

/** Replaces the content of a Skill Group. */
export const updateSkillsApi = (body: updateSkillGroupDataDto) =>
  requestJson(PATH, { method: "PUT", body, failure: "Failed to update skills" })

/** Deletes a Skill Group. */
export const deleteSkillsApi = (body: deleteSkillGroupDataDto) =>
  requestJson(PATH, {
    method: "DELETE",
    body,
    failure: "Failed to delete skills",
  })

/** The query for every Skill Group, shared by the pages that prefetch it and the components that read it. */
export function createSkillsQueryOptions<
  TData = SkillGroupData[],
  TError = Error,
>(
  options?: Omit<
    UseQueryOptions<SkillGroupData[], TError, TData>,
    "queryKey" | "queryFn"
  >
) {
  return queryOptions({
    ...options,
    queryKey: ["skills"],
    queryFn: () => getSkillsApi(),
  })
}
