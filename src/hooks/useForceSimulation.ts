import { useMemo } from 'react';
import { extent, forceCollide, forceLink, forceManyBody, forceSimulation, forceX, forceY } from 'd3';
import type { ClusterName, GraphEdge, GraphNode } from '../types/graph';

const landscape: Record<ClusterName, [number, number]> = {
  memory: [205, 133], foundational: [530, 84], parallelism: [882, 141],
  inference: [144, 384], systems: [437, 318], kernel: [777, 379],
  quantization: [347, 568], data_io: [599, 549], infra: [986, 518],
};

const portrait: typeof landscape = {
  memory: [131, 141], foundational: [391, 118], parallelism: [405, 363],
  inference: [115, 414], systems: [267, 559], kernel: [416, 765],
  quantization: [130, 736], data_io: [165, 968], infra: [427, 1000],
};

export interface Point { x: number; y: number }
export interface Vertex extends GraphNode, Point { degree: number; radius: number }
export interface Size { width: number; height: number }

// Run the forces once in world coordinates. Resizing the viewport only changes the projection.
function settle(nodes: GraphNode[], edges: GraphEdge[], tall: boolean) {
  const centers = tall ? portrait : landscape;
  const degree = new Map<string, number>();
  for (const { source, target } of edges) {
    for (const id of [source, target]) degree.set(id, (degree.get(id) ?? 0) + 1);
  }
  const points = nodes.map((n, i) => {
    const [x, y] = centers[n.cluster];
    const count = degree.get(n.id) ?? 0;
    const theta = i * 2.39996;
    return { ...n, degree: count, radius: 3 + Math.min(count, 14) * .82,
      x: x + 86 * Math.cos(theta), y: y + 86 * Math.sin(theta) };
  });
  const index = new Map(points.map(p => [p.id, p]));
  const links = edges.map(e => ({ source: index.get(e.source)!, target: index.get(e.target)! }));
  forceSimulation(points).stop()
    .force('link', forceLink<Vertex, typeof links[number]>(links).distance(68)
      .strength(l => l.source.cluster === l.target.cluster ? .32 : .016))
    .force('charge', forceManyBody().strength(-145).distanceMax(250))
    .force('x', forceX<Vertex>(p => centers[p.cluster][0]).strength(.14))
    .force('y', forceY<Vertex>(p => centers[p.cluster][1]).strength(.19))
    .force('collision', forceCollide<Vertex>(p => 13 + p.radius).iterations(2))
    .tick(160);
  return points;
}

export function useForceSimulation(nodes: GraphNode[], edges: GraphEdge[], { width, height }: Size) {
  const tall = height > width * 1.2;
  const points = useMemo(() => settle(nodes, edges, tall), [nodes, edges, tall]);
  return useMemo(() => {
    const [x0, x1] = extent(points, p => p.x) as [number, number];
    const [y0, y1] = extent(points, p => p.y) as [number, number];
    const padX = Math.min(width * .075, 88);
    const padY = Math.min(height * .07, 64);
    const scale = Math.min(1.35, Math.max(.58, Math.sqrt(width * height / 648000)));
    return points.map(p => ({
      ...p, x: padX + (p.x - x0) / (x1 - x0) * (width - 2 * padX),
      y: padY + (p.y - y0) / (y1 - y0) * (height - 2 * padY),
      radius: p.radius * scale,
    }));
  }, [points, width, height]);
}

// Give each first-degree connection its own spoke when reading a node.
export function neighborhood(points: Vertex[], id: string, edges: GraphEdge[], size: Size) {
  const ids = edges.flatMap(e => e.source === id ? [e.target] : e.target === id ? [e.source] : []);
  const cx = size.width / 2;
  const cy = size.height / 2;
  const count = ids.length;
  const spread = Math.min(.83, .48 + count * .03);
  const rx = Math.min(cx * spread, 330);
  const ry = Math.min(cy * spread, 265);
  return points.map(p => {
    if (p.id === id) return { ...p, x: cx, y: cy, radius: 15 };
    const i = ids.indexOf(p.id);
    if (i < 0) return p;
    const angle = (i + .5) * 2 * Math.PI / count - Math.PI / 2;
    return { ...p, x: cx + rx * Math.cos(angle), y: cy + ry * Math.sin(angle), radius: Math.max(7, p.radius) };
  });
}
