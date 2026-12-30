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
  /** Visitors are asked to refresh instead of retrying */
  isAdmin: boolean
  isRetrying: boolean
  onRetry: () => void
}

/** Stands in for the entries when they could not be loaded. */
const EntryLoadError = ({
  title,
  isAdmin,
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
        {isAdmin
          ? "Check your connection, then try again."
          : "Please refresh the page."}
      </EmptyDescription>
    </EmptyHeader>
    {isAdmin && (
      <EmptyContent>
        <Button variant="outline" onClick={onRetry} disabled={isRetrying}>
          {isRetrying ? "Retrying..." : "Retry"}
        </Button>
      </EmptyContent>
    )}
  </Empty>
)

export default EntryLoadError
