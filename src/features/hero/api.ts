import { apiUrl } from "@/lib/apiUrl"
import { BioData, createBioDataDto, updateBioDataDto } from "./types"
import { queryOptions, UseQueryOptions } from "@tanstack/react-query"

export async function getBioApi(): Promise<BioData> {
  const res = await fetch(apiUrl("/api/bio"))
  if (!res.ok) throw new Error(`Failed to fetch bio: ${res.status}`)
  return res.json()
}

export async function createBioApi(createBioData: createBioDataDto) {
  const res = await fetch(apiUrl("/api/bio"), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ createBioData }),
  })
  if (!res.ok) {
    throw new Error("Failed to create bio")
  }

  return res.json()
}

export async function updateBioApi({ id, updatedData }: updateBioDataDto) {
  const res = await fetch(apiUrl("/api/bio"), {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ id, updatedData }),
  })
  if (!res.ok) {
    throw new Error("Failed to update bio")
  }

  return res.json()
}

export function createBioQueryOptions<TData = BioData, TError = Error>(
  options?: Omit<
    UseQueryOptions<BioData, TError, TData>,
    "queryKey" | "queryFn"
  >
) {
  return queryOptions({
    ...options,
    queryKey: ["bio"],
    queryFn: () => getBioApi(),
  })
}
