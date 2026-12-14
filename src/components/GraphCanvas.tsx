import { useRef, useState, useEffect, useCallback } from 'react';
import * as d3 from 'd3';
import type { GraphNode, GraphEdge, SimNode, NodeShape, Era, ClusterName, EdgeType } from '../types/graph';
import { useForceSimulation } from '../hooks/useForceSimulation';
import { NODE_COLORS, EDGE_COLORS, CLUSTER_COLORS, CLUSTER_LABELS } from '../constants/colors';

interface GraphCanvasProps {
  nodes: GraphNode[];
  edges: GraphEdge[];
  selectedNodeId: string | null;
  filterEra: Era | 'all';
  filterCluster: ClusterName | 'all';
  resetViewCounter: number;
  onNodeSelect: (nodeId: string | null) => void;
}

const NODE_RADIUS = 14;

const ERA_COLORS: Record<Era, string> = {
  'pre2020': '#555',
  '2020-2022': '#777',
  '2023-2024': '#aaa',
  '2025+': '#38bdf8',
};

function shapePath(shape: NodeShape, r: number): string | null {
  if (shape === 'hexagon') {
    const pts = Array.from({ length: 6 }, (_, i) => {
      const a = (Math.PI / 3) * i - Math.PI / 6;
      return `${r * Math.cos(a)},${r * Math.sin(a)}`;
    });
    return `M${pts.join('L')}Z`;
  }
  if (shape === 'square') {
    return `M${-r},${-r}L${r},${-r}L${r},${r}L${-r},${r}Z`;
  }
  if (shape === 'pentagon') {
    const pts = Array.from({ length: 5 }, (_, i) => {
      const a = (2 * Math.PI / 5) * i - Math.PI / 2;
      return `${r * Math.cos(a)},${r * Math.sin(a)}`;
    });
    return `M${pts.join('L')}Z`;
  }
  return null; // circle
}

function hullPoints(nodePositions: { x: number; y: number }[], padding: number): [number, number][] | null {
  if (nodePositions.length < 2) return null;

  const pts: [number, number][] = [];
  for (const n of nodePositions) {
    // Add points around each node to create padding
    for (let a = 0; a < 2 * Math.PI; a += Math.PI / 4) {
      pts.push([n.x + padding * Math.cos(a), n.y + padding * Math.sin(a)]);
    }
  }
  return d3.polygonHull(pts);
}

