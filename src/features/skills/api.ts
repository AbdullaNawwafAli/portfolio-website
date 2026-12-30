import { apiUrl } from "@/lib/apiUrl"
import {
  createSkillGroupDataDto,
  deleteSkillGroupDataDto,
  updateSkillGroupDataDto,
  SkillGroupData,
} from "./types"
import { queryOptions, UseQueryOptions } from "@tanstack/react-query"

export async function getSkillsApi(): Promise<SkillGroupData[]> {
  const res = await fetch(apiUrl("/api/skills"))
  if (!res.ok) {
    throw new Error("Failed to get skills")
  }

  return res.json()
}

export async function createSkillsApi(value: createSkillGroupDataDto) {
  const res = await fetch(apiUrl("/api/skills"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(value),
  })

  if (!res.ok) {
    throw new Error("Failed to create skills")
  }

  return res.json()
}

export async function updateSkillsApi(value: updateSkillGroupDataDto) {
  const res = await fetch(apiUrl("/api/skills"), {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(value),
  })

  if (!res.ok) {
    throw new Error("Failed to update skills")
  }

  return res.json()
}

export async function deleteSkillsApi(value: deleteSkillGroupDataDto) {
  const res = await fetch(apiUrl("/api/skills"), {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(value),
  })

  if (!res.ok) {
    throw new Error("Failed to delete skills")
  }

  return res.json()
}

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
