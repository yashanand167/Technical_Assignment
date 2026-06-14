import { useMemo, useCallback, useEffect } from "react";
import { Position } from "@xyflow/react";
import { BaseNode } from "./BaseNode";
import { useFlowStore } from "../../store/flow-store";

type Props = {
    id: string;
};

export function TextNode({ id }: Props) {
    const text = useFlowStore((s) => s.nodes.find(n => n.id === id)?.data?.text as string | undefined) ?? "{{input}}";

    const setText = useCallback((newText: string) => {
        useFlowStore.setState((state) => ({
            nodes: state.nodes.map((n) =>
                n.id === id ? { ...n, data: { ...n.data, text: newText } } : n
            ),
        }));
    }, [id]);

    const variables = useMemo(() => {
        const matches = [...text.matchAll(/{{\s*([a-zA-Z_$][a-zA-Z0-9_$]*)\s*}}/g)];
        return [...new Set(matches.map(match => match[1]))];
    }, [text]);

    useEffect(() => {
        const validHandleIds = new Set(variables.map(v => `${id}-${v}`));
        const currentEdges = useFlowStore.getState().edges;
        const updatedEdges = currentEdges.filter(edge => {
            if (edge.target === id && edge.targetHandle) {
                return validHandleIds.has(edge.targetHandle);
            }
            return true;
        });

        if (updatedEdges.length !== currentEdges.length) {
            useFlowStore.getState().setEdges(updatedEdges);
        }
    }, [variables, id]);

    return (
        <BaseNode
            title="Text"
            className="w-auto min-w-[200px] max-w-[400px]"
            handles={[
                ...variables.map((variable, index) => ({
                    id: `${id}-${variable}`,
                    type: "target" as const,
                    position: Position.Left,
                    style: {
                        top: `${((index + 1) * 100) / (variables.length + 1)}%`
                    }
                })),

                {
                    id: `${id}-output`,
                    type: "source",
                    position: Position.Right
                }
            ]}
        >
            <div className="relative w-full rounded-lg border border-border bg-background transition-all focus-within:border-foreground/30">
                <div className="invisible whitespace-pre-wrap break-words px-2.5 py-2 text-sm min-h-[60px] pointer-events-none select-none">
                    {text + (text.endsWith("\n") ? " " : "")}
                </div>
                <textarea
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    className="absolute inset-0 w-full h-full resize-none bg-transparent px-2.5 py-2 text-sm outline-none border-none"
                    placeholder="Type {{variable}}"
                />
            </div>
        </BaseNode>
    );
}