export function GraphCanvas({
  nodes,
  edges,
  selectedNodeId,
  filterEra,
  filterCluster,
  resetViewCounter,
  onNodeSelect,
}: GraphCanvasProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);

  // Store refs for D3 selections and zoom behavior so effects can access them
  const gRef = useRef<d3.Selection<SVGGElement, unknown, null, undefined> | null>(null);
  const zoomRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null);

  // Measure container
  useEffect(() => {
    const parent = svgRef.current?.parentElement;
    if (!parent) return;

    const ro = new ResizeObserver(entries => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        setDimensions({ width, height });
      }
    });
    ro.observe(parent);
    return () => ro.disconnect();
  }, []);

  // Tick handler: update positions via D3
  const onTick = useCallback((_simNodes: SimNode[]) => {
    const g = gRef.current;
    if (!g) return;

    // Update edges
    g.selectAll<SVGLineElement, { source: SimNode; target: SimNode }>('.edge-line')
      .attr('x1', d => d.source.x)
      .attr('y1', d => d.source.y)
      .attr('x2', d => d.target.x)
      .attr('y2', d => d.target.y);

    // Update node groups
    g.selectAll<SVGGElement, SimNode>('.node-group')
      .attr('transform', d => `translate(${d.x},${d.y})`);

    // Update hulls
    const clusterMap = new Map<ClusterName, { x: number; y: number }[]>();
    for (const n of _simNodes) {
      if (n.hidden) continue;
      if (!clusterMap.has(n.cluster)) clusterMap.set(n.cluster, []);
      clusterMap.get(n.cluster)!.push({ x: n.x, y: n.y });
    }

    g.selectAll<SVGPathElement, ClusterName>('.cluster-hull')
      .attr('d', cluster => {
        const positions = clusterMap.get(cluster);
        if (!positions) return '';
        const hull = hullPoints(positions, 40);
        if (!hull) return '';
        return `M${hull.map(p => p.join(',')).join('L')}Z`;
      });

    // Update cluster labels
    g.selectAll<SVGTextElement, ClusterName>('.cluster-label')
      .attr('x', cluster => {
        const positions = clusterMap.get(cluster);
        if (!positions || positions.length === 0) return 0;
        return d3.mean(positions, p => p.x) ?? 0;
      })
      .attr('y', cluster => {
        const positions = clusterMap.get(cluster);
        if (!positions || positions.length === 0) return 0;
        return (d3.min(positions, p => p.y) ?? 0) - 50;
      });
  }, []);

  const { simNodesRef, dragHandlers } = useForceSimulation({
    nodes, edges, width: dimensions.width, height: dimensions.height, onTick,
  });

  // Track whether SVG has been initialized
  const initializedRef = useRef(false);
  // Store onNodeSelect in a ref to avoid recreating SVG when callback identity changes
  const onNodeSelectRef = useRef(onNodeSelect);
  onNodeSelectRef.current = onNodeSelect;

  // Main D3 setup effect — runs once when nodes/edges are available and dimensions are known.
  // Does NOT re-run on dimension changes (that would destroy the settled layout).
  useEffect(() => {
    if (!svgRef.current || !dimensions.width || !dimensions.height) return;
    if (!nodes.length || !simNodesRef.current.length) return;
    if (initializedRef.current) return;
    initializedRef.current = true;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    // --- Defs ---
    const defs = svg.append('defs');

    // Arrowhead markers per edge type
    const edgeTypes: EdgeType[] = ['enables', 'conflicts', 'prerequisite', 'subsumes', 'composable'];
    for (const et of edgeTypes) {
      defs.append('marker')
        .attr('id', `arrow-${et}`)
        .attr('viewBox', '0 -5 10 10')
        .attr('refX', 22)
        .attr('refY', 0)
        .attr('markerWidth', 6)
        .attr('markerHeight', 6)
        .attr('orient', 'auto')
        .append('path')
        .attr('d', 'M0,-4L10,0L0,4')
        .attr('fill', EDGE_COLORS[et])
        .attr('fill-opacity', 0.6);
    }

    // Glow filter
    const filter = defs.append('filter')
      .attr('id', 'glow')
      .attr('x', '-50%').attr('y', '-50%')
      .attr('width', '200%').attr('height', '200%');
    filter.append('feGaussianBlur')
      .attr('stdDeviation', '3')
      .attr('result', 'blur');
    const merge = filter.append('feMerge');
    merge.append('feMergeNode').attr('in', 'blur');
    merge.append('feMergeNode').attr('in', 'SourceGraphic');

    // --- Zoom ---
    const g = svg.append('g');
    gRef.current = g;

    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.2, 5])
      .on('zoom', (event: d3.D3ZoomEvent<SVGSVGElement, unknown>) => {
        g.attr('transform', event.transform.toString());
      });

    zoomRef.current = zoom;
    svg.call(zoom);

    // Apply initial zoomed-out centered transform so all 9 clusters fit cleanly on load
    const initialScale = 0.72;
    const initialTransform = d3.zoomIdentity
      .translate(dimensions.width / 2, dimensions.height / 2)
      .scale(initialScale)
      .translate(-dimensions.width / 2, -dimensions.height / 2);
    svg.call(zoom.transform, initialTransform);

    // Click on background to deselect
    svg.on('click', (event: MouseEvent) => {
      if (event.target === svgRef.current) {
        onNodeSelectRef.current(null);
      }
    });

    // --- Cluster hulls ---
    const clusters = [...new Set(nodes.map(n => n.cluster))] as ClusterName[];

    g.selectAll('.cluster-hull')
      .data(clusters)
      .join('path')
      .attr('class', 'cluster-hull')
      .attr('fill', c => CLUSTER_COLORS[c])
      .attr('fill-opacity', 0.04)
      .attr('stroke', c => CLUSTER_COLORS[c])
      .attr('stroke-opacity', 0.12)
      .attr('stroke-width', 1);

    // Cluster labels
    g.selectAll('.cluster-label')
      .data(clusters)
      .join('text')
      .attr('class', 'cluster-label')
      .attr('text-anchor', 'middle')
      .attr('fill', c => CLUSTER_COLORS[c])
      .attr('fill-opacity', 0.4)
      .attr('font-size', '13px')
      .attr('font-weight', 'bold')
      .text(c => CLUSTER_LABELS[c]);

    // --- Edges ---
    const nodeIndex = new Map(simNodesRef.current.map(n => [n.id, n]));
    const edgeData = edges
      .map(e => ({
        source: nodeIndex.get(e.source)!,
        target: nodeIndex.get(e.target)!,
        type: e.type,
        note: e.note,
      }))
      .filter(e => e.source && e.target);

    g.selectAll('.edge-line')
      .data(edgeData)
      .join('line')
      .attr('class', 'edge-line')
      .attr('stroke', d => EDGE_COLORS[d.type])
      .attr('stroke-width', 1.2)
      .attr('stroke-opacity', 0.45)
      .attr('marker-end', d => `url(#arrow-${d.type})`);

    // --- Node groups ---
    const handlers = dragHandlers();

    const nodeGroups = g.selectAll<SVGGElement, SimNode>('.node-group')
      .data(simNodesRef.current, (d: SimNode) => d.id)
      .join('g')
      .attr('class', 'node-group')
      .attr('cursor', 'pointer')
      .call(d3.drag<SVGGElement, SimNode>()
        .on('start', handlers.start)
        .on('drag', handlers.drag)
        .on('end', handlers.end))
      .on('click', (event: MouseEvent, d: SimNode) => {
        event.stopPropagation();
        onNodeSelectRef.current(d.id);
      })
      .on('mouseenter', (_event: MouseEvent, d: SimNode) => {
        setHoveredNodeId(d.id);
      })
      .on('mouseleave', () => {
        setHoveredNodeId(null);
      });

    // Native hover tooltip
    nodeGroups.append('title')
      .text(d => `${d.label} — ${d.description}`);

    // Node shapes
    nodeGroups.each(function (d) {
      const el = d3.select(this);
      const path = shapePath(d.shape, NODE_RADIUS);
      if (path) {
        el.append('path')
          .attr('d', path)
          .attr('fill', NODE_COLORS[d.color])
          .attr('fill-opacity', 0.15)
          .attr('stroke', NODE_COLORS[d.color])
          .attr('stroke-width', 1.5)
          .attr('filter', 'url(#glow)');
      } else {
        el.append('circle')
          .attr('r', NODE_RADIUS)
          .attr('fill', NODE_COLORS[d.color])
          .attr('fill-opacity', 0.15)
          .attr('stroke', NODE_COLORS[d.color])
          .attr('stroke-width', 1.5)
          .attr('filter', 'url(#glow)');
      }
    });

    // Era dots
    nodeGroups.append('circle')
      .attr('class', 'era-dot')
      .attr('cx', NODE_RADIUS * 0.65)
      .attr('cy', -NODE_RADIUS * 0.65)
      .attr('r', 2.5)
      .attr('fill', d => ERA_COLORS[d.era]);

    // Labels
    nodeGroups.append('text')
      .attr('class', 'node-label')
      .attr('text-anchor', 'middle')
      .attr('dy', 24)
      .attr('fill', '#c8c8d0')
      .attr('font-size', '9px')
      .attr('paint-order', 'stroke')
      .attr('stroke', '#0a0a1a')
      .attr('stroke-width', 3)
      .attr('stroke-linecap', 'round')
      .attr('stroke-linejoin', 'round')
      .text(d => d.label);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nodes, edges, dimensions, simNodesRef]);

  // Fit bounding box when resetViewCounter increments
  useEffect(() => {
    if (resetViewCounter === 0) return;
    if (!svgRef.current || !zoomRef.current || !dimensions.width || !dimensions.height) return;

    const targetNodes = filterCluster === 'all'
      ? simNodesRef.current
      : simNodesRef.current.filter(n => n.cluster === filterCluster);

    if (!targetNodes.length) return;

    const minX = d3.min(targetNodes, n => n.x) ?? 0;
    const maxX = d3.max(targetNodes, n => n.x) ?? dimensions.width;
    const minY = d3.min(targetNodes, n => n.y) ?? 0;
    const maxY = d3.max(targetNodes, n => n.y) ?? dimensions.height;

    const pad = 90;
    const boxW = Math.max(maxX - minX + pad * 2, 200);
    const boxH = Math.max(maxY - minY + pad * 2, 200);
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;

    const scale = Math.min(
      1.4,
      Math.max(0.35, 0.88 * Math.min(dimensions.width / boxW, dimensions.height / boxH)),
    );
    const nextTransform = d3.zoomIdentity
      .translate(dimensions.width / 2 - cx * scale, dimensions.height / 2 - cy * scale)
      .scale(scale);

    d3.select(svgRef.current)
      .transition()
      .duration(400)
      .call(zoomRef.current.transform, nextTransform);
  }, [resetViewCounter, filterCluster, dimensions.width, dimensions.height, simNodesRef]);

  // Smoothly pan to selected node when it sits outside the inner 60% of the viewport
  useEffect(() => {
    if (!selectedNodeId || !svgRef.current || !zoomRef.current) return;
    if (!dimensions.width || !dimensions.height) return;

    const target = simNodesRef.current.find(n => n.id === selectedNodeId);
    if (!target) return;

    const current = d3.zoomTransform(svgRef.current);
    const screenX = target.x * current.k + current.x;
    const screenY = target.y * current.k + current.y;

    const marginX = dimensions.width * 0.2;
    const marginY = dimensions.height * 0.2;
    const insideInner60 =
      screenX >= marginX &&
      screenX <= dimensions.width - marginX &&
      screenY >= marginY &&
      screenY <= dimensions.height - marginY;

    if (insideInner60) return;

    const nextScale = Math.max(current.k, 0.9);
    const nextTransform = d3.zoomIdentity
      .translate(dimensions.width / 2 - target.x * nextScale, dimensions.height / 2 - target.y * nextScale)
      .scale(nextScale);

    d3.select(svgRef.current)
      .transition()
      .duration(350)
      .call(zoomRef.current.transform, nextTransform);
  }, [selectedNodeId, dimensions.width, dimensions.height, simNodesRef]);

  // Unified opacity effect: handles era filter, cluster filter, hover preview, and selection highlighting
  useEffect(() => {
    const g = gRef.current;
    if (!g) return;

    const activeFocusId = selectedNodeId ?? hoveredNodeId;
    const isHoverOnly = selectedNodeId == null && hoveredNodeId != null;

    const connectedIds = new Set<string>();
    if (activeFocusId != null) {
      connectedIds.add(activeFocusId);
      for (const e of edges) {
        if (e.source === activeFocusId) connectedIds.add(e.target);
        if (e.target === activeFocusId) connectedIds.add(e.source);
      }
    }

    g.selectAll<SVGGElement, SimNode>('.node-group')
      .attr('opacity', d => {
        let opacity = 1;
        if (filterEra !== 'all' && d.era !== filterEra) opacity = 0.06;
        if (filterCluster !== 'all' && d.cluster !== filterCluster) opacity = Math.min(opacity, 0.07);
        if (activeFocusId != null && !connectedIds.has(d.id)) {
          opacity = Math.min(opacity, isHoverOnly ? 0.25 : 0.15);
        }
        return opacity;
      });

    g.selectAll<SVGLineElement, { source: SimNode; target: SimNode }>('.edge-line')
      .attr('opacity', d => {
        let opacity = 0.45;
        if (filterEra !== 'all' && !(d.source.era === filterEra && d.target.era === filterEra)) {
          opacity = 0.03;
        }
        if (filterCluster !== 'all' && !(d.source.cluster === filterCluster && d.target.cluster === filterCluster)) {
          opacity = Math.min(opacity, 0.03);
        }
        if (activeFocusId != null) {
          const isConnected = d.source.id === activeFocusId || d.target.id === activeFocusId;
          if (isConnected) {
            opacity = isHoverOnly ? 0.85 : Math.max(opacity, 0.75);
          } else {
            opacity = Math.min(opacity, 0.05);
          }
        }
        return opacity;
      });

    g.selectAll<SVGPathElement, ClusterName>('.cluster-hull')
      .attr('fill-opacity', c => (filterCluster === 'all' || filterCluster === c ? 0.04 : 0.01))
      .attr('stroke-opacity', c => (filterCluster === 'all' || filterCluster === c ? 0.12 : 0.03));

    g.selectAll<SVGTextElement, ClusterName>('.cluster-label')
      .attr('fill-opacity', c => (filterCluster === 'all' || filterCluster === c ? 0.4 : 0.08));
  }, [selectedNodeId, hoveredNodeId, filterEra, filterCluster, edges]);

  return <svg ref={svgRef} style={{ width: '100%', height: '100%' }} />;
}
