import { useEffect, useMemo, useRef, useState } from 'react';
import type { GraphNode, Paper } from '../types/graph';
import { CLUSTER_COLORS, CLUSTER_LABELS } from '../constants/colors';
import { Icon, Shape } from './Icon';

interface SearchBarProps {
  nodes: GraphNode[];
  paperIndex: Map<string, Paper>;
  onSelect: (id: string, paper?: string) => void;
}

const normalize = (s: string) => s.toLowerCase().replace(/[\s_-]/g, '');

function search(nodes: GraphNode[], paperIndex: Map<string, Paper>, query: string) {
  const term = normalize(query);
  return nodes.map(node => {
    const label = normalize(node.label);
    const paper = node.paperIds?.map(id => paperIndex.get(id))
      .find(p => p && normalize(p.title + ' ' + p.authors).includes(term));
    const rank = label === term ? 0 : label.startsWith(term) ? 1 : label.includes(term) ? 2 :
      paper ? 3 : normalize(node.description).includes(term) ? 4 :
        node.keyInsight && normalize(node.keyInsight).includes(term) ? 5 : 6;
    return { node, paper: rank === 3 ? paper : undefined, rank };
  }).filter(item => item.rank < 6).sort((a, b) => a.rank - b.rank);
}

export function SearchBar({ nodes, paperIndex, onSelect }: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [highlight, setHighlight] = useState(0);
  const [open, setOpen] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const results = useMemo(() => search(nodes, paperIndex, query), [nodes, paperIndex, query]);
  const show = open && !!query.trim();

  useEffect(() => {
    function keydown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k' && !document.querySelector('dialog[open]')) {
        e.preventDefault();
        input.current?.focus();
        input.current?.select();
      }
    }
    window.addEventListener('keydown', keydown);
    return () => window.removeEventListener('keydown', keydown);
  }, []);

  function choose(i: number) {
    const result = results[i];
    if (result) {
      onSelect(result.node.id, result.paper?.id);
      input.current?.blur();
    }
  }

  return <div className={'search' + (open ? ' searching' : '')}>
    <Icon name="search" size={19} />
    <input ref={input} role="combobox" aria-label="Search nodes and papers"
      aria-expanded={show} aria-controls="results" aria-autocomplete="list"
      aria-activedescendant={show && results.length ? 'match-' + highlight : undefined}
      placeholder="Search nodes and papers…" value={query}
      onFocus={() => setOpen(true)} onBlur={() => { setOpen(false); setQuery(''); setHighlight(0); }}
      onChange={e => { setQuery(e.target.value); setHighlight(0); }}
      onKeyDown={e => {
        if (e.key === 'Escape') { e.stopPropagation(); input.current?.blur(); }
        if (!show || !results.length) return;
        if (e.key === 'Enter') choose(highlight);
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          const i = (highlight + (e.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length;
          setHighlight(i);
          document.getElementById('match-' + i)?.scrollIntoView({ block: 'nearest' });
        }
      }} />
    {open ? <button title="Close search" onMouseDown={e => e.preventDefault()} onClick={() => input.current?.blur()}>
      <Icon name="close" size={16} /></button> : <kbd>{/Mac|iPhone|iPad/.test(navigator.platform) ? '⌘ K' : 'Ctrl K'}</kbd>}
    {show && <div id="results" className="results popover" role="listbox" onMouseDown={e => e.preventDefault()}>
      {!results.length && <p>No matches. Try a technique, paper title or author.</p>}
      {results.map(({ node, paper }, i) =>
        <div id={'match-' + i} key={node.id} role="option" aria-selected={highlight === i}
          onMouseMove={() => setHighlight(i)} onClick={() => choose(i)}>
          <Shape shape={node.shape} color={CLUSTER_COLORS[node.cluster]} />
          <div>{node.label}<small>{paper ? paper.title : CLUSTER_LABELS[node.cluster]}</small></div>
        </div>)}
    </div>}
  </div>;
}
