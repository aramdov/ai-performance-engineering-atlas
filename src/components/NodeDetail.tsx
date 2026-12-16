import { useEffect, useRef, useState } from 'react';
import type { EdgeType, GraphEdge, GraphNode, Paper } from '../types/graph';
import { CLUSTER_COLORS, CLUSTER_LABELS, DOMAINS, EDGE_COLORS, ERAS, RELATIONS, SHAPES } from '../constants/colors';
import { Icon, Shape } from './Icon';

interface NodeDetailProps {
  node: GraphNode;
  edges: GraphEdge[];
  nodes: GraphNode[];
  paperIndex: Map<string, Paper>;
  paperId?: string;
  onClose: () => void;
  onSelect: (id: string) => void;
}

export function Reference({ paper }: { paper: Paper }) {
  const links = {
    arXiv: paper.arxiv && 'https://arxiv.org/abs/' + paper.arxiv,
    DOI: paper.doi && 'https://doi.org/' + paper.doi,
    Source: paper.url,
  };
  return <article className="reference" data-paper={paper.id}>
    <small>{paper.authors} · {paper.year}{paper.venue && ' · ' + paper.venue}</small>
    <h4>{paper.title}</h4>
    <p>{paper.oneLiner}</p>
    {Object.entries(links).map(([name, href]) => href &&
      <a key={name} href={href} target="_blank" rel="noreferrer">{name} <Icon name="external" size={13} /></a>)}
  </article>;
}

export function NodeDetail({ node, edges, nodes, paperIndex, paperId, onClose, onSelect }: NodeDetailProps) {
  const [copied, setCopied] = useState(false);
  const panel = useRef<HTMLElement>(null);
  const color = CLUSTER_COLORS[node.cluster];
  const connections = edges.filter(e => e.source === node.id || e.target === node.id);
  const papers = node.paperIds?.map(id => paperIndex.get(id)!) ?? [];
  useEffect(() => {
    if (paperId) panel.current?.querySelector(`[data-paper="${paperId}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [paperId]);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  return <aside className="inspector" aria-label="Node details" ref={panel}>
    <div className="panel-bar">
      <span style={{ color }}><Shape shape={node.shape} color={color} />{CLUSTER_LABELS[node.cluster]}</span>
      <button title={copied ? 'Link copied' : 'Copy node link'} onClick={async () => {
        try { await navigator.clipboard.writeText(location.href); setCopied(true); }
        catch { window.prompt('Copy node link', location.href); }
      }}><Icon name={copied ? 'check' : 'link'} size={16} /></button>
      <button title="Close details" onClick={onClose}><Icon name="close" /></button>
    </div>
    <div className="detail-body">
      <h2>{node.label}</h2>
      <small>{SHAPES[node.shape]} · {DOMAINS[node.color]} · {ERAS[node.era]}</small>
      <p>{node.description}</p>
      {node.keyInsight && <section className="insight" style={{ borderColor: color }}><h3>Key insight</h3>{node.keyInsight}</section>}
      {papers.length > 0 && <section>
        <h3>Papers <span>{papers.length}</span></h3>
        {papers.map(p => <Reference key={p.id} paper={p} />)}
      </section>}
      <section>
        <h3>Connections <span>{connections.length}</span></h3>
        {(Object.keys(RELATIONS) as EdgeType[]).map(type => [true, false].map(out => {
          const group = connections.filter(e => e.type === type && (e.source === node.id) === out);
          if (!group.length) return null;
          return <div className="relation" key={type + out}>
            <small style={{ color: EDGE_COLORS[type] }}><i className={out ? '' : 'reverse'}><Icon name="arrow" size={15} /></i>
              {RELATIONS[type][out ? 0 : 1]}</small>
            {group.map(e => {
              const other = nodes.find(n => n.id === (out ? e.target : e.source))!;
              return <button key={other.id} onClick={() => onSelect(other.id)}>
                <Shape shape={other.shape} color={CLUSTER_COLORS[other.cluster]} />
                <span>{other.label}{e.note && <small>{e.note}</small>}</span><Icon name="arrow" size={15} />
              </button>;
            })}
          </div>;
        }))}
      </section>
    </div>
  </aside>;
}
