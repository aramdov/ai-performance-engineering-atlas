import React, { useState } from 'react';
import { NODE_COLORS, EDGE_COLORS } from '../constants/colors';
import type { ColorCategory, EdgeType } from '../types/graph';

const containerStyle: React.CSSProperties = {
  position: 'absolute',
  top: 14,
  left: 14,
  background: 'rgba(12, 12, 20, 0.92)',
  border: '1px solid rgba(255,255,255,0.08)',
  borderRadius: 10,
  padding: '12px 14px',
  fontSize: 11,
  lineHeight: 1.55,
  backdropFilter: 'blur(10px)',
  WebkitBackdropFilter: 'blur(10px)',
  maxWidth: 220,
  zIndex: 10,
  color: '#ccc',
};

const headerRowStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 12,
};

const titleStyle: React.CSSProperties = {
  fontSize: 13,
  fontWeight: 600,
  color: '#fff',
  margin: 0,
};

const toggleBtnStyle: React.CSSProperties = {
  background: 'rgba(255,255,255,0.06)',
  border: '1px solid rgba(255,255,255,0.12)',
  color: '#bbb',
  borderRadius: 4,
  width: 20,
  height: 20,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  fontSize: 12,
  lineHeight: 1,
  padding: 0,
  fontFamily: 'inherit',
};

const sectionHeaderStyle: React.CSSProperties = {
  fontSize: 10,
  textTransform: 'uppercase',
  letterSpacing: 0.8,
  color: '#888',
  margin: '10px 0 4px 0',
};

const rowStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 6,
};

/* ---------- Inline SVG shapes (16x16 viewBox) ---------- */

function HexagonIcon() {
  return (
    <svg width={14} height={14} viewBox="0 0 16 16" style={{ flexShrink: 0 }}>
      <polygon
        points="8,1 14,4.5 14,11.5 8,15 2,11.5 2,4.5"
        fill="none"
        stroke="#ccc"
        strokeWidth={1.2}
      />
    </svg>
  );
}

function CircleIcon() {
  return (
    <svg width={14} height={14} viewBox="0 0 16 16" style={{ flexShrink: 0 }}>
      <circle cx={8} cy={8} r={6} fill="none" stroke="#ccc" strokeWidth={1.2} />
    </svg>
  );
}

function SquareIcon() {
  return (
    <svg width={14} height={14} viewBox="0 0 16 16" style={{ flexShrink: 0 }}>
      <rect
        x={2}
        y={2}
        width={12}
        height={12}
        fill="none"
        stroke="#ccc"
        strokeWidth={1.2}
      />
    </svg>
  );
}

function PentagonIcon() {
  return (
    <svg width={14} height={14} viewBox="0 0 16 16" style={{ flexShrink: 0 }}>
      <polygon
        points="8,1 15,6 12.5,15 3.5,15 1,6"
        fill="none"
        stroke="#ccc"
        strokeWidth={1.2}
      />
    </svg>
  );
}

/* ---------- Data ---------- */

const shapeEntries: { label: string; icon: React.ReactNode }[] = [
  { label: 'Technique', icon: <HexagonIcon /> },
  { label: 'Concept', icon: <CircleIcon /> },
  { label: 'Hardware Constraint', icon: <SquareIcon /> },
  { label: 'Open Problem', icon: <PentagonIcon /> },
];

const colorEntries: { key: ColorCategory; label: string }[] = [
  { key: 'memory', label: 'Memory' },
  { key: 'parallelism', label: 'Parallelism' },
  { key: 'quantization', label: 'Quantization' },
  { key: 'scheduling', label: 'Scheduling' },
  { key: 'kernel', label: 'Kernel' },
  { key: 'system', label: 'System' },
  { key: 'data_io', label: 'Data & Host I/O' },
  { key: 'infra', label: 'Profiling & Infra' },
  { key: 'emerging', label: 'Emerging' },
  { key: 'foundational', label: 'Foundational' },
];

const edgeEntries: { key: EdgeType; label: string }[] = [
  { key: 'enables', label: 'Enables' },
  { key: 'conflicts', label: 'Conflicts' },
  { key: 'prerequisite', label: 'Prerequisite' },
  { key: 'subsumes', label: 'Subsumes' },
  { key: 'composable', label: 'Composable' },
];

/* ---------- Component ---------- */

export function Legend() {
  const [isOpen, setIsOpen] = useState(
    () => typeof window === 'undefined' || window.innerHeight >= 760,
  );

  return (
    <div style={containerStyle}>
      <div style={headerRowStyle}>
        <h3 style={titleStyle}>Legend</h3>
        <button
          type="button"
          style={toggleBtnStyle}
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          aria-label={isOpen ? 'Collapse legend' : 'Expand legend'}
        >
          {isOpen ? '−' : '+'}
        </button>
      </div>

      {isOpen && (
        <>
          {/* Node Shape */}
          <div style={sectionHeaderStyle}>Node Shape</div>
          {shapeEntries.map((entry) => (
            <div key={entry.label} style={rowStyle}>
              {entry.icon}
              <span>{entry.label}</span>
            </div>
          ))}

          {/* Node Color */}
          <div style={sectionHeaderStyle}>Node Color</div>
          {colorEntries.map((entry) => (
            <div key={entry.key} style={rowStyle}>
              <span
                style={{
                  display: 'inline-block',
                  width: 11,
                  height: 11,
                  borderRadius: 2,
                  backgroundColor: NODE_COLORS[entry.key],
                  flexShrink: 0,
                }}
              />
              <span>{entry.label}</span>
            </div>
          ))}

          {/* Edge Type */}
          <div style={sectionHeaderStyle}>Edge Type</div>
          {edgeEntries.map((entry) => (
            <div key={entry.key} style={rowStyle}>
              <span
                style={{
                  display: 'inline-block',
                  width: 20,
                  height: 2,
                  backgroundColor: EDGE_COLORS[entry.key],
                  flexShrink: 0,
                }}
              />
              <span>{entry.label}</span>
            </div>
          ))}
        </>
      )}
    </div>
  );
}
