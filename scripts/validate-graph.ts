/**
 * Validates graph data integrity: no orphaned edges, no duplicate IDs,
 * all paperIds reference existing papers, all field values are valid.
 *
 * Usage: npx tsx scripts/validate-graph.ts
 */

import { readFileSync } from 'fs';
import { join } from 'path';

const DATA_DIR = join(import.meta.dirname, '..', 'data');

interface Node {
  id: string;
  label: string;
  shape: string;
  color: string;
  cluster: string;
  era: string;
  description: string;
  keyInsight?: string;
  paperIds?: string[];
}

interface Edge {
  source: string;
  target: string;
  type: string;
  note?: string;
}

interface Paper {
  id: string;
  title: string;
  authors: string;
  year: number;
  venue?: string;
  doi?: string;
  arxiv?: string;
  url?: string;
  oneLiner: string;
}

const VALID_SHAPES = new Set(['hexagon', 'circle', 'square', 'pentagon']);
const VALID_COLORS = new Set(['memory', 'parallelism', 'quantization', 'scheduling', 'kernel', 'system', 'emerging', 'foundational', 'data_io', 'infra']);
const VALID_CLUSTERS = new Set(['memory', 'parallelism', 'quantization', 'kernel', 'inference', 'systems', 'foundational', 'data_io', 'infra']);
const VALID_ERAS = new Set(['pre2020', '2020-2022', '2023-2024', '2025+']);
const VALID_EDGE_TYPES = new Set(['enables', 'conflicts', 'prerequisite', 'subsumes', 'composable']);

function loadJSON<T>(filename: string): T {
  return JSON.parse(readFileSync(join(DATA_DIR, filename), 'utf-8'));
}

let errors = 0;
let warnings = 0;

function error(msg: string) {
  console.error(`  ERROR: ${msg}`);
  errors++;
}

function warn(msg: string) {
  console.warn(`  WARN:  ${msg}`);
  warnings++;
}

// Load data
const nodes = loadJSON<Node[]>('nodes.json');
const edges = loadJSON<Edge[]>('edges.json');
const papers = loadJSON<Paper[]>('papers.json');

const nodeIds = new Set(nodes.map(n => n.id));
const paperIds = new Set(papers.map(p => p.id));

// --- Node validation ---
console.log(`\nNodes (${nodes.length}):`);

const seenNodeIds = new Set<string>();
for (const node of nodes) {
  if (seenNodeIds.has(node.id)) error(`Duplicate node ID: "${node.id}"`);
  seenNodeIds.add(node.id);

  if (!node.id || !node.label || !node.description) {
    error(`Node "${node.id}" missing required fields`);
  }
  if (!VALID_SHAPES.has(node.shape)) error(`Node "${node.id}" invalid shape: "${node.shape}"`);
  if (!VALID_COLORS.has(node.color)) error(`Node "${node.id}" invalid color: "${node.color}"`);
  if (!VALID_CLUSTERS.has(node.cluster)) error(`Node "${node.id}" invalid cluster: "${node.cluster}"`);
  if (!VALID_ERAS.has(node.era)) error(`Node "${node.id}" invalid era: "${node.era}"`);

  if (node.description && node.description.length > 105) {
    warn(`Node "${node.id}" description exceeds 105 chars (${node.description.length})`);
  }
  if (node.description && node.description.endsWith('.')) {
    warn(`Node "${node.id}" description has trailing period`);
  }

  if (node.paperIds) {
    for (const pid of node.paperIds) {
      if (!paperIds.has(pid)) error(`Node "${node.id}" references unknown paper: "${pid}"`);
    }
  }
}

// --- Edge validation ---
console.log(`Edges (${edges.length}):`);

const seenEdges = new Set<string>();
for (const edge of edges) {
  const key = `${edge.source}->${edge.target}`;
  if (seenEdges.has(key)) error(`Duplicate edge: ${key}`);
  seenEdges.add(key);

  if (!nodeIds.has(edge.source)) error(`Edge ${key} — unknown source: "${edge.source}"`);
  if (!nodeIds.has(edge.target)) error(`Edge ${key} — unknown target: "${edge.target}"`);
  if (!VALID_EDGE_TYPES.has(edge.type)) error(`Edge ${key} — invalid type: "${edge.type}"`);
  if (edge.source === edge.target) error(`Edge ${key} — self-loop`);
}

// --- Paper validation ---
console.log(`Papers (${papers.length}):`);

const seenPaperIds = new Set<string>();
for (const paper of papers) {
  if (seenPaperIds.has(paper.id)) error(`Duplicate paper ID: "${paper.id}"`);
  seenPaperIds.add(paper.id);

  if (!paper.id || !paper.title || !paper.authors || !paper.year || !paper.oneLiner) {
    error(`Paper "${paper.id}" missing required fields`);
  }
}

// --- Cross-reference warnings ---
console.log('Cross-references:');

// Papers not referenced by any node
for (const paper of papers) {
  const referenced = nodes.some(n => n.paperIds?.includes(paper.id));
  if (!referenced) warn(`Paper "${paper.id}" not referenced by any node`);
}

// Nodes with no edges (isolated)
for (const node of nodes) {
  const hasEdge = edges.some(e => e.source === node.id || e.target === node.id);
  if (!hasEdge) warn(`Node "${node.id}" has no edges (isolated)`);
}

// --- Summary ---
console.log(`\n${'='.repeat(40)}`);
if (errors === 0 && warnings === 0) {
  console.log('All checks passed.');
} else {
  if (errors > 0) console.log(`${errors} error(s)`);
  if (warnings > 0) console.log(`${warnings} warning(s)`);
}

process.exit(errors > 0 ? 1 : 0);
