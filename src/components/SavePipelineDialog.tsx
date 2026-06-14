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
  activeFlowId: string | null
  savedFlowsCount: number
  savePipelineName: string
  setSavePipelineName: (name: string) => void
  shouldOverwrite: boolean
  setShouldOverwrite: (overwrite: boolean) => void
  onConfirm: () => void
  onCancel: () => void
}

export function SavePipelineDialog({
  isOpen,
  onOpenChange,
  activeFlowId,
  savedFlowsCount,
  savePipelineName,
  setSavePipelineName,
  shouldOverwrite,
  setShouldOverwrite,
  onConfirm,
  onCancel,
}: Props) {
  return (
    <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
      <AlertDialogContent className="sm:max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle>Save Pipeline Configuration</AlertDialogTitle>
          <AlertDialogDescription>
            {activeFlowId
              ? "Configure the saving option and customize the name of your pipeline."
              : "Enter a name for your new pipeline configuration."}
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="space-y-4 py-2 text-left">
          <div className="space-y-2">
            <label htmlFor="pipeline-name" className="text-xs font-semibold text-foreground">
              Pipeline Name
            </label>
            <input
              id="pipeline-name"
              type="text"
              placeholder={activeFlowId ? "" : `Pipeline #${savedFlowsCount + 1}`}
              value={savePipelineName}
              onChange={(e) => setSavePipelineName(e.target.value)}
              className="w-full rounded-xl border border-border/50 bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-foreground/20 focus:ring-1 focus:ring-foreground/20 transition-all"
              autoComplete="off"
            />
          </div>

          {activeFlowId && (
            <label className="flex items-center gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={shouldOverwrite}
                onChange={(e) => setShouldOverwrite(e.target.checked)}
                className="rounded border-border/50 text-primary focus:ring-0 focus:ring-offset-0 size-4 cursor-pointer accent-black dark:accent-white"
              />
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-foreground">
                  Overwrite currently active pipeline
                </span>
                <span className="text-[10px] text-muted-foreground mt-0.5">
                  Save updates directly to the active worker configuration
                </span>
              </div>
            </label>
          )}
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel onClick={onCancel} className="rounded-full px-4 text-xs font-medium cursor-pointer">
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm} className="rounded-full px-4 text-xs font-medium cursor-pointer bg-black text-white hover:bg-neutral-800 dark:bg-white dark:text-black dark:hover:bg-neutral-100">
            Save
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
