import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "./ui/alert-dialog"

type Props = {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
  onCancel: () => void
}

export function ClearCanvasDialog({
  isOpen,
  onOpenChange,
  onConfirm,
  onCancel,
}: Props) {
  return (
    <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
      <AlertDialogContent className="sm:max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle>Clear Workspace Canvas</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to clear your current workspace? All nodes, edges, and active modifications on the canvas will be permanently lost.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={onCancel} className="rounded-full px-4 text-xs font-medium cursor-pointer">
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm} className="rounded-full px-4 text-xs font-medium cursor-pointer bg-destructive hover:bg-destructive/90 text-destructive-foreground">
            Clear Workspace
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
