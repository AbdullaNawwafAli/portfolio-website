import { apiUrl } from "@/lib/apiUrl"
import {
  createWorkDataDto,
  deleteWorkDataDto,
  updateWorkDataDto,
  WorkData,
} from "@/features/Hero/features/WorkSheet/types/workData"

export async function getWorkApi(): Promise<WorkData[]> {
  const res = await fetch(apiUrl("/api/work"))
  if (!res.ok) {
    throw new Error("Failed to get work")
  }

  return res.json()
}

export async function createWorkApi(value: createWorkDataDto) {
  const res = await fetch(apiUrl("/api/work"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(value),
  })

  if (!res.ok) {
    throw new Error("Failed to create work")
  }

  return res.json()
}

export async function updateWorkApi(value: updateWorkDataDto) {
  const res = await fetch(apiUrl("/api/work"), {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(value),
  })

  if (!res.ok) {
    throw new Error("Failed to update work")
  }

  return res.json()
}

export async function deleteWorkApi(value: deleteWorkDataDto) {
  const res = await fetch(apiUrl("/api/work"), {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(value),
  })

  if (!res.ok) {
    throw new Error("Failed to delete work")
  }

  return res.json()
}
