export type NodeShape = 'hexagon' | 'circle' | 'square' | 'pentagon';

export type ColorCategory =
  | 'memory'
  | 'parallelism'
  | 'quantization'
  | 'scheduling'
  | 'kernel'
  | 'system'
  | 'emerging'
  | 'foundational'
  | 'data_io'
  | 'infra';

export type Era = 'pre2020' | '2020-2022' | '2023-2024' | '2025+';

export type EdgeType =
  | 'enables'
  | 'conflicts'
  | 'prerequisite'
  | 'subsumes'
  | 'composable';

export type ClusterName =
  | 'memory'
  | 'parallelism'
  | 'quantization'
  | 'kernel'
  | 'inference'
  | 'systems'
  | 'foundational'
  | 'data_io'
  | 'infra';

export interface GraphNode {
  id: string;
  label: string;
  shape: NodeShape;
  color: ColorCategory;
  cluster: ClusterName;
  era: Era;
  description: string;
  keyInsight?: string;
  paperIds?: string[];
}

export interface GraphEdge {
  source: string;
  target: string;
  type: EdgeType;
  note?: string;
}

export interface Paper {
  id: string;
  title: string;
  authors: string;
  year: number;
  venue?: string;
  doi?: string;
  arxiv?: string;
  url?: string;
  oneLiner: string;
}

// D3 simulation types (nodes get x/y/vx/vy at runtime)
export interface SimNode extends GraphNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  fx?: number | null;
  fy?: number | null;
  hidden?: boolean;
}

export interface SimEdge {
  source: SimNode;
  target: SimNode;
  type: EdgeType;
  note?: string;
}
