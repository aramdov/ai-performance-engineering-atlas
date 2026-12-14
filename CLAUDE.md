# perf-eng-graph

Interactive knowledge graph of HPC & LLM performance engineering techniques (React + D3.js + TypeScript + Vite).

## Data Model
- `data/nodes.json` — graph nodes (techniques, concepts, hardware, open problems)
- `data/edges.json` — directed relationships (enables, conflicts, prerequisite, subsumes, composable)
- `data/papers.json` — paper references linked from nodes via `paperIds`
- `src/types/graph.ts` — canonical TypeScript types for all graph entities

## Skills
- `/add-to-graph` — add a paper or concept to the graph (conservative: proposes changes, waits for approval before writing)

## Scripts
- `node scripts/validate-graph.ts` — validate graph integrity (orphaned edges, duplicate IDs, broken paperIds, invalid field values)
- `node scripts/update-readme-stats.ts` — sync README node/edge/paper/cluster counts from data files

## Conventions
- Node IDs: `snake_case` (e.g., `flash_attn`, `kv_cache`)
- Paper IDs: `snake_case`, typically with `_paper` suffix (e.g., `vllm_paper`)
- Descriptions: terse, technical, under 100 chars, no trailing period
- `oneLiner` (papers): include quantitative result where possible
- When adding data, append to JSON arrays — do not reorder existing entries
