import React from 'react';
import type { GraphNode, GraphEdge, Paper, EdgeType } from '../types/graph';
import { NODE_COLORS, EDGE_COLORS, CLUSTER_LABELS } from '../constants/colors';

interface NodeDetailProps {
  node: GraphNode | null;
  edges: GraphEdge[];
  nodes: GraphNode[];
  paperIndex: Map<string, Paper>;
  onClose: () => void;
  onSelectNode: (nodeId: string) => void;
}

/* ---------- Styles ---------- */

const panelStyle = (open: boolean): React.CSSProperties => ({
  position: 'absolute',
  top: 0,
  right: 0,
  height: '100vh',
  width: 390,
  background: 'rgba(12, 12, 20, 0.95)',
  borderLeft: '1px solid rgba(255,255,255,0.08)',
  backdropFilter: 'blur(12px)',
  WebkitBackdropFilter: 'blur(12px)',
  zIndex: 20,
  overflowY: 'auto',
  padding: 24,
  transform: open ? 'translateX(0)' : 'translateX(100%)',
  transition: 'transform 0.3s ease',
  boxSizing: 'border-box',
});

const closeBtnStyle: React.CSSProperties = {
  position: 'absolute',
  top: 16,
  right: 16,
  background: 'none',
  border: 'none',
  color: '#888',
  fontSize: 20,
  cursor: 'pointer',
  lineHeight: 1,
  padding: 4,
};

const badgeStyle: React.CSSProperties = {
  display: 'inline-block',
  background: 'rgba(255,255,255,0.08)',
  borderRadius: 12,
  padding: '2px 8px',
  fontSize: 10,
  color: '#aaa',
  marginRight: 6,
  marginTop: 8,
};

const sectionHeaderStyle: React.CSSProperties = {
  fontSize: 10,
  textTransform: 'uppercase',
  letterSpacing: 0.8,
  color: '#888',
  margin: '20px 0 8px 0',
};

const descriptionStyle: React.CSSProperties = {
  fontSize: 12,
  color: '#bbb',
  lineHeight: 1.6,
  margin: '12px 0 0 0',
};

const insightBoxStyle = (nodeColor: string): React.CSSProperties => ({
  borderLeft: `3px solid ${nodeColor}`,
  background: 'rgba(255,255,255,0.04)',
  padding: 12,
  marginTop: 8,
  borderRadius: '0 4px 4px 0',
});

const insightLabelStyle: React.CSSProperties = {
  fontSize: 10,
  textTransform: 'uppercase',
  letterSpacing: 0.8,
  color: '#888',
  marginBottom: 4,
};

const insightContentStyle: React.CSSProperties = {
  fontSize: 12,
  color: '#ddd',
  lineHeight: 1.5,
};

const paperTitleStyle: React.CSSProperties = {
  fontSize: 12,
  color: '#e0e0e0',
  fontWeight: 500,
  margin: 0,
};

const paperMetaStyle: React.CSSProperties = {
  fontSize: 10,
  color: '#888',
  margin: '2px 0',
};

const paperOneLinerStyle: React.CSSProperties = {
  fontSize: 11,
  color: '#aaa',
  fontStyle: 'italic',
  margin: '2px 0 0 0',
};

const refLinkStyle: React.CSSProperties = {
  fontSize: 10,
  color: '#60a5fa',
  textDecoration: 'none',
  marginTop: 2,
  marginRight: 10,
  display: 'inline-block',
};

const paperCardStyle: React.CSSProperties = {
  marginBottom: 12,
};

const edgeTypeBadgeStyle = (color: string): React.CSSProperties => ({
  display: 'inline-block',
  background: color,
  color: '#111',
  borderRadius: 8,
  padding: '1px 8px',
  fontSize: 10,
  fontWeight: 600,
  marginBottom: 6,
});

const connectionBtnStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 7,
  width: '100%',
  textAlign: 'left',
  background: 'rgba(255,255,255,0.03)',
  border: '1px solid rgba(255,255,255,0.06)',
  borderRadius: 5,
  fontSize: 12,
  color: '#ddd',
  padding: '4px 8px',
  marginBottom: 3,
  cursor: 'pointer',
  fontFamily: 'inherit',
};

const connectionNoteStyle: React.CSSProperties = {
  fontSize: 10,
  color: '#888',
  fontStyle: 'italic',
  margin: '0 0 5px 18px',
  lineHeight: 1.35,
};

/* ---------- Scrollbar CSS (injected once) ---------- */

const SCROLLBAR_STYLE_ID = 'node-detail-scrollbar';

