import type { NodeShape } from '../types/graph';

const paths = {
  search: 'M20 20l-5-5 M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0',
  panel: 'M5 4h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V6q0-2 2-2 M9 4v16',
  graph: 'M14 5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0 M7 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0 M22 16a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0 M5.8 15.7l4.5-8.4 M13 7l5 7 M7 17.7l10-1.4',
  list: 'M9 6h12M9 12h12M9 18h12 M3 6h1M3 12h1M3 18h1',
  book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  down: 'M6 9l6 6 6-6',
  arrow: 'M4 12h16m-6-6 6 6-6 6',
  external: 'M5 19 19 5M6 5h13v13',
  close: 'M6 6l12 12M18 6 6 18',
  expand: 'M9 4H4v5M15 4h5v5M4 15v5h5M20 15v5h-5',
  collapse: 'M4 9h5V4M20 9h-5V4M9 20v-5H4M15 20v-5h5',
  minus: 'M5 12h14', plus: 'M5 12h14M12 5v14',
  fit: 'M8 3H5q-2 0-2 2v3M16 3h3q2 0 2 2v3M3 16v3q0 2 2 2h3M21 16v3q0 2-2 2h-3 M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  settings: 'M3 7h4m5 0h9M3 17h9m5 0h4M12 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M17 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
  calendar: 'M6 5h12q3 0 3 3v10q0 3-3 3H6q-3 0-3-3V8q0-3 3-3M8 3v4M16 3v4M3 10h18',
  nodes: 'M9 8a3 3 0 1 1-6 0 3 3 0 1 1 6 0M21 8a3 3 0 1 1-6 0 3 3 0 1 1 6 0M15 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  link: 'M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2 M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2',
  paper: 'M14 2H5v20h14V7l-5-5v5h5M9 12h6m-6 4h6',
  check: 'm4 12 5 5 11-11',
  reset: 'M4 10a8 8 0 1 1 1 7M4 4v6h6',
};

export function Icon({ name, size = 18 }: { name: keyof typeof paths; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d={paths[name]} />
  </svg>;
}

const symbols = {
  hexagon: 'M0-10 8.66-5V5L0 10-8.66 5V-5Z',
  circle: 'M10 0A10 10 0 1 1-10 0A10 10 0 1 1 10 0',
  square: 'M-8.5-8.5h17v17h-17Z',
  pentagon: 'M0-10 9.51-3.09 5.88 8.09-5.88 8.09-9.51-3.09Z',
};

export function SymbolPath({ shape }: { shape: NodeShape }) {
  return <path d={symbols[shape]} strokeLinejoin="round" />;
}

export function Shape({ shape, color }: { shape: NodeShape; color?: string }) {
  return <svg aria-hidden="true" width="16" height="16" viewBox="-12 -12 24 24"
    fill={color ?? 'none'} stroke={color ?? 'currentColor'} strokeWidth={color ? 0 : 2}>
    <SymbolPath shape={shape} />
  </svg>;
}
