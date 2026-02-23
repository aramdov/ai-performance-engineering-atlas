import { useState, useMemo } from 'react';
import { useGraphData } from './hooks/useGraphData';
import { GraphCanvas } from './components/GraphCanvas';
import { Legend } from './components/Legend';
import { TemporalFilter } from './components/TemporalFilter';
import { NodeDetail } from './components/NodeDetail';
import SearchBar from './components/SearchBar';
import type { Era } from './types/graph';

function App() {
  const { nodes, edges, paperIndex } = useGraphData();
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [filterEra, setFilterEra] = useState<Era | 'all'>('all');

  const selectedNode = useMemo(
    () => nodes.find(n => n.id === selectedNodeId) ?? null,
    [nodes, selectedNodeId],
  );

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative' }}>
      <GraphCanvas
        nodes={nodes}
        edges={edges}
        selectedNodeId={selectedNodeId}
        filterEra={filterEra}
        onNodeSelect={setSelectedNodeId}
      />
      <Legend />
      <TemporalFilter activeEra={filterEra} onEraChange={setFilterEra} />
      <SearchBar nodes={nodes} onSelect={setSelectedNodeId} />
      <NodeDetail
        node={selectedNode}
        edges={edges}
        nodes={nodes}
        paperIndex={paperIndex}
        onClose={() => setSelectedNodeId(null)}
      />
    </div>
  );
}
export default App;
