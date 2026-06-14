import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
    addEdge,
    applyNodeChanges,
    applyEdgeChanges,
    type Edge,
    type Node,
    type Connection,
    type OnNodesChange,
    type OnEdgesChange
} from "@xyflow/react";

export type SavedFlow = {
    id: string;
    name: string;
    nodes: Node[];
    edges: Edge[];
    timestamp: string;
};

type FlowStore = {
    nodes: Node[];
    edges: Edge[];
    setNodes: (nodes: Node[]) => void;
    setEdges: (edges: Edge[]) => void;
    onNodesChange: OnNodesChange;
    onEdgesChange: OnEdgesChange;
    onConnect: (connection: Connection) => void;
    addNode: (node: Node) => void;
    savedFlows: SavedFlow[];
    activeFlowId: string | null;
    saveFlow: (name: string) => void;
    loadFlow: (id: string) => void;
    updateFlow: (id: string, name?: string) => void;
    deleteFlow: (id: string) => void;
    clearActiveFlow: () => void;
};

export const useFlowStore = create<FlowStore>()(
    persist(
        (set) => ({
            nodes: [],
            edges: [],
            savedFlows: [],
            activeFlowId: null,
            setNodes: (nodes) => set({ nodes }),
            setEdges: (edges) => set({ edges }),
            onNodesChange: (changes) =>
                set((state) => ({
                    nodes: applyNodeChanges(changes, state.nodes),
                })),
            onEdgesChange: (changes) =>
                set((state) => ({
                    edges: applyEdgeChanges(changes, state.edges),
                })),
            onConnect: (connection) =>
                set((state) => ({
                    edges: addEdge(
                        connection,
                        state.edges
                    )
                })),
            addNode: (node) =>
                set((state) => ({
                    nodes: [
                        ...state.nodes,
                        node
                    ]
                })),
            saveFlow: (name) =>
                set((state) => {
                    const id = `flow-${Date.now()}`;
                    const timestamp = new Date().toLocaleString("en-US", {
                        hour: "2-digit",
                        minute: "2-digit",
                        second: "2-digit",
                        month: "short",
                        day: "numeric",
                    });
                    const newSaved: SavedFlow = {
                        id,
                        name: name.trim() || `Pipeline #${state.savedFlows.length + 1}`,
                        nodes: state.nodes,
                        edges: state.edges,
                        timestamp,
                    };
                    return {
                        savedFlows: [...state.savedFlows, newSaved],
                        activeFlowId: id,
                    };
                }),
            loadFlow: (id) =>
                set((state) => {
                    const target = state.savedFlows.find((f) => f.id === id);
                    if (!target) return {};
                    return {
                        nodes: target.nodes,
                        edges: target.edges,
                        activeFlowId: id,
                    };
                }),
            updateFlow: (id, name) =>
                set((state) => {
                    const timestamp = new Date().toLocaleString("en-US", {
                        hour: "2-digit",
                        minute: "2-digit",
                        second: "2-digit",
                        month: "short",
                        day: "numeric",
                    });
                    const updatedFlows = state.savedFlows.map((f) => {
                        if (f.id === id) {
                            return {
                                ...f,
                                name: name && name.trim() ? name.trim() : f.name,
                                nodes: state.nodes,
                                edges: state.edges,
                                timestamp,
                            };
                        }
                        return f;
                    });
                    return {
                        savedFlows: updatedFlows,
                    };
                }),
            deleteFlow: (id) =>
                set((state) => ({
                    savedFlows: state.savedFlows.filter((f) => f.id !== id),
                    activeFlowId: state.activeFlowId === id ? null : state.activeFlowId,
                })),
            clearActiveFlow: () =>
                set({ activeFlowId: null }),
        }),
        {
            name: "flow-state",
        }
    )
);