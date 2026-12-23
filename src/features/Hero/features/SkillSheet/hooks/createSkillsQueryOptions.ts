import { queryOptions, UseQueryOptions } from "@tanstack/react-query"
import { getSkillsApi } from "../services/skills"
import { SkillGroupData } from "@/features/Hero/features/SkillSheet/types/skills"

export default function createSkillsQueryOptions<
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
