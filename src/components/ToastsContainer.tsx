import { motion, AnimatePresence } from "motion/react"
import { AlertTriangle, XCircle, CheckCircle2, X } from "lucide-react"

export type ToastMessage = {
  id: string
  type: "warning" | "error" | "success"
  title: string
  description?: string
}

type Props = {
  toasts: ToastMessage[]
  onCloseToast: (id: string) => void
}

export function ToastsContainer({ toasts, onCloseToast }: Props) {
  return (
    <div className="fixed bottom-4 right-4 md:left-4 md:right-auto z-[9999] flex flex-col gap-2 pointer-events-none max-w-sm w-full">
      <AnimatePresence>
        {toasts.map((toast) => {
          let textColor = ""
          let iconColor = ""
          let borderColor = ""
          let leftBorderColor = ""
          let Icon: any = null

          if (toast.type === "warning") {
            textColor = "text-amber-400"
            iconColor = "text-amber-400"
            borderColor = "border-amber-500/10"
            leftBorderColor = "border-l-amber-500"
            Icon = AlertTriangle
          } else if (toast.type === "error") {
            textColor = "text-red-400"
            iconColor = "text-red-400"
            borderColor = "border-red-500/10"
            leftBorderColor = "border-l-red-500"
            Icon = XCircle
          } else if (toast.type === "success") {
            textColor = "text-green-400"
            iconColor = "text-green-400"
            borderColor = "border-green-500/10"
            leftBorderColor = "border-l-green-500"
            Icon = CheckCircle2
          }

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.15 } }}
              layout
              className={`pointer-events-auto w-full flex items-center gap-3 p-4 rounded-xl border border-l-4 shadow-xl bg-gradient-to-br from-neutral-950 to-neutral-900 ${borderColor} ${leftBorderColor}`}
            >
              <div className={`shrink-0 ${iconColor} flex items-center`}>
                <Icon className="size-4.5" />
              </div>
              <div className="flex flex-col gap-0.5">
                <span className={`text-xs font-medium ${textColor}`}>
                  {toast.title}
                </span>
                {toast.description && (
                  <span className="text-[10px] text-neutral-300 leading-normal whitespace-pre-wrap font-normal">
                    {toast.description}
                  </span>
                )}
              </div>
              <button
                onClick={() => onCloseToast(toast.id)}
                className="ml-auto text-neutral-400 hover:text-white transition-colors shrink-0 font-medium"
              >
                <X className="size-3.5" />
              </button>
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}
