import { useEffect, useMemo, useState } from 'react';
import { useGraphData } from './hooks/useGraphData';
import { GraphCanvas } from './components/GraphCanvas';
import { Sidebar, Guide } from './components/Legend';
import { TemporalFilter } from './components/TemporalFilter';
import { NodeDetail } from './components/NodeDetail';
import { SearchBar } from './components/SearchBar';
import { IndexView } from './components/IndexView';
import { Icon } from './components/Icon';
import type { Filters } from './types/graph';

const defaults: Filters = { cluster: 'all', shape: 'all', era: 'all' };
const mobile = () => matchMedia('(max-width: 900px)').matches;

function App() {
  const { nodes, edges, papers, paperIndex } = useGraphData();
  const [id, setId] = useState(() => location.hash.slice(1));
  const [paperId, setPaperId] = useState<string>();
  const [filters, setFilters] = useState(defaults);
  const [index, setIndex] = useState(false);
  const [sidebar, setSidebar] = useState(() => !mobile());
  const [guide, setGuide] = useState(false);
  const [settings, setSettings] = useState(false);
  const [labels, setLabels] = useState(true);
  const [links, setLinks] = useState(true);
  const [expanded, setExpanded] = useState(false);

  const filtered = Object.values(filters).some(f => f !== 'all');
  const selected = nodes.find(n => n.id === id);
  const visible = useMemo(() => nodes.filter(n =>
    (filters.era === 'all' || filters.era === n.era) &&
    (filters.cluster === 'all' || filters.cluster === n.cluster) &&
    (filters.shape === 'all' || filters.shape === n.shape)), [nodes, filters]);
  const matches = useMemo(() => new Set(visible.map(n => n.id)), [visible]);
  const count = edges.filter(e => matches.has(e.source) && matches.has(e.target)).length;
  const references = new Set(visible.flatMap(n => n.paperIds ?? []));
  const shownPapers = papers.filter(p => references.has(p.id));

  function select(id: string | null, paper?: string) {
    setPaperId(paper);
    setId(id ?? '');
    if (id && !matches.has(id)) setFilters(defaults);
    if (id !== location.hash.slice(1)) {
      const path = location.pathname + location.search;
      if (id) history.pushState(null, '', path + '#' + id);
      else if (location.hash) history.replaceState(null, '', path);
    }
    if (mobile()) setSidebar(false);
  }

  function update(patch: Partial<Filters>) {
    setFilters({ ...filters, ...patch });
    select(null);
  }

  useEffect(() => {
    const mq = matchMedia('(max-width: 900px)');
    const resize = () => {
      setSidebar(!mq.matches);
      if (mq.matches) setExpanded(false);
    };
    function restore() {
      setId(location.hash.slice(1));
      setPaperId(undefined);
      setFilters(defaults);
    }
    function closeSettings(e: PointerEvent) {
      if (!(e.target as Element).closest('.settings')) setSettings(false);
    }
    mq.addEventListener('change', resize);
    window.addEventListener('hashchange', restore);
    window.addEventListener('pointerdown', closeSettings);
    return () => {
      mq.removeEventListener('change', resize);
      window.removeEventListener('hashchange', restore);
      window.removeEventListener('pointerdown', closeSettings);
    };
  }, []);

  useEffect(() => {
    function escape(event: KeyboardEvent) {
      if (event.key !== 'Escape' || guide) return;
      if (settings) setSettings(false);
      else if (sidebar && mobile()) setSidebar(false);
      else if (selected) select(null);
      else setExpanded(false);
    }
    window.addEventListener('keydown', escape);
    return () => window.removeEventListener('keydown', escape);
  });

  return <div className={expanded ? 'app expanded' : 'app'}>
    <header>
      <div className="brand">
        <img src="/atlas.svg" alt="" width="29" height="29" />Performance Atlas
        <button data-filtered={filtered} aria-expanded={sidebar} title="Toggle filters" onClick={() => setSidebar(!sidebar)}><Icon name="panel" /></button>
      </div>
      <SearchBar nodes={nodes} paperIndex={paperIndex} onSelect={select} />
      <nav aria-label="View">
        <button aria-pressed={!index} onClick={() => setIndex(false)}><Icon name="graph" size={17} />Graph</button>
        <button aria-pressed={index} onClick={() => { setSettings(false); setIndex(true); }}><Icon name="list" size={17} />Index</button>
      </nav>
      <button className="help" title="Atlas guide" onClick={() => setGuide(true)}><Icon name="book" /> <span>Guide</span></button>
    </header>
    <div className="workspace">
      {sidebar && <>
        <div className="shade" onClick={() => setSidebar(false)} />
        <Sidebar nodes={nodes} filters={filters} update={update} reset={() => update(defaults)} close={() => setSidebar(false)} />
      </>}
      <main className={index ? 'index' : 'graph'}>
        <div className="toolbar">
          <div className="title">
            <h1>HPC &amp; LLM Performance</h1>
            <div className="stats" aria-live="polite">
              <span><Icon name="nodes" size={15} />{visible.length} {visible.length === 1 ? 'node' : 'nodes'}</span>
              <span><Icon name="link" size={14} />{count} {count === 1 ? 'connection' : 'connections'}</span>
              <span><Icon name="paper" size={14} />{shownPapers.length} {shownPapers.length === 1 ? 'paper' : 'papers'}</span>
            </div>
          </div>
          <div className="actions">
            {filtered && (!sidebar || expanded) && <button className="dock" title="Reset filters" onClick={() => update(defaults)}><Icon name="reset" size={16} /></button>}
            <TemporalFilter era={filters.era} change={era => update({ era })} />
            {!index && <>
              <div className="settings">
                <button className="dock" title="Display settings" aria-expanded={settings} onClick={() => setSettings(!settings)}><Icon name="settings" /></button>
                {settings && <div className="popover">
                  <button aria-pressed={labels} onClick={() => setLabels(!labels)}>Node labels {labels && <Icon name="check" size={16} />}</button>
                  {!selected && <button aria-pressed={links} onClick={() => setLinks(!links)}>Connections {links && <Icon name="check" size={16} />}</button>}
                </div>}
              </div>
              <button className="dock expand" title={expanded ? 'Exit focus mode' : 'Focus mode'} onClick={() => setExpanded(!expanded)}>
                <Icon name={expanded ? 'collapse' : 'expand'} />
              </button>
            </>}
          </div>
        </div>
        {!visible.length ? <div className="empty"><h2>No matching nodes</h2>
          <button onClick={() => update(defaults)}>Reset filters</button></div> :
          index ? <IndexView nodes={visible} edges={edges} papers={shownPapers} selected={selected?.id ?? null} onSelect={select} /> :
          <div className="map">
            <GraphCanvas nodes={nodes} edges={edges} matches={matches} selected={selected?.id ?? null}
              onSelect={select} labels={labels} links={links} />
          </div>}
      </main>
      {selected && <NodeDetail key={selected.id + (paperId ?? '')} node={selected} edges={edges} nodes={nodes}
        paperIndex={paperIndex} paperId={paperId} onClose={() => select(null)} onSelect={select} />}
    </div>
    {guide && <Guide close={() => setGuide(false)} />}
  </div>;
}
export default App;
