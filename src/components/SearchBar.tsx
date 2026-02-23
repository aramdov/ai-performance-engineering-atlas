import { useState, useEffect, useRef, useCallback } from 'react';
import type { GraphNode } from '../types/graph';
import { NODE_COLORS } from '../constants/colors';

interface SearchBarProps {
  nodes: GraphNode[];
  onSelect: (nodeId: string) => void;
}

interface SearchResult {
  node: GraphNode;
  matchType: 'label' | 'description';
}

function searchNodes(nodes: GraphNode[], query: string): SearchResult[] {
  if (!query.trim()) return [];

  const lowerQuery = query.toLowerCase();
  const labelMatches: SearchResult[] = [];
  const descriptionMatches: SearchResult[] = [];

  for (const node of nodes) {
    if (node.label.toLowerCase().includes(lowerQuery)) {
      labelMatches.push({ node, matchType: 'label' });
    } else if (node.description.toLowerCase().includes(lowerQuery)) {
      descriptionMatches.push({ node, matchType: 'description' });
    }
  }

  return [...labelMatches, ...descriptionMatches].slice(0, 8);
}

export default function SearchBar({ nodes, onSelect }: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [highlightIndex, setHighlightIndex] = useState(-1);
  const [isFocused, setIsFocused] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Update results on query change
  useEffect(() => {
    setResults(searchNodes(nodes, query));
    setHighlightIndex(-1);
  }, [query, nodes]);

  // Global Cmd+K / Ctrl+K shortcut
  useEffect(() => {
    function handleGlobalKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    }
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  // Click outside to close
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsFocused(false);
        setQuery('');
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectResult = useCallback(
    (nodeId: string) => {
      onSelect(nodeId);
      setQuery('');
      setIsFocused(false);
      inputRef.current?.blur();
    },
    [onSelect],
  );

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Escape') {
      setQuery('');
      setIsFocused(false);
      inputRef.current?.blur();
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightIndex((prev) =>
        prev < results.length - 1 ? prev + 1 : prev,
      );
      return;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightIndex((prev) => (prev > 0 ? prev - 1 : prev));
      return;
    }

    if (e.key === 'Enter' && highlightIndex >= 0 && results[highlightIndex]) {
      e.preventDefault();
      selectResult(results[highlightIndex].node.id);
    }
  }

  const showDropdown = isFocused && query.trim().length > 0 && results.length > 0;

  return (
    <div
      ref={containerRef}
      style={{
        position: 'absolute',
        top: 56,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 15,
      }}
    >
      {/* Search input wrapper */}
      <div style={{ position: 'relative' }}>
        {/* Search icon */}
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#888"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{
            position: 'absolute',
            left: 10,
            top: '50%',
            transform: 'translateY(-50%)',
            pointerEvents: 'none',
          }}
        >
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>

        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onKeyDown={handleKeyDown}
          placeholder="Search nodes... (\u2318K)"
          style={{
            width: 280,
            background: 'rgba(12, 12, 20, 0.92)',
            border: `1px solid ${isFocused ? 'rgba(255,255,255,0.25)' : 'rgba(255,255,255,0.12)'}`,
            borderRadius: showDropdown ? '8px 8px 0 0' : 8,
            padding: '8px 12px 8px 32px',
            color: '#e0e0e0',
            fontSize: 12,
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)',
            outline: 'none',
            boxSizing: 'border-box',
          }}
        />
      </div>

      {/* Dropdown results */}
      {showDropdown && (
        <div
          style={{
            background: 'rgba(12, 12, 20, 0.95)',
            border: '1px solid rgba(255,255,255,0.08)',
            borderTop: 'none',
            borderRadius: '0 0 8px 8px',
            maxHeight: 240,
            overflowY: 'auto',
            width: 280,
            boxSizing: 'border-box',
          }}
        >
          {results.map((result, index) => (
            <div
              key={result.node.id}
              onMouseDown={(e) => {
                e.preventDefault();
                selectResult(result.node.id);
              }}
              onMouseEnter={() => setHighlightIndex(index)}
              style={{
                padding: '6px 12px',
                cursor: 'pointer',
                background:
                  index === highlightIndex
                    ? 'rgba(255,255,255,0.06)'
                    : 'transparent',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <span
                style={{
                  fontSize: 12,
                  color: NODE_COLORS[result.node.color],
                  flexShrink: 0,
                }}
              >
                {result.node.label}
              </span>
              <span
                style={{
                  fontSize: 10,
                  color: '#666',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {result.node.cluster}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