function ensureScrollbarStyle() {
  if (typeof document === 'undefined') return;
  if (document.getElementById(SCROLLBAR_STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = SCROLLBAR_STYLE_ID;
  style.textContent = `
    .node-detail-panel::-webkit-scrollbar { width: 4px; }
    .node-detail-panel::-webkit-scrollbar-track { background: transparent; }
    .node-detail-panel::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.15); border-radius: 2px; }
  `;
  document.head.appendChild(style);
}

/* ---------- Helpers ---------- */

interface ConnectionEntry {
  node: GraphNode;
  note?: string;
}

interface ConnectionGroup {
  type: EdgeType;
  outgoing: ConnectionEntry[]; // current node -> other
  incoming: ConnectionEntry[]; // other -> current node
}

function buildConnections(
  nodeId: string,
  edges: GraphEdge[],
  nodeMap: Map<string, GraphNode>,
): ConnectionGroup[] {
  const groups = new Map<EdgeType, { outgoing: ConnectionEntry[]; incoming: ConnectionEntry[] }>();

  for (const edge of edges) {
    if (edge.source !== nodeId && edge.target !== nodeId) continue;

    if (!groups.has(edge.type)) {
      groups.set(edge.type, { outgoing: [], incoming: [] });
    }
    const group = groups.get(edge.type)!;

    if (edge.source === nodeId) {
      const target = nodeMap.get(edge.target);
      if (target) group.outgoing.push({ node: target, note: edge.note });
    } else {
      const source = nodeMap.get(edge.source);
      if (source) group.incoming.push({ node: source, note: edge.note });
    }
  }

  const result: ConnectionGroup[] = [];
  for (const [type, { outgoing, incoming }] of groups) {
    result.push({ type, outgoing, incoming });
  }
  return result;
}

/* ---------- Component ---------- */

export function NodeDetail({ node, edges, nodes, paperIndex, onClose, onSelectNode }: NodeDetailProps) {
  React.useEffect(() => {
    ensureScrollbarStyle();
  }, []);

  const nodeMap = React.useMemo(() => {
    const m = new Map<string, GraphNode>();
    for (const n of nodes) m.set(n.id, n);
    return m;
  }, [nodes]);

  const connections = React.useMemo(() => {
    if (!node) return [];
    return buildConnections(node.id, edges, nodeMap);
  }, [node, edges, nodeMap]);

  const papers = React.useMemo(() => {
    if (!node?.paperIds?.length) return [];
    return node.paperIds
      .map((pid) => paperIndex.get(pid))
      .filter((p): p is Paper => p != null);
  }, [node, paperIndex]);

  const nodeColor = node ? NODE_COLORS[node.color] : '#fff';

  return (
    <div className="node-detail-panel" style={panelStyle(node != null)}>
      {node && (
        <>
          {/* Close button */}
          <button
            type="button"
            style={closeBtnStyle}
            onClick={onClose}
            aria-label="Close detail panel"
          >
            ×
          </button>

          {/* Header */}
          <div style={{ marginRight: 28 }}>
            <div style={{ fontSize: 16, fontWeight: 600, color: nodeColor }}>
              {node.label}
            </div>
            <div>
              <span style={badgeStyle}>{node.shape}</span>
              <span style={badgeStyle}>{node.era}</span>
              <span style={badgeStyle}>{CLUSTER_LABELS[node.cluster]}</span>
            </div>
          </div>

          {/* Description */}
          <p style={descriptionStyle}>{node.description}</p>

          {/* Key Insight */}
          {node.keyInsight && (
            <div style={{ marginTop: 16 }}>
              <div style={insightBoxStyle(nodeColor)}>
                <div style={insightLabelStyle}>Key Insight</div>
                <div style={insightContentStyle}>{node.keyInsight}</div>
              </div>
            </div>
          )}

          {/* Papers / References */}
          {papers.length > 0 && (
            <div style={{ marginTop: 16 }}>
              <div style={sectionHeaderStyle}>References</div>
              {papers.map((paper) => (
                <div key={paper.id} style={paperCardStyle}>
                  <p style={paperTitleStyle}>{paper.title}</p>
                  <p style={paperMetaStyle}>
                    {paper.authors}, {paper.year}
                    {paper.venue ? ` \u2022 ${paper.venue}` : ''}
                  </p>
                  <p style={paperOneLinerStyle}>{paper.oneLiner}</p>
                  <div>
                    {paper.arxiv && (
                      <a
                        href={`https://arxiv.org/abs/${paper.arxiv}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={refLinkStyle}
                      >
                        arXiv →
                      </a>
                    )}
                    {paper.doi && (
                      <a
                        href={`https://doi.org/${paper.doi}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={refLinkStyle}
                      >
                        DOI →
                      </a>
                    )}
                    {paper.url && (
                      <a
                        href={paper.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={refLinkStyle}
                      >
                        Source →
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Connections */}
          {connections.length > 0 && (
            <div style={{ marginTop: 16 }}>
              <div style={sectionHeaderStyle}>Connections</div>
              {connections.map((group) => (
                <div key={group.type} style={{ marginBottom: 12 }}>
                  <div style={edgeTypeBadgeStyle(EDGE_COLORS[group.type])}>
                    {group.type}
                  </div>
                  {group.outgoing.map((item) => (
                    <div key={`out-${item.node.id}`}>
                      <button
                        type="button"
                        style={connectionBtnStyle}
                        onClick={() => onSelectNode(item.node.id)}
                      >
                        <span style={{ color: '#888' }}>→</span>
                        <span
                          style={{
                            width: 7,
                            height: 7,
                            borderRadius: '50%',
                            backgroundColor: NODE_COLORS[item.node.color],
                            flexShrink: 0,
                          }}
                        />
                        <span>{item.node.label}</span>
                      </button>
                      {item.note && <div style={connectionNoteStyle}>{item.note}</div>}
                    </div>
                  ))}
                  {group.incoming.map((item) => (
                    <div key={`in-${item.node.id}`}>
                      <button
                        type="button"
                        style={connectionBtnStyle}
                        onClick={() => onSelectNode(item.node.id)}
                      >
                        <span style={{ color: '#888' }}>←</span>
                        <span
                          style={{
                            width: 7,
                            height: 7,
                            borderRadius: '50%',
                            backgroundColor: NODE_COLORS[item.node.color],
                            flexShrink: 0,
                          }}
                        />
                        <span>{item.node.label}</span>
                      </button>
                      {item.note && <div style={connectionNoteStyle}>{item.note}</div>}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
