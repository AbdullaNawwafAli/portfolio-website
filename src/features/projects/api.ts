import { apiUrl } from "@/lib/apiUrl"
import {
  createProjectDataDto,
  deleteProjectDataDto,
  ProjectData,
  updateFeaturedDataDto,
  updateProjectDataDto,
} from "./types"
import { queryOptions, UseQueryOptions } from "@tanstack/react-query"

export async function getProjectsApi(): Promise<ProjectData[]> {
  const res = await fetch(apiUrl("/api/projects"))
  if (!res.ok) {
    throw new Error("Failed to get projects")
  }

  return res.json()
}

export async function createProjectApi(value: createProjectDataDto) {
  const res = await fetch(apiUrl("/api/projects"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(value),
  })

  if (!res.ok) {
    throw await toError(res, "Failed to create project. Please try again.")
  }

  return res.json()
}

export async function getProjectByIdApi(
  id: string
): Promise<ProjectData | null> {
  const res = await fetch(
    apiUrl(`/api/projects/project-by-id?id=${encodeURIComponent(id)}`),
    {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    }
  )

  if (!res.ok) {
    throw new Error("Failed to fetch project")
  }

  return res.json()
}

export async function updateProjectApi(value: updateProjectDataDto) {
  const res = await fetch(apiUrl("/api/projects"), {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(value),
  })

  if (!res.ok) {
    throw await toError(res, "Failed to update project. Please try again.")
  }

  return res.json()
}

export async function deleteProjectApi(value: deleteProjectDataDto) {
  const res = await fetch(apiUrl("/api/projects"), {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(value),
  })

  if (!res.ok) {
    throw new Error("Failed to delete project")
  }

  return res.json()
}

/** Features exactly these projects, in this order. */
export async function updateFeaturedApi(value: updateFeaturedDataDto) {
  const res = await fetch(apiUrl("/api/projects/featured"), {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(value),
  })

  if (!res.ok) {
    throw new Error("Failed to save featured projects")
  }

  return res.json()
}

/** A conflict explains what the Admin has to change, so its message is kept. */
async function toError(res: Response, fallback: string) {
  if (res.status !== 409) return new Error(fallback)

  const body = await res.json().catch(() => null)
  return new Error(body?.message ?? fallback)
}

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

interface params {
  projectId: string
}

export function createProjectByIdQueryOption<
  TData = ProjectData | null,
  TError = Error,
>(
  params?: params,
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
