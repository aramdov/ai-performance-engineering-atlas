import type { ClusterName, ColorCategory, EdgeType, Era, NodeShape } from '../types/graph';

export const CLUSTER_COLORS: Record<ClusterName, string> = {
  memory: '#619fff',
  parallelism: '#b190ff',
  quantization: '#f683c4',
  kernel: '#55dc98',
  inference: '#ff9058',
  systems: '#50d7f6',
  foundational: '#f5ca59',
  data_io: '#ff727c',
  infra: '#59dbc6',
};

export const CLUSTER_LABELS: Record<ClusterName, string> = {
  memory: 'Memory & Attention',
  parallelism: 'Parallelism & Comms',
  quantization: 'Quantization',
  kernel: 'Kernels & Compilers',
  inference: 'Inference & Serving',
  systems: 'Frameworks & Engines',
  foundational: 'Foundational',
  data_io: 'Data & Host I/O',
  infra: 'Profiling & Infra',
};

export const DOMAINS: Record<ColorCategory, string> = {
  memory: 'Memory', parallelism: 'Parallelism', quantization: 'Quantization',
  scheduling: 'Scheduling', kernel: 'Kernels', system: 'Systems',
  emerging: 'Emerging', foundational: 'Foundational', data_io: 'Data & Host I/O', infra: 'Profiling & Infra',
};

export const RELATIONS: Record<EdgeType, [string, string]> = {
  enables: ['Enables', 'Enabled by'],
  prerequisite: ['Prerequisite for', 'Requires'],
  composable: ['Composes with', 'Composes with'],
  subsumes: ['Subsumes', 'Subsumed by'],
  conflicts: ['Conflicts with', 'Conflicts with'],
};

export const EDGE_COLORS: Record<EdgeType, string> = {
  enables: '#62dda1', prerequisite: '#79b1ff', composable: '#ffce6a',
  subsumes: '#bf9aff', conflicts: '#ff7a82',
};

export const SHAPES: Record<NodeShape, string> = {
  hexagon: 'Technique', circle: 'Concept', square: 'Hardware constraint', pentagon: 'Open problem',
};

export const ERAS: Record<Era, string> = {
  pre2020: 'Pre-2020', '2020-2022': '2020–2022', '2023-2024': '2023–2024', '2025+': '2025+',
};
