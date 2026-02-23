import React from 'react';
import type { Era } from '../types/graph';

interface TemporalFilterProps {
  activeEra: Era | 'all';
  onEraChange: (era: Era | 'all') => void;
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
};

const titleStyle: React.CSSProperties = {
  fontSize: 10,
  textTransform: 'uppercase',
  letterSpacing: '0.8px',
  color: '#888',
  marginBottom: 8,
};

const buttonBaseStyle: React.CSSProperties = {
  background: 'rgba(255,255,255,0.06)',
  border: '1px solid rgba(255,255,255,0.12)',
  color: '#ccc',
  padding: '4px 10px',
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

export function TemporalFilter({ activeEra, onEraChange }: TemporalFilterProps) {
  const eras: { value: Era | 'all'; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'pre2020', label: 'Pre-2020' },
    { value: '2020-2022', label: '2020\u20132022' },
    { value: '2023+', label: '2023+' },
  ];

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
    </div>
  );
}
