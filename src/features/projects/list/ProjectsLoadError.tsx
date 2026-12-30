import { Alert, AlertDescription, AlertTitle } from "@/ui/shadcn/alert"
import { Button } from "@/ui/shadcn/button"
import { CircleAlert } from "lucide-react"

interface ProjectsLoadErrorProps {
  onRetry: () => void
  isRetrying: boolean
}

/** Stands in for the Projects when they could not be loaded. */
const ProjectsLoadError = ({ onRetry, isRetrying }: ProjectsLoadErrorProps) => (
  <Alert variant="destructive">
    <CircleAlert />
    <AlertTitle>Projects could not be loaded</AlertTitle>
    <AlertDescription>
      <p>Check your connection and try again.</p>
      <Button
        variant="outline"
        size="sm"
        className="mt-2 text-foreground"
        onClick={onRetry}
        disabled={isRetrying}
      >
        {isRetrying ? "Trying again…" : "Try again"}
      </Button>
    </AlertDescription>
  </Alert>
)

export default ProjectsLoadError
