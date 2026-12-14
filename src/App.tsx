import { useState, useMemo } from 'react';
import { useGraphData } from './hooks/useGraphData';
import { GraphCanvas } from './components/GraphCanvas';
import { Legend } from './components/Legend';
import { TemporalFilter } from './components/TemporalFilter';
import { NodeDetail } from './components/NodeDetail';
import { SearchBar } from './components/SearchBar';
import type { Era, ClusterName } from './types/graph';

function App() {
  const { nodes, edges, papers, paperIndex } = useGraphData();
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [filterEra, setFilterEra] = useState<Era | 'all'>('all');
  const [filterCluster, setFilterCluster] = useState<ClusterName | 'all'>('all');
  const [resetViewCounter, setResetViewCounter] = useState(0);

  const selectedNode = useMemo(
    () => nodes.find(n => n.id === selectedNodeId) ?? null,
    [nodes, selectedNodeId],
  );

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative' }}>
      <div style={{
        position: 'absolute',
        top: 14,
        left: '50%',
        transform: 'translateX(-50%)',
        textAlign: 'center',
        zIndex: 10,
        pointerEvents: 'none',
      }}>
        <h1 style={{ fontSize: '16px', fontWeight: 700, color: '#fff', letterSpacing: '0.5px', margin: 0 }}>
          HPC &amp; LLM Performance Engineering
        </h1>
        <p style={{ fontSize: '10px', color: '#666', marginTop: 2 }}>
          Knowledge Graph · Click nodes for details · ⌘K to search
        </p>
      </div>
      <GraphCanvas
        nodes={nodes}
        edges={edges}
        selectedNodeId={selectedNodeId}
        filterEra={filterEra}
        filterCluster={filterCluster}
        resetViewCounter={resetViewCounter}
        onNodeSelect={setSelectedNodeId}
      />
      <Legend />
      <TemporalFilter
        activeEra={filterEra}
        onEraChange={setFilterEra}
        activeCluster={filterCluster}
        onClusterChange={setFilterCluster}
        onResetView={() => setResetViewCounter(c => c + 1)}
      />
      <SearchBar nodes={nodes} paperIndex={paperIndex} onSelect={setSelectedNodeId} />
      <NodeDetail
        node={selectedNode}
        edges={edges}
        nodes={nodes}
        paperIndex={paperIndex}
        onClose={() => setSelectedNodeId(null)}
        onSelectNode={setSelectedNodeId}
      />
      <div style={{
        position: 'absolute',
        bottom: 10,
        right: 14,
        fontSize: '9px',
        color: '#444',
        zIndex: 10,
      }}>
        Built with React + D3 · Data: {nodes.length} nodes · {edges.length} edges · {papers.length} papers
      </div>
    </div>
  );
}
export default App;
