import { useCallback, useState } from "react"
import { useThemeToggle } from "./hooks/use-theme-toggle"
import {
  Sun,
  Moon,
  ArrowRight,
  History,
  Save,
  Layers,
} from "lucide-react"
import { motion, AnimatePresence } from "motion/react"
import {
  ReactFlow,
  Background,
  Controls,
  useReactFlow,
  type Node,
} from "@xyflow/react"
import "@xyflow/react/dist/style.css"

import { InputNode } from "./components/nodes/InputNode"
import { LLMNode } from "./components/nodes/llmNode"
import { TextNode } from "./components/nodes/TextNode"
import { OutputNode } from "./components/nodes/OutputNode"
import { useFlowStore } from "./store/flow-store"
import { Button } from "./components/ui/button"

import { Sidebar } from "./components/Sidebar"
import { SavedFlowsSidebar } from "./components/SavedFlowsSidebar"
import { ToastsContainer, type ToastMessage } from "./components/ToastsContainer"
import { SavePipelineDialog } from "./components/SavePipelineDialog"
import { ClearCanvasDialog } from "./components/ClearCanvasDialog"

const nodeTypes = {
  customInput: InputNode,
  llm: LLMNode,
  text: TextNode,
  customOutput: OutputNode,
}

function App() {
  const { toggleTheme, resolvedTheme } = useThemeToggle()
  const {
    nodes,
    edges,
    onNodesChange,
    onEdgesChange,
    onConnect,
    addNode,
    setNodes,
    setEdges,
    savedFlows,
    activeFlowId,
    saveFlow,
    loadFlow,
    updateFlow,
    deleteFlow,
    clearActiveFlow,
  } = useFlowStore();
  const { screenToFlowPosition } = useReactFlow();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isLeftSidebarOpen, setIsLeftSidebarOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Dialog State variables
  const [isSaveDialogOpen, setIsSaveDialogOpen] = useState(false);
  const [savePipelineName, setSavePipelineName] = useState("");
  const [shouldOverwrite, setShouldOverwrite] = useState(true);
  const [isClearDialogOpen, setIsClearDialogOpen] = useState(false);

  const addToast = useCallback((
    type: "warning" | "error" | "success",
    title: string,
    description?: string
  ) => {
    const id = `${Date.now()}`;
    setToasts((prev) => [...prev, { id, type, title, description }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 4000)
  }, [])

  const handleSaveTrigger = () => {
    if (nodes.length === 0) {
      addToast(
        "warning",
        "Empty Canvas",
        "Cannot save an empty pipeline. Drag components onto the workspace first."
      )
      return
    }

    if (activeFlowId) {
      const activeFlow = savedFlows.find((f) => f.id === activeFlowId)
      if (activeFlow) {
        const isIdentical =
          JSON.stringify(activeFlow.nodes) === JSON.stringify(nodes) &&
          JSON.stringify(activeFlow.edges) === JSON.stringify(edges)

        if (isIdentical) {
          addToast(
            "warning",
            "No Changes Detected",
            `The canvas has no changes since loading "${activeFlow.name}".`
          )
          return
        }

        setSavePipelineName(activeFlow.name)
        setShouldOverwrite(true)
      } else {
        setSavePipelineName("")
        setShouldOverwrite(false)
      }
    } else {
      setSavePipelineName("")
      setShouldOverwrite(false)
    }
    setIsSaveDialogOpen(true)
  }

  const handleConfirmSave = () => {
    const trimmedName = savePipelineName.trim()

    if (activeFlowId && shouldOverwrite) {
      const activeFlow = savedFlows.find((f) => f.id === activeFlowId)
      const targetName = trimmedName || (activeFlow ? activeFlow.name : "Pipeline")
      updateFlow(activeFlowId, targetName)
      addToast(
        "success",
        "Pipeline Updated",
        `"${targetName}" has been updated successfully.`
      )
    } else {
      const finalName = trimmedName || `Pipeline #${savedFlows.length + 1}`
      saveFlow(finalName)
      addToast(
        "success",
        "Pipeline Saved",
        `Saved workspace configuration as "${finalName}"`
      )
    }
    setIsSaveDialogOpen(false)
  }

  const handleLoad = (id: string) => {
    loadFlow(id)
    addToast("success", "Pipeline Loaded", "Workflow canvas state has been restored")
  }

  const handleDelete = (id: string, name: string) => {
    deleteFlow(id)
    addToast("warning", "Pipeline Deleted", `"${name}" removed from history`)
  }

  const handleNewPipelineTrigger = () => {
    if (nodes.length > 0 || edges.length > 0) {
      setIsClearDialogOpen(true)
    } else {
      handleConfirmClear()
    }
  }

  const handleConfirmClear = () => {
    setNodes([])
    setEdges([])
    clearActiveFlow()
    setIsClearDialogOpen(false)
    addToast("success", "Canvas Cleared", "Start building your new pipeline configuration!")
  }

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault()
    event.dataTransfer.dropEffect = "move"
  }, [])

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault()

      const type = event.dataTransfer.getData("application/reactflow")

      if (!type) return

      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      })

      const id = `${type}-${Date.now()}`
      const newNode: Node = {
        id,
        type,
        position,
        data: {},
      }

      addNode(newNode)
    },
    [screenToFlowPosition, addNode]
  )

  const handleSubmit = async () => {
    if (nodes.length === 0) {
      addToast("warning", "Create a workflow before submitting")
      return
    }
    if (nodes.length < 2) {
      addToast("warning", "Add more nodes to create a pipeline")
      return
    }
    if (edges.length === 0) {
      addToast("warning", "Connect nodes before submitting")
      return
    }

    const hasInput = nodes.some((n) => n.type === "customInput")
    if (!hasInput) {
      addToast("warning", "Pipeline requires an Input node")
      return
    }

    const hasOutput = nodes.some((n) => n.type === "customOutput")
    if (!hasOutput) {
      addToast("warning", "Pipeline requires an Output node")
      return
    }

    setIsSubmitting(true)
    try {
      const response = await fetch("http://localhost:8000/pipelines/parse", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ nodes, edges }),
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      const { num_nodes, num_edges, is_dag } = data

      addToast(
        "success",
        "Pipeline Analysis",
        `Nodes: ${num_nodes}\nEdges: ${num_edges}\nDAG: ${is_dag ? "Valid" : "Invalid"}`
      )
    } catch (error: any) {
      console.error("Submission failed:", error)
      addToast("error", "Submission Failed", error.message || String(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="w-screen h-screen bg-background text-foreground relative overflow-hidden transition-colors duration-300">
      {/* Left Components Sidebar Toggle (Mobile only) */}
      <div className="absolute top-4 left-4 z-50 md:hidden">
        <button
          onClick={() => setIsLeftSidebarOpen(!isLeftSidebarOpen)}
          className={`p-2 rounded-full border border-border/50 transition-all duration-200 cursor-pointer shadow-md active:scale-95 flex items-center justify-center size-9 ${isLeftSidebarOpen
              ? "bg-black text-white dark:bg-white dark:text-black border-transparent"
              : "bg-background text-foreground hover:bg-muted"
            }`}
          aria-label="Toggle Components Panel"
        >
          <Layers className="size-4" />
        </button>
      </div>

      <Sidebar
        isOpen={isLeftSidebarOpen}
        onClose={() => setIsLeftSidebarOpen(false)}
      />

      {/* Floating Action Header (top right) */}
      <div className="absolute top-4 right-4 z-50 flex items-center gap-3">
        <Button
          onClick={handleSubmit}
          disabled={isSubmitting}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          className="relative bg-black text-white hover:bg-neutral-800 dark:bg-white dark:text-black dark:hover:bg-neutral-100 transition-all duration-200 cursor-pointer shadow-md active:scale-95 px-4 h-9 rounded-full text-xs font-medium disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-1.5 overflow-hidden"
        >
          <motion.span layout className="inline-block font-medium">
            {isSubmitting ? "Submitting..." : (
              <>
                Submit<span className="hidden sm:inline"> Pipeline</span>
              </>
            )}
          </motion.span>
          <AnimatePresence>
            {isHovered && !isSubmitting && (
              <motion.span
                initial={{ width: 0, opacity: 0, x: 10 }}
                animate={{ width: "auto", opacity: 1, x: 0 }}
                exit={{ width: 0, opacity: 0, x: 10 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                className="flex items-center justify-center shrink-0 overflow-hidden"
              >
                <ArrowRight className="size-3.5" />
              </motion.span>
            )}
          </AnimatePresence>
        </Button>

        <Button
          onClick={handleSaveTrigger}
          className="bg-black text-white hover:bg-neutral-800 dark:bg-white dark:text-black dark:hover:bg-neutral-100 transition-all duration-200 cursor-pointer shadow-md active:scale-95 px-4 h-9 rounded-full text-xs font-medium flex items-center justify-center gap-1.5 overflow-hidden shadow-neutral-950/20 dark:shadow-black/40"
        >
          <Save className="size-3.5" />
          <span className="font-medium">Save</span>
        </Button>

        <button
          onClick={() => setIsHistoryOpen(!isHistoryOpen)}
          className={`p-2 rounded-full border border-border/50 transition-all duration-200 cursor-pointer shadow-md active:scale-95 flex items-center justify-center size-9 shrink-0 ${isHistoryOpen
              ? "bg-black text-white dark:bg-white dark:text-black border-transparent"
              : "bg-background text-foreground hover:bg-muted"
            }`}
          aria-label="Toggle Saved Pipelines"
        >
          <History className="size-4" />
        </button>

        <button
          onClick={toggleTheme}
          className="p-2 rounded-full border border-border/50 bg-black text-white hover:bg-neutral-800 dark:bg-white dark:text-black dark:hover:bg-neutral-100 transition-all duration-200 cursor-pointer shadow-md active:scale-95 flex items-center justify-center size-9 shrink-0 group"
          aria-label="Toggle Theme"
        >
          <Moon className="hidden dark:block size-4 transition-transform duration-300 group-hover:-rotate-12" />
          <Sun className="block dark:hidden size-4 transition-transform duration-300 group-hover:rotate-45" />
        </button>
      </div>

      <SavedFlowsSidebar
        isHistoryOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        savedFlows={savedFlows}
        activeFlowId={activeFlowId}
        handleLoad={handleLoad}
        handleDelete={handleDelete}
        handleNewPipeline={handleNewPipelineTrigger}
      />

      <div className="w-full h-full" onDragOver={onDragOver} onDrop={onDrop}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          nodeTypes={nodeTypes}
          colorMode={resolvedTheme as "light" | "dark"}
          fitView
        >
          <Background />
          <Controls orientation="horizontal" />
        </ReactFlow>
      </div>

      <ToastsContainer
        toasts={toasts}
        onCloseToast={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />

      <SavePipelineDialog
        isOpen={isSaveDialogOpen}
        onOpenChange={setIsSaveDialogOpen}
        activeFlowId={activeFlowId}
        savedFlowsCount={savedFlows.length}
        savePipelineName={savePipelineName}
        setSavePipelineName={setSavePipelineName}
        shouldOverwrite={shouldOverwrite}
        setShouldOverwrite={setShouldOverwrite}
        onConfirm={handleConfirmSave}
        onCancel={() => setIsSaveDialogOpen(false)}
      />

      <ClearCanvasDialog
        isOpen={isClearDialogOpen}
        onOpenChange={setIsClearDialogOpen}
        onConfirm={handleConfirmClear}
        onCancel={() => setIsClearDialogOpen(false)}
      />
    </div>
  )
}

export default App
