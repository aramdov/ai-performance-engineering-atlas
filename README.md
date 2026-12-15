# HPC & LLM Performance Engineering — Knowledge Graph

An interactive force-directed knowledge graph mapping the landscape of techniques, concepts, hardware constraints, and open problems in high-performance computing and LLM inference/training optimization.

**▶ Live demo: [perf-eng-graph.onrender.com](https://perf-eng-graph.onrender.com)**

[![Live demo](https://img.shields.io/badge/demo-live-brightgreen)](https://perf-eng-graph.onrender.com) ![React](https://img.shields.io/badge/React-19-blue) ![TypeScript](https://img.shields.io/badge/TypeScript-strict-blue) ![D3](https://img.shields.io/badge/D3.js-v7-orange)

![Screenshot of the knowledge graph](docs/assets/default_screen.png)

<p align="center"><img src="docs/assets/demo.gif" alt="Interactive demo" width="800"></p>

## Why this exists

The performance engineering space for LLMs moves fast. Papers, techniques, and systems stack on top of each other in ways that aren't obvious — Flash Attention enables vLLM, speculative decoding conflicts with continuous batching, ZeRO stages form a subsumption chain. This graph puts all of it in one frame so you can see the relationships.

## What's in the graph

- **139 nodes** across 9 clusters: Memory & Attention, Parallelism & Comms, Quantization, Kernels & Compilers, Inference & Serving, Frameworks & Engines, Foundational, Data & Host I/O, Profiling & Infra
- **324 directed edges** with 5 relationship types: enables, conflicts with, prerequisite for, subsumes, composable with
- **117 papers** linked to relevant nodes (FlashAttention 1–4, ZeRO, PagedAttention, DeepSeek-V3/MLA, NSA, MoBA, Eagle 1–3, KernelBench, NCCL internals, etc.)
- **Temporal layers**: pre-2020 / 2020–2022 / 2023–2024 / 2025+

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
| Pink | Data & Host I/O |
| Teal | Profiling & Infra |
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

- **Click a node** to see its description, key insight, paper references, and clickable connections with edge rationales
- **Hover a node** for quick neighbor highlighting and a tooltip summary
- **Drag nodes** to rearrange the force layout
- **Zoom/pan** with scroll wheel and click-drag on background (or use **Reset / Fit View**)
- **`Cmd+K`** to open search — matches node labels, descriptions, insights, and paper titles/authors
- **Temporal & Cluster filters** (top-right) dim nodes outside the selected era or cluster
- **Click background** to deselect and restore the full graph

## Project structure

```
perf-eng-graph/
  data/
    nodes.json          # Graph nodes with metadata, key insights, paper links
    edges.json          # Directed relationships between nodes
    papers.json         # Paper references (title, authors, year, arXiv)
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
  "era": "2023-2024",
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
- **color**: `memory` | `parallelism` | `quantization` | `scheduling` | `kernel` | `system` | `data_io` | `infra` | `emerging` | `foundational`
- **cluster**: `memory` | `parallelism` | `quantization` | `kernel` | `inference` | `systems` | `foundational` | `data_io` | `infra`
- **era**: `pre2020` | `2020-2022` | `2023-2024` | `2025+`
- **edge type**: `enables` | `conflicts` | `prerequisite` | `subsumes` | `composable`

## Tech stack

- **React 19** + **TypeScript** (strict mode) — component composition and type safety
- **D3.js v7** — force simulation, SVG rendering, zoom/pan/drag
- **Vite** — build tool with hot reload

The D3/React boundary follows the standard pattern: React owns the `<svg>` container and state, D3 owns the SVG contents via imperative `useEffect` hooks. This avoids React re-renders on every simulation tick (~60fps).

## License

MIT
