import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { drag, extent, select, zoom, zoomIdentity, zoomTransform, type ZoomTransform } from 'd3';
import type { GraphNode, GraphEdge } from '../types/graph';
import { neighborhood, useForceSimulation, type Point, type Size, type Vertex } from '../hooks/useForceSimulation';
import { CLUSTER_COLORS, CLUSTER_LABELS, EDGE_COLORS, SHAPES } from '../constants/colors';
import { Icon, SymbolPath } from './Icon';
import { placeLabels } from './labels';

interface GraphCanvasProps {
  nodes: GraphNode[];
  edges: GraphEdge[];
  matches: Set<string>;
  selected: string | null;
  onSelect: (id: string | null) => void;
  labels: boolean;
  links: boolean;
}

function arc(a: Vertex, b: Vertex, arrow: boolean) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const bend = arrow ? .055 : a.cluster === b.cluster ? .14 : .085;
  const cx = (a.x + b.x) / 2 - dy * bend, cy = (a.y + b.y) / 2 + dx * bend;
  const t = arrow ? (b.radius + 4) / Math.max(1, Math.hypot(b.x - cx, b.y - cy)) : 0;
  return `M${a.x},${a.y} Q${cx},${cy} ${b.x + t * (cx - b.x)},${b.y + t * (cy - b.y)}`;
}

function fit(points: Vertex[], { width, height }: Size) {
  const [left, right] = extent(points, p => p.x) as [number, number];
  const [top, bottom] = extent(points, p => p.y) as [number, number];
  const scale = Math.min(4, width / (right - left + 110), height / (bottom - top + 78));
  return zoomIdentity.translate(width / 2, height / 2).scale(scale)
    .translate(-(left + right) / 2, -(top + bottom) / 2);
}

const duration = () => matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 350;

