import React from 'react';
import type { Era, ClusterName } from '../types/graph';
import { CLUSTER_LABELS } from '../constants/colors';

interface TemporalFilterProps {
  activeEra: Era | 'all';
  onEraChange: (era: Era | 'all') => void;
  activeCluster: ClusterName | 'all';
  onClusterChange: (cluster: ClusterName | 'all') => void;
  onResetView: () => void;
}

const containerStyle: React.CSSProperties = {
  position: 'absolute',
  top: 14,
  right: 14,
  background: 'rgba(12, 12, 20, 0.92)',
  border: '1px solid rgba(255,255,255,0.08)',
  borderRadius: 10,
  padding: '12px 14px',
  fontSize: 11,
  backdropFilter: 'blur(10px)',
  WebkitBackdropFilter: 'blur(10px)',
  zIndex: 10,
  maxWidth: 260,
};

const titleStyle: React.CSSProperties = {
  fontSize: 10,
  textTransform: 'uppercase',
  letterSpacing: '0.8px',
  color: '#888',
  marginBottom: 6,
};

const buttonBaseStyle: React.CSSProperties = {
  background: 'rgba(255,255,255,0.06)',
  border: '1px solid rgba(255,255,255,0.12)',
  color: '#ccc',
  padding: '4px 8px',
  borderRadius: 5,
  cursor: 'pointer',
  fontSize: 10,
  margin: 2,
  fontFamily: 'inherit',
};

const buttonActiveStyle: React.CSSProperties = {
  background: 'rgba(255,255,255,0.18)',
  color: '#fff',
  borderColor: 'rgba(255,255,255,0.3)',
};

const selectStyle: React.CSSProperties = {
  width: '100%',
  background: 'rgba(20, 20, 32, 0.95)',
  border: '1px solid rgba(255,255,255,0.14)',
  color: '#ddd',
  padding: '5px 8px',
  borderRadius: 5,
  fontSize: 11,
  fontFamily: 'inherit',
  outline: 'none',
  cursor: 'pointer',
};

const resetButtonStyle: React.CSSProperties = {
  ...buttonBaseStyle,
  width: '100%',
  margin: '8px 0 0 0',
  padding: '5px 8px',
  textAlign: 'center',
  color: '#bbb',
};

export function TemporalFilter({
  activeEra,
  onEraChange,
  activeCluster,
  onClusterChange,
  onResetView,
}: TemporalFilterProps) {
  const eras: { value: Era | 'all'; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'pre2020', label: 'Pre-2020' },
    { value: '2020-2022', label: '2020\u20132022' },
    { value: '2023-2024', label: '2023\u20132024' },
    { value: '2025+', label: '2025+' },
  ];

  const clusters = Object.keys(CLUSTER_LABELS) as ClusterName[];

  return (
    <div style={containerStyle}>
      <div style={titleStyle}>Temporal Layer</div>
      <div style={{ display: 'flex', flexWrap: 'wrap' }}>
        {eras.map((era) => (
          <button
            key={era.value}
            type="button"
            style={
              activeEra === era.value
                ? { ...buttonBaseStyle, ...buttonActiveStyle }
                : buttonBaseStyle
            }
            onClick={() => onEraChange(era.value)}
          >
            {era.label}
          </button>
        ))}
      </div>

      <div style={{ ...titleStyle, marginTop: 10 }}>Cluster Filter</div>
      <select
        aria-label="Filter by cluster"
        value={activeCluster}
        onChange={(e) => onClusterChange(e.target.value as ClusterName | 'all')}
        style={selectStyle}
      >
        <option value="all">All Clusters ({clusters.length})</option>
        {clusters.map((c) => (
          <option key={c} value={c}>
            {CLUSTER_LABELS[c]}
          </option>
        ))}
      </select>

      <button type="button" style={resetButtonStyle} onClick={onResetView}>
        Reset / Fit View
      </button>
    </div>
  );
}
