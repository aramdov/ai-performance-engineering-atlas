import { useMemo, useState } from 'react';
import type { GraphNode, GraphEdge, Paper } from '../types/graph';
import { CLUSTER_COLORS, CLUSTER_LABELS, ERAS } from '../constants/colors';
import { Icon, Shape } from './Icon';
import { Reference } from './NodeDetail';

interface IndexProps {
  nodes: GraphNode[];
  edges: GraphEdge[];
  papers: Paper[];
  selected: string | null;
  onSelect: (id: string) => void;
}

export function IndexView({ nodes, edges, papers, selected, onSelect }: IndexProps) {
  const [references, setReferences] = useState(false);
  const [sort, setSort] = useState('name');
  const rows = useMemo(() => nodes.map(n => ({
    ...n, count: edges.filter(e => e.source === n.id || e.target === n.id).length,
  })).sort((a, b) => (sort === 'links' ? b.count - a.count : sort === 'era' ?
    Object.keys(ERAS).indexOf(b.era) - Object.keys(ERAS).indexOf(a.era) : 0) || a.label.localeCompare(b.label)),
  [nodes, edges, sort]);

  return <div className="catalog">
    <div className="index-bar">
      <button aria-pressed={!references} onClick={() => setReferences(false)}>Nodes</button>
      <button aria-pressed={references} onClick={() => setReferences(true)}>Papers</button>
      {!references && <select aria-label="Sort nodes" value={sort} onChange={e => setSort(e.target.value)}>
        <option value="name">Name A–Z</option><option value="links">Most connections</option><option value="era">Newest first</option>
      </select>}
    </div>
    <div key={String(references) + sort} className="entries">
      {references ? [...papers].sort((a, b) => b.year - a.year).map(p =>
        <div className="paper-row" key={p.id}>
          <Reference paper={p} />
          <div>{nodes.filter(n => n.paperIds?.includes(p.id)).map(n => <button key={n.id} onClick={() => onSelect(n.id)}>
            <Shape shape={n.shape} color={CLUSTER_COLORS[n.cluster]} />{n.label}
          </button>)}</div>
        </div>) : rows.map(n => <button className="node-row" key={n.id} aria-pressed={selected === n.id} onClick={() => onSelect(n.id)}>
          <Shape shape={n.shape} color={CLUSTER_COLORS[n.cluster]} />
          <div>{n.label}<small>{n.description}</small></div>
          <span className="row-cluster">{CLUSTER_LABELS[n.cluster]}</span>
          <span>{ERAS[n.era]}</span><span title="Total connections across the atlas"><Icon name="link" size={14} />{n.count}</span><Icon name="arrow" size={16} />
        </button>)}
    </div>
  </div>;
}
