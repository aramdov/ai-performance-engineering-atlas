# HPC & LLM Performance Engineering — Knowledge Graph

An interactive force-directed knowledge graph mapping the landscape of techniques, concepts, hardware constraints, and open problems in high-performance computing and LLM inference/training optimization.

![React](https://img.shields.io/badge/React-19-blue) ![TypeScript](https://img.shields.io/badge/TypeScript-strict-blue) ![D3](https://img.shields.io/badge/D3.js-v7-orange)

![Screenshot of the knowledge graph](docs/assets/default_screen.png)

<p align="center"><img src="docs/assets/demo.gif" alt="Interactive demo" width="800"></p>

## Why this exists

The performance engineering space for LLMs moves fast. Papers, techniques, and systems stack on top of each other in ways that aren't obvious — Flash Attention enables vLLM, speculative decoding conflicts with continuous batching, ZeRO stages form a subsumption chain. This graph puts all of it in one frame so you can see the relationships.

## What's in the graph

- **61 nodes** across 7 clusters: Memory, Parallelism, Quantization, Kernels, Inference, Systems, Foundational
- **78 directed edges** with 5 relationship types: enables, conflicts with, prerequisite for, subsumes, composable with
- **15 seminal papers** linked to relevant nodes (Flash Attention, ZeRO, PagedAttention, GPTQ, etc.)
- **Temporal layers**: pre-2020 / 2020–2022 / 2023+

### Node encoding

| Shape | Meaning |
|-------|---------|
| Hexagon | Technique |
| Circle | Concept |
| Square | Hardware constraint |
| Pentagon | Open problem |

| Color | Domain |
|-------|--------|
| Orange | Memory optimization |
| Blue | Parallelism |
| Purple | Quantization |
| Yellow | Scheduling / batching |
| Green | Kernels / compute |
| Cyan | Systems / frameworks |
| Red | Emerging / contested |
| White | Foundational |

## Getting started

```bash
cd perf-eng-graph
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

### Production build

```bash
npm run build    # outputs to dist/
npm run preview  # preview the production build locally
```

## How to use

- **Click a node** to see its description, key insight, paper references, and connections
- **Drag nodes** to rearrange the force layout
- **Zoom/pan** with scroll wheel and click-drag on background
- **`Cmd+K`** to open search — fuzzy matches on node labels and descriptions
- **Temporal filter** (top-right) dims nodes outside the selected era
- **Click background** to deselect and restore the full graph

## Project structure

```
perf-eng-graph/
  data/
    nodes.json          # Graph nodes with metadata, key insights, paper links
    edges.json          # Directed relationships between nodes
    papers.json         # Seminal paper references (title, authors, year, arXiv)
  src/
    types/graph.ts      # TypeScript domain model (GraphNode, GraphEdge, Paper, etc.)
    constants/colors.ts # Color scheme for nodes, edges, and clusters
    hooks/
      useGraphData.ts       # Loads and indexes JSON data
      useForceSimulation.ts # D3 force simulation with cluster gravity
    components/
      GraphCanvas.tsx    # Core SVG rendering (D3 imperative, React container)
      Legend.tsx          # Shape / color / edge type legend
      TemporalFilter.tsx # Era filter buttons
      NodeDetail.tsx     # Slide-in drill-down panel
      SearchBar.tsx      # Fuzzy search with keyboard navigation
    App.tsx              # Composition root
```

## Adding content

All content lives in `data/`. No code changes needed to add nodes, edges, or papers.

### Add a node

Add an entry to `data/nodes.json`:

```json
{
  "id": "ring_attention",
  "label": "Ring Attention",
  "shape": "hexagon",
  "color": "parallelism",
  "cluster": "parallelism",
  "era": "2023+",
  "description": "Distribute attention computation across GPUs in a ring topology for long sequences",
  "keyInsight": "Each GPU only needs to hold 1/N of the KV cache...",
  "paperIds": ["ring_attention_paper"]
}
```

### Add an edge

Add an entry to `data/edges.json`:

```json
{ "source": "context_par", "target": "ring_attention", "type": "enables" }
```

### Add a paper

Add an entry to `data/papers.json`:

```json
{
  "id": "ring_attention_paper",
  "title": "Ring Attention with Blockwise Transformers for Near-Infinite Context",
  "authors": "Liu et al.",
  "year": 2023,
  "arxiv": "2310.01889",
  "oneLiner": "Overlaps communication with blockwise attention computation in a ring for linear memory scaling"
}
```

### Valid values

- **shape**: `hexagon` | `circle` | `square` | `pentagon`
- **color**: `memory` | `parallelism` | `quantization` | `scheduling` | `kernel` | `system` | `emerging` | `foundational`
- **cluster**: `memory` | `parallelism` | `quantization` | `kernel` | `inference` | `systems` | `foundational`
- **era**: `pre2020` | `2020-2022` | `2023+`
- **edge type**: `enables` | `conflicts` | `prerequisite` | `subsumes` | `composable`

## Tech stack

- **React 19** + **TypeScript** (strict mode) — component composition and type safety
- **D3.js v7** — force simulation, SVG rendering, zoom/pan/drag
- **Vite** — build tool with hot reload

The D3/React boundary follows the standard pattern: React owns the `<svg>` container and state, D3 owns the SVG contents via imperative `useEffect` hooks. This avoids React re-renders on every simulation tick (~60fps).

## License

MIT
