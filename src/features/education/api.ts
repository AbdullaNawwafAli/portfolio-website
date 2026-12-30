import { apiUrl } from "@/lib/apiUrl"
import {
  EducationData,
  createEducationDataDto,
  deleteEducationDataDto,
  updateEducationDataDto,
} from "./types"
import { queryOptions, UseQueryOptions } from "@tanstack/react-query"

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
