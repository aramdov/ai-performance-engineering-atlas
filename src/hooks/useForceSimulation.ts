import { useEffect, useRef, useCallback } from 'react';
import * as d3 from 'd3';
import type { SimNode, GraphNode, GraphEdge, ClusterName } from '../types/graph';

const CLUSTER_POSITIONS: Record<ClusterName, { x: number; y: number }> = {
  memory:       { x: 0.14, y: 0.18 },
  foundational: { x: 0.50, y: 0.14 },
  parallelism:  { x: 0.86, y: 0.18 },
  quantization: { x: 0.12, y: 0.50 },
  kernel:       { x: 0.50, y: 0.50 },
  inference:    { x: 0.88, y: 0.50 },
  data_io:      { x: 0.16, y: 0.84 },
  systems:      { x: 0.50, y: 0.86 },
  infra:        { x: 0.84, y: 0.84 },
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

    const spreadW = Math.max(width * 1.45, 1650);
    const spreadH = Math.max(height * 1.45, 1050);
    const offsetX = (width - spreadW) / 2;
    const offsetY = (height - spreadH) / 2;

    // Initialize sim nodes with positions near cluster centers in expanded layout space
    const simNodes: SimNode[] = nodes.map(n => {
      const center = CLUSTER_POSITIONS[n.cluster] || { x: 0.5, y: 0.5 };
      return {
        ...n,
        x: offsetX + center.x * spreadW + (Math.random() - 0.5) * 140,
        y: offsetY + center.y * spreadH + (Math.random() - 0.5) * 140,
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
          const targetX = offsetX + c.x * spreadW;
          const targetY = offsetY + c.y * spreadH;
          node.vx += (targetX - node.x) * 0.18 * alpha;
          node.vy += (targetY - node.y) * 0.18 * alpha;
        }
      }
    }

    const simulation = d3.forceSimulation<SimNode>(simNodes)
      .force('link', d3.forceLink(simEdges)
        .id((d: d3.SimulationNodeDatum) => (d as SimNode).id)
        .distance(88)
        .strength(0.24))
      .force('charge', d3.forceManyBody().strength(-260))
      .force('center', d3.forceCenter(width / 2, height / 2).strength(0.015))
      .force('collision', d3.forceCollide(32))
      .force('cluster', clusterForce)
      .force('x', d3.forceX(width / 2).strength(0.008))
      .force('y', d3.forceY(height / 2).strength(0.008))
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
