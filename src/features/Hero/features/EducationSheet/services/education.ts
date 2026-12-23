import { apiUrl } from "@/lib/apiUrl"
import {
  EducationData,
  createEducationDataDto,
  deleteEducationDataDto,
  updateEducationDataDto,
} from "../types/educationData"

export async function getEducationApi(): Promise<EducationData[]> {
  const res = await fetch(apiUrl("/api/education"))
  if (!res.ok) {
    throw new Error("Failed to get education")
  }

  return res.json()
}

export async function createEducationApi(value: createEducationDataDto) {
  const res = await fetch(apiUrl("/api/education"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(value),
  })

  if (!res.ok) {
    throw new Error("Failed to create education")
  }

  return res.json()
}

export async function updateEducationApi(value: updateEducationDataDto) {
  const res = await fetch(apiUrl("/api/education"), {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(value),
  })

  if (!res.ok) {
    throw new Error("Failed to update education")
  }

  return res.json()
}

export async function deleteEducationApi(value: deleteEducationDataDto) {
  const res = await fetch(apiUrl("/api/education"), {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(value),
  })

  if (!res.ok) {
    throw new Error("Failed to delete education")
  }

  return res.json()
}
