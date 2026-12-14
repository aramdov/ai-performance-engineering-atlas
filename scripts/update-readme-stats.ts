/**
 * Updates the "What's in the graph" stats in README.md
 * by reading the actual counts from data/*.json.
 *
 * Usage: npx tsx scripts/update-readme-stats.ts
 */

import { readFileSync, writeFileSync } from 'fs';
import { join } from 'path';

const ROOT = join(import.meta.dirname, '..');
const DATA_DIR = join(ROOT, 'data');

const nodes = JSON.parse(readFileSync(join(DATA_DIR, 'nodes.json'), 'utf-8'));
const edges = JSON.parse(readFileSync(join(DATA_DIR, 'edges.json'), 'utf-8'));
const papers = JSON.parse(readFileSync(join(DATA_DIR, 'papers.json'), 'utf-8'));

const readme = readFileSync(join(ROOT, 'README.md'), 'utf-8');

const clusterCount = new Set(nodes.map((n: { cluster: string }) => n.cluster)).size;

const updated = readme
  .replace(
    /\*\*\d+ nodes\*\*/,
    `**${nodes.length} nodes**`
  )
  .replace(
    /across \d+ clusters/,
    `across ${clusterCount} clusters`
  )
  .replace(
    /\*\*\d+ directed edges\*\*/,
    `**${edges.length} directed edges**`
  )
  .replace(
    /\*\*\d+ (?:seminal )?papers\*\*/,
    `**${papers.length} papers**`
  );

if (updated === readme) {
  console.log('README.md stats already up to date.');
} else {
  writeFileSync(join(ROOT, 'README.md'), updated);
  console.log(`README.md updated: ${nodes.length} nodes, ${edges.length} edges, ${papers.length} papers.`);
}
