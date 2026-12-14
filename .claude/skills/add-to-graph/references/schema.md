# Graph Schema Reference

## Node shapes
| Shape | Meaning |
|-------|---------|
| `hexagon` | Technique (actionable method) |
| `circle` | Concept (theoretical idea, metric) |
| `square` | Hardware constraint |
| `pentagon` | Open problem / contested area |

## Color categories
| Value | Domain | Hex |
|-------|--------|-----|
| `memory` | Memory optimization | #f59e0b (orange) |
| `parallelism` | Distributed/parallel | #3b82f6 (blue) |
| `quantization` | Precision reduction | #a855f7 (purple) |
| `scheduling` | Batching/scheduling | #eab308 (yellow) |
| `kernel` | GPU kernels/compute | #10b981 (green) |
| `system` | Frameworks/systems | #06b6d4 (cyan) |
| `data_io` | Data loading & host-device I/O | #ec4899 (pink) |
| `infra` | Profiling & cluster infrastructure | #14b8a6 (teal) |
| `emerging` | New/contested | #ef4444 (red) |
| `foundational` | Core concepts | #e2e8f0 (white) |

## Cluster names
| Value | Spatial group |
|-------|---------------|
| `memory` | Memory & Attention |
| `parallelism` | Parallelism & Comms |
| `quantization` | Quantization |
| `kernel` | Kernels & Compilers |
| `inference` | Inference & Serving |
| `systems` | Frameworks & Engines |
| `foundational` | Foundational |
| `data_io` | Data & Host I/O |
| `infra` | Profiling & Infra |

## Eras
| Value | Period |
|-------|--------|
| `pre2020` | Before 2020 |
| `2020-2022` | 2020 through 2022 |
| `2023-2024` | 2023 through 2024 |
| `2025+` | 2025 and beyond |

## Edge types
| Type | Semantics | Direction |
|------|-----------|-----------|
| `enables` | A directly makes B possible | A → B |
| `conflicts` | A and B are incompatible | A ↔ B (pick one direction) |
| `prerequisite` | A must exist before B | A → B |
| `subsumes` | A is a strict improvement over B | B → A (newer subsumes older) |
| `composable` | A and B work well together | A ↔ B (pick one direction) |

## ID conventions
- Nodes: `snake_case`, short, e.g., `flash_attn`, `kv_cache`, `tensor_par`
- Papers: `snake_case` + `_paper` suffix, e.g., `flash_attention_v1`, `vllm_paper`
- Edges have no ID — identified by (source, target) pair

## Required fields
**Node**: id, label, shape, color, cluster, era, description
**Edge**: source, target, type
**Paper**: id, title, authors, year, oneLiner

## Optional fields
**Node**: keyInsight, paperIds
**Edge**: note
**Paper**: venue, doi, arxiv, url
