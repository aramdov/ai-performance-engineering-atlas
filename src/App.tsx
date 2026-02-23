import { useGraphData } from './hooks/useGraphData';

function App() {
  const { nodes, edges, papers } = useGraphData();
  return (
    <div style={{ color: '#fff', padding: 20 }}>
      <p>Loaded {nodes.length} nodes, {edges.length} edges, {papers.length} papers</p>
    </div>
  );
}
export default App;
