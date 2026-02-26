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
| `emerging` | New/contested | #ef4444 (red) |
| `foundational` | Core concepts | #e2e8f0 (white) |

## Cluster names
| Value | Spatial group |
|-------|---------------|
| `memory` | Memory techniques |
| `parallelism` | Parallel strategies |
| `quantization` | Quantization methods |
| `kernel` | Kernel/compute |
| `inference` | Serving/inference |
| `systems` | Frameworks |
| `foundational` | Core concepts |

## Eras
| Value | Period |
|-------|--------|
| `pre2020` | Before 2020 |
| `2020-2022` | 2020 through 2022 |
| `2023+` | 2023 and beyond |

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
**Paper**: venue, doi, arxiv
