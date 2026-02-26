---
name: add-to-graph
description: Add a new paper or concept to the HPC/LLM performance engineering knowledge graph. Use when the user says "add this paper", "add to graph", provides an arXiv link to integrate, or invokes /add-to-graph. Handles paper entry, node creation, edge discovery, and validation. One paper/concept at a time, conservative mode (propose then confirm).
---

# Add to Graph

Add a paper or concept to the perf-eng-graph knowledge graph. Conservative mode: propose all changes, wait for explicit approval before writing.

## Project paths

- Nodes: `data/nodes.json`
- Edges: `data/edges.json`
- Papers: `data/papers.json`
- Schema reference: read `references/schema.md` in this skill directory for all valid field values

## Workflow

### 1. Gather input

Accept one of:
- arXiv URL or ID (e.g., `2205.14135`)
- Paper title + authors
- Concept name + description

If given an arXiv URL/ID, use WebFetch to read the abstract page at `https://arxiv.org/abs/<id>`.

### 2. Read current graph state

Read all three data JSON files and `references/schema.md` to understand:
- What nodes already exist (avoid duplicates)
- What clusters/categories are populated
- What edges exist (to discover connection points)

### 3. Analyze and classify

For the paper/concept, determine:

**Paper entry** (if applicable):
- `id`: snake_case, e.g., `ring_attention_paper`
- `title`, `authors` (use "LastName et al." for 3+ authors), `year`, `venue`, `arxiv`
- `oneLiner`: one sentence with core contribution + quantitative result

**New nodes** (1-3 typically):
- Core technique(s) introduced by the paper
- Classify each: shape, color, cluster, era per schema.md
- Write concise `description` (one sentence, under 100 chars, no period)
- Write `keyInsight` only if there's a non-obvious "aha" worth preserving
- Link `paperIds` to the paper entry

**New edges** — the critical reasoning step:
- For each new node, consider relationships to ALL existing nodes
- Use the 5 edge types precisely (see schema.md for semantics)
- Typically 2-6 edges per new node
- Direction matters: `source` → `target` follows the semantic

### 4. Present proposal

Format clearly using this structure:

```
## Proposed additions

### Paper
- id: ...
- title: ...
- oneLiner: ...

### New nodes
1. **Node Label** (`node_id`)
   - shape: hexagon | color: memory | cluster: memory | era: 2023+
   - description: ...
   - keyInsight: ... (if any)

### New edges
| source | target | type | rationale |
|--------|--------|------|-----------|
| existing_node | new_node | enables | brief why |
```

**Stop and wait for explicit approval.** Do NOT write any files until the user confirms.

### 5. Write changes (after approval only)

1. Read each JSON file fresh (may have changed since step 2)
2. Append new entries — do NOT reorder or reformat existing entries
3. Write back with consistent formatting matching existing style
4. Run validator: `npx tsx scripts/validate-graph.ts` from project root
5. Update README stats: `npx tsx scripts/update-readme-stats.ts` from project root

### 6. Report

Show what was written, validator output, and README stats update. Fix any issues the validator finds.

## Quality guidelines

- Match the terse, technical voice of existing entries — no hype
- `oneLiner` should include a quantitative claim where possible
- `description` is UI-visible — keep under 100 chars
- Prefer connecting to existing nodes over creating orphan subgraphs
- When in doubt about an edge, omit it — false connections are worse than missing ones
- Do not create nodes for things essentially the same as existing nodes
