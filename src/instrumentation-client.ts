import { startNavigation } from "@/features/Shell/utils/pendingNavigation"

/** Next.js calls this as it starts to go to another page, however that was asked for */
export const onRouterTransitionStart = (url: string) => startNavigation(url)
