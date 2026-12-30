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

interface EntryLoadErrorProps {
  title: string
  /** For visitors, who are asked to refresh instead */
  displayMode?: boolean
  isRetrying: boolean
  onRetry: () => void
}

/** Stands in for the entries when they could not be loaded. */
const EntryLoadError = ({
  title,
  displayMode,
  isRetrying,
  onRetry,
}: EntryLoadErrorProps) => (
  <Empty>
    <EmptyHeader>
      <EmptyMedia variant="icon">
        <CircleAlert />
      </EmptyMedia>
      <EmptyTitle>{title} could not be loaded</EmptyTitle>
      <EmptyDescription>
        {displayMode
          ? "Please refresh the page."
          : "Check your connection, then try again."}
      </EmptyDescription>
    </EmptyHeader>
    {!displayMode && (
      <EmptyContent>
        <Button variant="outline" onClick={onRetry} disabled={isRetrying}>
          {isRetrying ? "Retrying..." : "Retry"}
        </Button>
      </EmptyContent>
    )}
  </Empty>
)

export default EntryLoadError
