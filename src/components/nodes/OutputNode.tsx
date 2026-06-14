import { useState } from "react";
import { Position } from "@xyflow/react";
import { BaseNode } from "./BaseNode";

type Props = {
    id: string;
    data?: {
        outputName?: string;
        outputType?: string;
    };
};

export function OutputNode({
    id,
    data
}: Props) {


    const [name, setName] = useState(
        data?.outputName ??
        id.replace(
            "customOutput-",
            "output_"
        )
    );


    const [type, setType] = useState(
        data?.outputType ?? "Text"
    );
    return (
        <BaseNode
            title="Output"
            handles={[
                {
                    id: `${id}-value`,
                    type: "target",
                    position: Position.Left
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
                        onChange={(e) =>
                            setName(e.target.value)
                        }
                        className="w-full rounded-md border bg-background px-2 py-1 text-sm"
                    />
                </div>
                <div className="space-y-1">
                    <label className="text-xs text-muted-foreground">
                        Type
                    </label>
                    <select
                        value={type}
                        onChange={(e) =>
                            setType(e.target.value)
                        }
                        className="w-full rounded-md border bg-background px-2 py-1 text-sm"

                    >
                        <option>
                            Text
                        </option>

                        <option>
                            Image
                        </option>
                    </select>
                </div>
            </div>
        </BaseNode>
    )
}