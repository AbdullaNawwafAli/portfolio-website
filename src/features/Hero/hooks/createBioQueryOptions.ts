import { queryOptions, UseQueryOptions } from "@tanstack/react-query"
import { BioData } from "@/features/Hero/types/bioData"
import { getBioApi } from "@/features/Hero/services/bio"

export default function createBioQueryOptions<TData = BioData, TError = Error>(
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
