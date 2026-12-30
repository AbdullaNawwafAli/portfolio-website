import { Button } from "@/ui/shadcn/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/ui/shadcn/empty"
import { CircleAlert } from "lucide-react"

interface LoadErrorProps {
  /** What is missing, such as "Projects" */
  title: string
  /** Left out where people are asked to refresh the page instead */
  onRetry?: () => void
  isRetrying: boolean
}

/** Stands in for content that could not be loaded. */
const LoadError = ({ title, onRetry, isRetrying }: LoadErrorProps) => (
  <Empty>
    <EmptyHeader>
      <EmptyMedia variant="icon">
        <CircleAlert />
      </EmptyMedia>
      <EmptyTitle>{title} could not be loaded</EmptyTitle>
      <EmptyDescription>
        {onRetry
          ? "Check your connection, then try again."
          : "Please refresh the page."}
      </EmptyDescription>
    </EmptyHeader>
    {onRetry && (
      <EmptyContent>
        <Button variant="outline" onClick={onRetry} disabled={isRetrying}>
          {isRetrying ? "Retrying..." : "Retry"}
        </Button>
      </EmptyContent>
    )}
  </Empty>
)

export default LoadError
