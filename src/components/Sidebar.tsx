import * as React from "react"
import { motion, AnimatePresence } from "motion/react"
import { Layers, LogIn, Brain, Type, LogOut, X } from "lucide-react"

type Props = {
  isOpen: boolean
  onClose: () => void
}

export function Sidebar({ isOpen, onClose }: Props) {
  const onDragStart = (event: React.DragEvent, nodeType: string) => {
    event.dataTransfer.setData("application/reactflow", nodeType)
    event.dataTransfer.effectAllowed = "move"
  }

  const nodeTemplates = [
    { type: "customInput", label: "Input Node", desc: "Configurable text/file inputs", icon: LogIn },
    { type: "llm", label: "LLM Node", desc: "OpenAI GPT-4o logic", icon: Brain },
    { type: "text", label: "Text Node", desc: "Text formatting & templates", icon: Type },
    { type: "customOutput", label: "Output Node", desc: "Result display terminal", icon: LogOut },
  ]

  const content = (
    <div className="w-full h-full flex flex-col">
      <div className="px-4 py-3 border-b border-border/40 flex justify-between items-center shrink-0">
        <h3 className="text-sm font-bold tracking-tight flex items-center gap-1.5">
          <Layers className="w-4 h-4 text-primary" />
          Drag Components
        </h3>
        <button
          onClick={onClose}
          className="p-1 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer md:hidden size-6 flex items-center justify-center"
        >
          <X className="size-4" />
        </button>
      </div>

      <div className="p-3 flex flex-col gap-2.5 overflow-y-auto">
        {nodeTemplates.map((node) => {
          const Icon = node.icon
          return (
            <div
              key={node.type}
              onDragStart={(e) => onDragStart(e, node.type)}
              draggable
              className="flex items-center gap-3.5 p-2.5 border border-border/50 bg-background hover:bg-muted hover:border-foreground/20 rounded-xl cursor-grab transition-all shadow-sm active:cursor-grabbing hover:scale-[1.01]"
            >
              <div className="p-2 bg-primary/10 rounded-lg text-primary shrink-0">
                <Icon className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-semibold">{node.label}</span>
                <span className="text-[9px] text-muted-foreground leading-normal">{node.desc}</span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop Sidebar (always visible) */}
      <div className="hidden md:flex absolute top-4 left-4 z-40 w-72 bg-card/95 border border-border/50 rounded-2xl shadow-xl flex-col overflow-hidden backdrop-blur-md">
        {content}
      </div>

      {/* Mobile Sidebar (animated toggle drawer) */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ x: -300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -300, opacity: 0 }}
            transition={{ type: "spring", damping: 26, stiffness: 220 }}
            className="md:hidden absolute top-16 left-4 bottom-4 z-40 w-[calc(100vw-32px)] sm:w-72 bg-card/95 border border-border/50 rounded-2xl shadow-xl flex flex-col overflow-hidden backdrop-blur-md"
          >
            {content}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
