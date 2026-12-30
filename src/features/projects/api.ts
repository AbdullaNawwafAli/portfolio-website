import { requestJson } from "@/lib/requestJson"
import { queryOptions, type UseQueryOptions } from "@tanstack/react-query"
import type {
  createProjectDataDto,
  deleteProjectDataDto,
  ProjectData,
  updateFeaturedDataDto,
  updateProjectDataDto,
} from "./types"

const PATH = "/api/projects"

/** Keeps the message of a conflict, because it explains what the Admin has to change. */
const conflictOr = (fallback: string) => async (res: Response) => {
  if (res.status !== 409) return new Error(fallback)

  const body = await res.json().catch(() => null)
  return new Error(body?.message ?? fallback)
}

/** Fetches every Project, featured ones first. */
export const getProjectsApi = () =>
  requestJson<ProjectData[]>(PATH, { failure: "Failed to get projects" })

/** Fetches one Project, or null when there is none with this id. */
export const getProjectByIdApi = (id: string) =>
  requestJson<ProjectData | null>(
    `${PATH}/project-by-id?id=${encodeURIComponent(id)}`,
    { failure: "Failed to fetch project" }
  )

/** Creates a Project. */
export const createProjectApi = (body: createProjectDataDto) =>
  requestJson(PATH, {
    method: "POST",
    body,
    failure: conflictOr("Failed to create project. Please try again."),
  })

/** Replaces the content of a Project. */
export const updateProjectApi = (body: updateProjectDataDto) =>
  requestJson(PATH, {
    method: "PUT",
    body,
    failure: conflictOr("Failed to update project. Please try again."),
  })

/** Deletes a Project. */
export const deleteProjectApi = (body: deleteProjectDataDto) =>
  requestJson(PATH, {
    method: "DELETE",
    body,
    failure: "Failed to delete project",
  })

/** Features exactly these Projects, in this order. */
export const updateFeaturedApi = (body: updateFeaturedDataDto) =>
  requestJson(`${PATH}/featured`, {
    method: "PUT",
    body,
    failure: "Failed to save featured projects",
  })

/** The query for every Project, shared by the pages that prefetch it and the components that read it. */
export function createProjectsQueryOptions<
  TData = ProjectData[],
  TError = Error,
>(
  options?: Omit<
    UseQueryOptions<ProjectData[], TError, TData>,
    "queryKey" | "queryFn"
  >
) {
  return queryOptions({
    ...options,
    queryKey: ["projects"],
    queryFn: () => getProjectsApi(),
  })
}

interface ProjectByIdParams {
  projectId: string
}

/** The query for one Project, shared by the pages that prefetch it and the components that read it. */
export function createProjectByIdQueryOption<
  TData = ProjectData | null,
  TError = Error,
>(
  params?: ProjectByIdParams,
  options?: Omit<
    UseQueryOptions<ProjectData | null, TError, TData>,
    "queryKey" | "queryFn"
  >
) {
  return queryOptions({
    ...options,
    queryKey: ["project", params],
    queryFn: () => getProjectByIdApi(params?.projectId as string),
  })
}