export function GraphCanvas({ nodes, edges, matches, selected, onSelect, labels, links }: GraphCanvasProps) {
  const svg = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const overview = useRef<{ view: ZoomTransform; matches: Set<string> } | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [view, setView] = useState(zoomIdentity);
  const [moved, setMoved] = useState<Record<string, Point>>({});
  const base = useForceSimulation(nodes, edges, size);
  const arrangement = useMemo(() => selected ? neighborhood(base, selected, edges, size) : base,
    [base, selected, edges, size]);
  const points = useMemo(() => arrangement.map(p => {
    const delta = moved[(selected ?? '') + '/' + p.id];
    return delta ? { ...p, x: p.x + delta.x * size.width, y: p.y + delta.y * size.height } : p;
  }), [arrangement, moved, size, selected]);

  const behavior = useMemo(() => zoom<SVGSVGElement, unknown>().scaleExtent([.5, 8])
    .on('start', () => setHover(null))
    .on('zoom', event => setView(event.transform)), []);

  useLayoutEffect(() => {
    const element = svg.current!;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width && height) setSize({ width, height });
    });
    observer.observe(element);
    const root = select(element).call(behavior);
    const groups = root.selectAll<SVGGElement, unknown>('.vertex');
    groups.call(drag<SVGGElement, unknown>().clickDistance(4)
      .on('start', () => { root.interrupt(); setHover(null); })
      .on('drag', function (event) {
        const id = (selected ?? '') + '/' + this.dataset.id!;
        const k = zoomTransform(element).k;
        setMoved(old => ({ ...old, [id]: {
          x: (old[id]?.x ?? 0) + event.dx / k / element.clientWidth,
          y: (old[id]?.y ?? 0) + event.dy / k / element.clientHeight,
        } }));
      }));
    return () => {
      observer.disconnect();
      root.interrupt().on('.zoom', null);
      groups.on('.drag', null);
    };
  }, [behavior, nodes, selected]);

  useLayoutEffect(() => {
    if (!size.width) return;
    const root = select(svg.current!).interrupt();
    const shown = base.filter(p => matches.has(p.id));
    if (selected) {
      overview.current ??= { view: zoomTransform(svg.current!), matches };
      root.call(behavior.transform, zoomIdentity);
    } else {
      const previous = overview.current;
      overview.current = null;
      const next = shown.length === base.length || !shown.length ? zoomIdentity : fit(shown, size);
      if (previous?.matches === matches) root.call(behavior.transform, previous.view);
      else root.transition().duration(duration()).call(behavior.transform, next);
    }
  }, [base, size, matches, selected, behavior]);

  function navigate(next: ZoomTransform) {
    select(svg.current!).interrupt().transition().duration(duration()).call(behavior.transform, next);
  }

  const focus = selected ?? hover;
  const neighbors = new Set<string>();
  for (const edge of edges) {
    if (edge.source === focus) neighbors.add(edge.target);
    if (edge.target === focus) neighbors.add(edge.source);
  }
  const projected = points.map(p => ({
    ...p, x: view.applyX(p.x), y: view.applyY(p.y), radius: p.radius * Math.pow(view.k, .55),
  }));
  const index = new Map(projected.map(p => [p.id, p]));
  const positions = labels ? placeLabels(
    selected ? projected.filter(p => p.id === selected || neighbors.has(p.id)) : projected,
    selected ? neighbors : matches, size, view.k, selected) : null;
  const active = hover && hover !== selected && (!selected || neighbors.has(hover)) ? index.get(hover) : null;
  const dim = (id: string) => focus ? id !== focus && !neighbors.has(id) : !matches.has(id);

  const visible = projected.filter(p => p.x >= 0 && p.y >= 0 && p.x <= size.width && p.y <= size.height &&
    (selected ? p.id === selected || neighbors.has(p.id) : matches.has(p.id)));
  const entry = visible.find(p => p.id === selected) ?? visible[0];

  function moveFocus(event: React.KeyboardEvent, p: Vertex) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onSelect(p.id);
      return;
    }
    const directions: Record<string, number[]> = {
      ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
    };
    const direction = directions[event.key];
    if (!direction) return;
    event.preventDefault();
    const [dx, dy] = direction;
    let best = Infinity;
    let next: Vertex | undefined;
    for (const other of visible) {
      const x = other.x - p.x, y = other.y - p.y;
      const along = x * dx + y * dy;
      const distance = along + 2 * Math.abs(x * dy - y * dx);
      if (along > 0 && distance < best) {
        next = other;
        best = distance;
      }
    }
    if (next) svg.current?.querySelector<SVGGElement>(`[data-id="${next.id}"]`)?.focus({ preventScroll: true });
  }

  return <>
    <svg className="network" ref={svg} aria-label="Performance knowledge graph"
      onClick={() => onSelect(null)} onPointerLeave={() => setHover(null)}>
      <defs>
        {Object.entries(EDGE_COLORS).map(([type, color]) =>
          <marker key={type} id={type} viewBox="0 -4 8 8" refX="7" refY="0" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0-3.5 8 0 0 3.5Z" fill={color} />
          </marker>)}
        {Object.entries(CLUSTER_COLORS).map(([cluster, color]) => <radialGradient key={cluster} id={'glow-' + cluster}>
          <stop stopColor={color} stopOpacity=".23" />
          <stop stopColor={color} stopOpacity=".07" offset=".42" />
          <stop stopColor={color} stopOpacity="0" offset="1" />
        </radialGradient>)}
        <linearGradient id="shine" x2=".3" y2="1">
          <stop stopColor="white" stopOpacity=".32" />
          <stop stopColor="white" stopOpacity="0" offset=".7" />
          <stop stopColor="black" stopOpacity=".14" offset="1" />
        </linearGradient>
      </defs>
      <g className="edges" fill="none" pointerEvents="none">
        {edges.map((e, i) => {
          const a = index.get(e.source)!, b = index.get(e.target)!;
          const highlight = focus === e.source || focus === e.target;
          if ((selected || !links) && !highlight) return null;
          const same = a.cluster === b.cluster;
          const faded = focus || !matches.has(a.id) || !matches.has(b.id);
          return <path key={i} d={arc(a, b, highlight)}
            stroke={highlight ? EDGE_COLORS[e.type] : CLUSTER_COLORS[a.cluster]}
            strokeWidth={highlight ? 1.65 : 1}
            opacity={highlight ? .93 : faded ? .045 : same ? .49 : .205}
            markerEnd={highlight ? `url(#${e.type})` : undefined} />;
        })}
      </g>
      {projected.map(p => {
        const label = positions?.get(p.id);
        const color = CLUSTER_COLORS[p.cluster];
        const current = p.id === focus;
        const faded = dim(p.id);
        const r = p.radius;
        return <g key={p.id} data-id={p.id} className="vertex" transform={`translate(${p.x} ${p.y})`}
          tabIndex={entry?.id === p.id ? 0 : -1} onKeyDown={e => moveFocus(e, p)}
          onFocus={e => { if (e.target.matches(':focus-visible')) setHover(p.id); }}
          onBlur={() => setHover(null)}
          role="button" aria-label={p.label} aria-pressed={selected === p.id}
          opacity={faded ? selected ? 0 : focus ? .35 : .12 : 1}
          aria-hidden={!!selected && faded} pointerEvents={selected && faded ? 'none' : undefined}
          onClick={event => { event.stopPropagation(); setHover(null); onSelect(p.id); }}
          onPointerMove={event => { if (!event.buttons && event.pointerType === 'mouse') setHover(p.id); }}
          onPointerLeave={() => setHover(null)}>
          <circle className="hit" r={Math.max(11, r + 4)} fill="transparent" />
          <g fill={color} pointerEvents="none">
            <circle r={r * 3.6} fill={`url(#glow-${p.cluster})`} />
            {(current || p.degree >= 8) && <circle r={r + 4} fill="none" stroke={color} opacity={current ? 1 : .47} strokeWidth={current ? 2 : 1} />}
            <g transform={`scale(${r / 10})`} stroke="white" strokeOpacity={current ? .9 : .36} strokeWidth=".9">
              <g fill={color}><SymbolPath shape={p.shape} /></g>
              <g fill="url(#shine)" stroke="none"><SymbolPath shape={p.shape} /></g>
            </g>
          </g>
          {label && <text x={label.x} y={label.y} dy=".34em">{label.text}</text>}
          {selected === p.id && <text y={r + 20} className="selected-label">{p.label}</text>}
        </g>;
      })}
    </svg>
    {active && <div className="tooltip" style={{
      left: Math.max(8, Math.min(size.width - 246, active.x - 119)),
      top: active.y < 155 ? active.y + active.radius + 14 : active.y - active.radius - 14,
      transform: active.y < 155 ? undefined : 'translateY(-100%)',
    }}>
      <small style={{ color: CLUSTER_COLORS[active.cluster] }}>{CLUSTER_LABELS[active.cluster]} · {SHAPES[active.shape]}</small>
      <strong>{active.label}</strong><p>{active.description}</p>
    </div>}
    <div className="zoom dock">
      {(['minus', 'plus'] as const).map((name, i) =>
        <button key={name} title={i ? 'Zoom in' : 'Zoom out'} disabled={i ? view.k >= 8 : view.k <= .5}
          onClick={() => select(svg.current!).interrupt().transition().duration(duration() * .6)
            .call(behavior.scaleBy, i ? 1.35 : 1 / 1.35)}><Icon name={name} /></button>)}
      <button className="percent" title="Reset zoom" onClick={() => navigate(zoomIdentity)}>{Math.round(view.k * 100)}%</button>
      <button className="fit" title="Fit view" onClick={() => {
        if (selected) {
          const group = points.filter(p => p.id === selected || neighbors.has(p.id));
          return navigate(group.some(p => p.x < 0 || p.x > size.width || p.y < 0 || p.y > size.height)
            ? fit(group, size) : zoomIdentity);
        }
        const shown = points.filter(p => matches.has(p.id));
        navigate(shown.length && (shown.length !== points.length || Object.keys(moved).length) ? fit(shown, size) : zoomIdentity);
      }}><Icon name="fit" /></button>
    </div>
    {!selected && size.width > 0 && <button className="minimap dock" title="Recenter graph" onClick={event => {
      const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
      const x = event.detail ? (event.clientX - left) / width : .5;
      const y = event.detail ? (event.clientY - top) / height : .5;
      navigate(zoomIdentity.translate(size.width / 2, size.height / 2).scale(view.k)
        .translate(-x * size.width, -y * size.height));
    }}>
      <svg viewBox={`0 0 ${size.width} ${size.height}`} preserveAspectRatio="none" aria-hidden="true">
        {points.map(p => <circle key={p.id} cx={p.x} cy={p.y} r={size.width / 109}
          opacity={matches.has(p.id) ? .9 : .2} fill={CLUSTER_COLORS[p.cluster]} />)}
        <rect x={view.invertX(0)} y={view.invertY(0)} width={size.width / view.k} height={size.height / view.k}
          stroke="#ffffff80" vectorEffect="non-scaling-stroke" strokeWidth={2} fill="#ffffff08" />
      </svg>
    </button>}
  </>;
}
