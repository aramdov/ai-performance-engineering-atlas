import { useEffect, useRef, useCallback } from 'react';
import * as d3 from 'd3';
import type { SimNode, GraphNode, GraphEdge, ClusterName } from '../types/graph';

const CLUSTER_POSITIONS: Record<ClusterName, { x: number; y: number }> = {
  memory:       { x: 0.2,  y: 0.25 },
  parallelism:  { x: 0.75, y: 0.22 },
  quantization: { x: 0.2,  y: 0.72 },
  kernel:       { x: 0.5,  y: 0.5  },
  inference:    { x: 0.75, y: 0.72 },
  systems:      { x: 0.5,  y: 0.82 },
  foundational: { x: 0.5,  y: 0.18 },
};

export { CLUSTER_POSITIONS };

interface UseForceSimulationProps {
  nodes: GraphNode[];
  edges: GraphEdge[];
  width: number;
  height: number;
  onTick: (simNodes: SimNode[]) => void;
}

export function useForceSimulation({
  nodes,
  edges,
  width,
  height,
  onTick,
}: UseForceSimulationProps) {
  const simulationRef = useRef<d3.Simulation<SimNode, undefined> | null>(null);
  const simNodesRef = useRef<SimNode[]>([]);

  useEffect(() => {
    if (!nodes.length || !width || !height) return;

    // Initialize sim nodes with positions near cluster centers
    const simNodes: SimNode[] = nodes.map(n => {
      const center = CLUSTER_POSITIONS[n.cluster] || { x: 0.5, y: 0.5 };
      return {
        ...n,
        x: center.x * width + (Math.random() - 0.5) * 120,
        y: center.y * height + (Math.random() - 0.5) * 120,
        vx: 0,
        vy: 0,
      };
    });

    simNodesRef.current = simNodes;

    // Build edges referencing sim nodes by id
    const simEdges = edges.map(e => ({ ...e }));

    // Custom cluster gravity force
    function clusterForce(alpha: number) {
      for (const node of simNodes) {
        const c = CLUSTER_POSITIONS[node.cluster];
        if (c) {
          node.vx! += (c.x * width - node.x) * 0.15 * alpha;
          node.vy! += (c.y * height - node.y) * 0.15 * alpha;
        }
      }
    }

    const simulation = d3.forceSimulation<SimNode>(simNodes)
      .force('link', d3.forceLink(simEdges)
        .id((d: d3.SimulationNodeDatum) => (d as SimNode).id)
        .distance(80)
        .strength(0.3))
      .force('charge', d3.forceManyBody().strength(-220))
      .force('center', d3.forceCenter(width / 2, height / 2).strength(0.02))
      .force('collision', d3.forceCollide(28))
      .force('cluster', clusterForce)
      .force('x', d3.forceX(width / 2).strength(0.01))
      .force('y', d3.forceY(height / 2).strength(0.01))
      .on('tick', () => onTick(simNodes));

    simulationRef.current = simulation;

    return () => {
      simulation.stop();
    };
  }, [nodes, edges, width, height, onTick]);

  const reheat = useCallback(() => {
    simulationRef.current?.alpha(0.3).restart();
  }, []);

  const dragHandlers = useCallback(() => ({
    start: (event: d3.D3DragEvent<Element, SimNode, SimNode>, d: SimNode) => {
      if (!event.active) simulationRef.current?.alphaTarget(0.3).restart();
      d.fx = d.x;
      d.fy = d.y;
    },
    drag: (event: d3.D3DragEvent<Element, SimNode, SimNode>, d: SimNode) => {
      d.fx = event.x;
      d.fy = event.y;
    },
    end: (event: d3.D3DragEvent<Element, SimNode, SimNode>, d: SimNode) => {
      if (!event.active) simulationRef.current?.alphaTarget(0);
      d.fx = null;
      d.fy = null;
    },
  }), []);

  return {
    simulationRef,
    simNodesRef,
    reheat,
    dragHandlers,
  };
}
