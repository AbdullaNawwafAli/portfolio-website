import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
} from "@/ui/shadcn/alert-dialog"
import { buttonVariants } from "@/ui/shadcn/button"

interface DiscardChangesDialogProps {
  open: boolean
  onKeepEditing: () => void
  onDiscard: () => void
  /** Puts focus back, since no button on the page opens this dialog */
  onClosed: () => void
}

/** Asks whether to leave a form with unsaved changes. */
const DiscardChangesDialog = ({
  open,
  onKeepEditing,
  onDiscard,
  onClosed,
}: DiscardChangesDialogProps) => (
  <AlertDialog
    open={open}
    onOpenChange={(nextOpen) => !nextOpen && onKeepEditing()}
  >
    <AlertDialogContent
      onCloseAutoFocus={(e) => {
        e.preventDefault()
        onClosed()
      }}
    >
      <AlertDialogTitle>Discard changes?</AlertDialogTitle>
      <AlertDialogDescription>
        Your changes haven&apos;t been saved.
      </AlertDialogDescription>
      <AlertDialogFooter>
        <AlertDialogCancel>Keep editing</AlertDialogCancel>
        <AlertDialogAction
          className={buttonVariants({ variant: "destructive" })}
          onClick={onDiscard}
        >
          Discard
        </AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
)

export default DiscardChangesDialog
