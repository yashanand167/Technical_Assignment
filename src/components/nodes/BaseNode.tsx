import { Handle } from "@xyflow/react";
import type { BaseNodeProps } from "@/types/Nodes.type";

export function BaseNode({
  title,
  description,
  handles = [],
  children,
  className,
}: BaseNodeProps) {
  return (
    <div
      className={`
        relative
        rounded-xl
        border
        border-border
        bg-background/80
        p-4
        shadow-xl
        backdrop-blur-xl
        transition-all
        hover:border-foreground/20
        ${className || "w-[240px]"}
      `}
    >

      {handles.map((handle) => (

        <Handle
          key={handle.id}
          id={handle.id}
          type={handle.type}
          position={handle.position}
          style={handle.style}
          className="
            !h-3
            !w-3
            !border-2
            !border-background
            !bg-primary
          "
        />

      ))}
      <div className="mb-3">
        <h3
          className="
            text-sm
            font-semibold
            tracking-tight
          "
        >
          {title}
        </h3>

        {description && (
          <p
            className="
              mt-1
              text-xs
              text-muted-foreground
            "
          >
            {description}
          </p>
        )}
      </div>
      <div>
        {children}
      </div>
    </div>

  );
}