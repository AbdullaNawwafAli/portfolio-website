import { ProjectData } from "@/features/Projects/types/projectData"
import { queryOptions, UseQueryOptions } from "@tanstack/react-query"
import { getProjectByIdApi } from "@/features/Projects/services/projects"

interface params {
  projectId: string
}

export default function createProjectByIdQueryOption<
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
