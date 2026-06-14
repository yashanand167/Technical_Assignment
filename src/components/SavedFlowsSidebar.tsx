import { motion, AnimatePresence } from "motion/react"
import { History, X, FolderOpen, Plus, Trash2 } from "lucide-react"
import type { SavedFlow } from "../store/flow-store"

type Props = {
  isHistoryOpen: boolean
  onClose: () => void
  savedFlows: SavedFlow[]
  activeFlowId: string | null
  handleLoad: (id: string) => void
  handleDelete: (id: string, name: string) => void
  handleNewPipeline: () => void
}

export function SavedFlowsSidebar({
  isHistoryOpen,
  onClose,
  savedFlows,
  activeFlowId,
  handleLoad,
  handleDelete,
  handleNewPipeline,
}: Props) {
  return (
    <AnimatePresence>
      {isHistoryOpen && (
        <motion.div
          initial={{ x: 340, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 340, opacity: 0 }}
          transition={{ type: "spring", damping: 26, stiffness: 220 }}
          className="absolute top-16 right-4 bottom-4 z-40 w-[calc(100vw-32px)] sm:w-80 bg-card/95 border border-border/50 rounded-2xl shadow-xl flex flex-col overflow-hidden backdrop-blur-md"
        >
          <div className="px-4 py-3 border-b border-border/40 flex justify-between items-center shrink-0">
            <div>
              <h3 className="text-sm font-bold tracking-tight flex items-center gap-1.5">
                <History className="w-4 h-4 text-primary" />
                Saved Pipelines
              </h3>
              <p className="text-[10px] text-muted-foreground mt-0.5">
                Manage and restore saved canvas states
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-1 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            >
              <X className="size-4" />
            </button>
          </div>

          {/* Create New Pipeline Action */}
          <div className="px-3 pt-3 pb-2 border-b border-border/25 shrink-0">
            <button
              onClick={handleNewPipeline}
              className="w-full flex items-center justify-center gap-1.5 py-2 px-3 border border-dashed border-border/80 hover:border-foreground/30 bg-muted/40 hover:bg-muted rounded-xl transition-all text-xs font-semibold text-foreground cursor-pointer active:scale-[0.98]"
            >
              <Plus className="size-3.5" />
              New Blank Canvas
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-2.5">
            {savedFlows.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-48 text-center px-4">
                <FolderOpen className="size-8 text-muted-foreground/45 mb-2.5 stroke-[1.5]" />
                <span className="text-xs font-medium text-muted-foreground">
                  No saved pipelines
                </span>
                <span className="text-[10px] text-muted-foreground/60 mt-1 max-w-[180px]">
                  Click the Save button in the top right to store your current workspace
                </span>
              </div>
            ) : (
              <AnimatePresence initial={false}>
                {savedFlows.map((flow) => {
                  const isActive = flow.id === activeFlowId
                  return (
                    <motion.div
                      key={flow.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      layout
                    >
                      <div
                        onClick={() => handleLoad(flow.id)}
                        className={`cursor-pointer flex flex-col gap-2 p-3 border rounded-xl transition-all shadow-sm group relative ${
                          isActive
                            ? "border-green-500/30 bg-green-500/5 dark:bg-green-500/5 shadow-green-500/5"
                            : "border-border/50 bg-background hover:bg-muted hover:border-foreground/20"
                        }`}
                      >
                        <div className="flex justify-between items-start gap-2">
                          <div className="flex flex-col min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-semibold truncate text-foreground pr-2">
                                {flow.name}
                              </span>
                              {isActive && (
                                <span className="inline-flex items-center gap-1 text-[8px] font-bold text-green-500 uppercase tracking-wider bg-green-500/10 px-1.5 py-0.5 rounded-md shrink-0">
                                  <span className="size-1 rounded-full bg-green-500 animate-pulse" />
                                  Active
                                </span>
                              )}
                            </div>
                            <span className="text-[9px] text-muted-foreground mt-0.5">
                              {flow.timestamp}
                            </span>
                          </div>
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              handleDelete(flow.id, flow.name)
                            }}
                            className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 p-1 hover:bg-destructive/10 text-muted-foreground hover:text-destructive rounded-lg cursor-pointer size-6 flex items-center justify-center shrink-0"
                            aria-label="Delete saved pipeline"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </div>
                        <div className="flex justify-between items-center mt-1">
                          <span className="text-[9px] px-2 py-0.5 bg-muted-foreground/10 text-muted-foreground rounded-full font-medium">
                            {flow.nodes.length} nodes · {flow.edges.length} edges
                          </span>
                          <span className="text-[10px] text-primary font-medium flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                            Load
                            <FolderOpen className="size-3" />
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  )
                })}
              </AnimatePresence>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
