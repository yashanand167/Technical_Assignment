import { Position } from "@xyflow/react";
import { BaseNode } from "./BaseNode";

type Props = {
  id: string;
};

export function LLMNode({ id }: Props) {
  return (
    <BaseNode
      title="LLM"
      description="Large Language Model"
      handles={[
        {
          id: `${id}-system`,
          type: "target",
          position: Position.Left,
          style: {
            top: "35%",
          },
        },

        {
          id: `${id}-prompt`,
          type: "target",
          position: Position.Left,
          style: {
            top: "65%",
          },
        },

        {
          id: `${id}-response`,
          type: "source",
          position: Position.Right,
        },
      ]}

    >
      <div
        className="
          rounded-lg
          bg-muted
          p-3
          text-sm
          text-muted-foreground
        "
      >
        Connect prompt and system instructions
      </div>
    </BaseNode>

  );
}