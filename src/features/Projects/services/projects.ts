import { apiUrl } from "@/lib/apiUrl"
import {
  createProjectDataDto,
  deleteProjectDataDto,
  ProjectData,
  updateProjectDataDto,
} from "@/features/Projects/types/projectData"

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
    throw new Error("Failed to create project")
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
    throw new Error("Failed to update project")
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
