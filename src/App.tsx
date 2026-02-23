import { useState } from 'react';
import { useGraphData } from './hooks/useGraphData';
import { GraphCanvas } from './components/GraphCanvas';
import type { Era } from './types/graph';

function App() {
  const { nodes, edges } = useGraphData();
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [filterEra, setFilterEra] = useState<Era | 'all'>('all');

  // filterEra setter will be used by TemporalFilter in a later task
  void setFilterEra;

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative' }}>
      <GraphCanvas
        nodes={nodes}
        edges={edges}
        selectedNodeId={selectedNodeId}
        filterEra={filterEra}
        onNodeSelect={setSelectedNodeId}
      />
    </div>
  );
}
export default App;
