import { useEffect, useRef } from 'react';
import { CLUSTER_COLORS, CLUSTER_LABELS, EDGE_COLORS, RELATIONS, SHAPES } from '../constants/colors';
import type { ClusterName, EdgeType, Filters, GraphNode, NodeShape } from '../types/graph';
import { Icon, Shape } from './Icon';

interface SidebarProps {
  nodes: GraphNode[];
  filters: Filters;
  update: (patch: Partial<Filters>) => void;
  reset: () => void;
  close: () => void;
}

export function Sidebar({ nodes, filters, update, reset, close }: SidebarProps) {
  const clusters = Object.keys(CLUSTER_LABELS) as ClusterName[];
  const types = Object.keys(SHAPES) as NodeShape[];
  const period = nodes.filter(n => filters.era === 'all' || filters.era === n.era);
  const byType = period.filter(n => filters.shape === 'all' || filters.shape === n.shape);
  const byCluster = period.filter(n => filters.cluster === 'all' || filters.cluster === n.cluster);
  return <aside className="sidebar" aria-label="Filters">
    <div className="mobile-heading"><strong>Filters</strong><button title="Close filters" onClick={close}><Icon name="close" /></button></div>
    <div className="filters">
      <details open>
        <summary>Clusters <Icon name="down" size={15} /></summary>
        <button aria-pressed={filters.cluster === 'all'} onClick={() => update({ cluster: 'all' })}>
          <Icon name="grid" size={16} />All clusters<span>{byType.length}</span>
        </button>
        {clusters.map(c => <button key={c} aria-pressed={filters.cluster === c}
          onClick={() => update({ cluster: filters.cluster === c ? 'all' : c })}>
          <i className="dot" style={{ background: CLUSTER_COLORS[c] }} />
          {CLUSTER_LABELS[c]}<span>{byType.filter(n => n.cluster === c).length}</span>
        </button>)}
      </details>
      <details open>
        <summary>Node types <Icon name="down" size={15} /></summary>
        {types.map(s => <button key={s} aria-pressed={filters.shape === s}
          onClick={() => update({ shape: filters.shape === s ? 'all' : s })}>
          <Shape shape={s} />{SHAPES[s]}<span>{byCluster.filter(n => n.shape === s).length}</span>
        </button>)}
      </details>
      {Object.values(filters).some(f => f !== 'all') &&
        <button className="clear" onClick={reset}><Icon name="reset" size={16} />Reset filters</button>}
    </div>
    <a className="source" href="https://github.com/aramdov/ai-performance-engineering-atlas" target="_blank" rel="noreferrer">
      <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
        <path d="M12 1a11 11 0 0 0-3.5 21.44c.55.1.75-.24.75-.53v-2.05c-3.06.67-3.71-1.3-3.71-1.3-.5-1.28-1.22-1.61-1.22-1.61-1-.68.08-.67.08-.67 1.1.08 1.69 1.14 1.69 1.14.98 1.68 2.58 1.2 3.21.92.1-.71.38-1.2.7-1.47-2.44-.28-5.01-1.22-5.01-5.44 0-1.2.43-2.19 1.13-2.96-.11-.28-.49-1.4.11-2.92 0 0 .93-.29 3.03 1.13a10.57 10.57 0 0 1 5.5 0c2.1-1.42 3.02-1.13 3.02-1.13.61 1.52.23 2.64.12 2.92.71.77 1.13 1.76 1.13 2.96 0 4.23-2.58 5.16-5.03 5.43.4.34.75 1.01.75 2.05v3c0 .29.2.64.76.53A11 11 0 0 0 12 1Z" />
      </svg>
      View on GitHub <Icon name="external" size={14} />
    </a>
  </aside>;
}

export function Guide({ close }: { close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []);
  return <dialog ref={ref} onClose={close} aria-label="Atlas guide"
    onClick={event => { if (event.target === ref.current) close(); }}>
    <div className="guide">
      <button className="dismiss" title="Close guide" onClick={close}><Icon name="close" /></button>
      <h2>Reading the atlas</h2>
      <p>Start with a node like <b>KV Cache</b>. Select it to trace its connections, read the key insight and find the original papers.</p>
      <h3>Nodes</h3>
      <p>Color identifies the cluster. Larger nodes have more connections. Zoom in to reveal more labels.</p>
      <div className="keys">{(Object.keys(SHAPES) as NodeShape[]).map(s =>
        <span key={s}><Shape shape={s} />{SHAPES[s]}</span>)}</div>
      <h3>Connections</h3>
      <p>Hover or select a node to see the direction and meaning of each link. Follow any connection in the detail panel.</p>
      <div className="keys">{(Object.keys(RELATIONS) as EdgeType[]).map(e =>
        <span key={e}><i style={{ color: EDGE_COLORS[e] }}><Icon name="arrow" /></i>{RELATIONS[e][0]}</span>)}</div>
      <h3>Navigation</h3>
      <p>Scroll or pinch to zoom. Drag the map to pan, drag a node to move it, or click the minimap to recenter. Use the arrow keys to move between visible nodes and Enter to open one. The index lists all nodes and papers in your current filters.</p>
      <p><kbd>⌘ / Ctrl K</kbd> Search the atlas &nbsp; <kbd>Esc</kbd> Close panel</p>
    </div>
  </dialog>;
}
