import { Position } from "@xyflow/react";

export type HandleType = "source" | "target"

export interface NodeHandle {
  id:string;
  type:HandleType;
  position:Position;
  style?:React.CSSProperties;
}

export interface BaseNodeProps {
  id?: string;
  title: string;
  description?:string;
  handles?:NodeHandle[];
  children?:React.ReactNode;
  className?: string;
}