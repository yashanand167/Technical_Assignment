import { useState } from "react";
import { Position } from "@xyflow/react";
import { BaseNode } from "./BaseNode";

type Props = {
  id: string;
  data?: {
    inputName?: string;
    inputType?: string;
  };
};

export function InputNode({ id, data }: Props) {
  const [name, setName] = useState(
    data?.inputName ?? id.replace("customInput-", "input_")
  );
  const [type, setType] = useState(
    data?.inputType ?? "Text"
  );

  return (
    <BaseNode
      id={id}
      title="Input"
      handles={[
        {
          id: `${id}-value`,
          type: "source",
          position: Position.Right
        }
      ]}
    >

      <div className="space-y-3">
        <div className="space-y-1">

          <label className="text-xs text-muted-foreground">
            Name
          </label>

          <input
            value={name}
            onChange={(e)=>
              setName(e.target.value)
            }
            className="
              w-full
              rounded-md
              border
              bg-background
              px-2
              py-1
              text-sm
            "
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs text-muted-foreground">
            Type
          </label>


          <select
            value={type}
            onChange={(e)=>
              setType(e.target.value)
            }
            className="
              w-full
              rounded-md
              border
              bg-background
              px-2
              py-1
              text-sm
            "

          >

            <option>
              Text
            </option>

            <option>
              File
            </option>

          </select>
        </div>
      </div>
    </BaseNode>
  );
}