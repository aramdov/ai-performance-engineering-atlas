import type { ColorCategory, EdgeType, ClusterName } from '../types/graph';

export const NODE_COLORS: Record<ColorCategory, string> = {
  memory: '#f59e0b',
  parallelism: '#3b82f6',
  quantization: '#a855f7',
  scheduling: '#eab308',
  kernel: '#10b981',
  system: '#06b6d4',
  emerging: '#ef4444',
  foundational: '#e2e8f0',
};

export const EDGE_COLORS: Record<EdgeType, string> = {
  enables: '#4ade80',
  conflicts: '#f87171',
  prerequisite: '#60a5fa',
  subsumes: '#c084fc',
  composable: '#fbbf24',
};

export const CLUSTER_COLORS: Record<ClusterName, string> = {
  memory: '#f59e0b',
  parallelism: '#3b82f6',
  quantization: '#a855f7',
  kernel: '#10b981',
  inference: '#eab308',
  systems: '#06b6d4',
  foundational: '#e2e8f0',
};
