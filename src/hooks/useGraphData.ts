import { useMemo } from 'react';
import type { GraphNode, GraphEdge, Paper } from '../types/graph';
import nodesData from '../../data/nodes.json';
import edgesData from '../../data/edges.json';
import papersData from '../../data/papers.json';

interface GraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
  papers: Paper[];
  paperIndex: Map<string, Paper>;
}

export function useGraphData(): GraphData {
  return useMemo(() => {
    const nodes = nodesData as GraphNode[];
    const edges = edgesData as GraphEdge[];
    const papers = papersData as Paper[];
    const paperIndex = new Map(papers.map(p => [p.id, p]));
    return { nodes, edges, papers, paperIndex };
  }, []);
}
