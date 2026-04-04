---
name: paper-discovery
description: Find papers from multiple sources, triage, create scored reading list.
requires: [arxiv, openalex]
composes: []
output: workspace note at research/discovery/<topic>
prompts: []
---

# Paper Discovery

## When to Use
- Starting research on a new topic
- Expanding bibliography for a review
- Looking for recent work in a subfield
- Building a reading list before deep analysis

## When NOT to Use
- You already have a curated list from the user
- The topic is so narrow that only 1-2 papers exist (just use arxiv directly)
- You need citation graphs (use openalex tools directly)

## Purpose

Multi-source paper search with deduplication, relevance scoring, and structured
output. Produces a discovery note that downstream skills (paper-analysis,
literature-review) can consume.

## Procedure

### Step 0: Load Context
Read tool docs for the sources you'll use:
- `files_cat("/global/tools/arxiv.md")`
- `files_cat("/global/tools/openalex.md")`

### Step 1: Scope the Search
Ask the user (or read from research-plan.md) for:
- Topic and subtopics
- Time range (default: last 5 years)
- Must-include papers (if any)
- Scope constraints (e.g., only empirical, only theoretical)

Identify 2-3 search angles:
- Broad term (e.g., "sparse attention")
- Specific technique (e.g., "linear attention complexity")
- Key authors (if known)

### Step 2: Multi-Source Search
For each search angle, query multiple sources:

```
run(tool="arxiv__search_papers", params={"query": "<angle>", "top_k": 15})
run(tool="openalex__search_papers", params={"query": "<angle>", "top_k": 15})
```

Collect all results before processing.

### Step 3: Deduplicate and Triage
- Deduplicate by title similarity (same paper may appear on both sources)
- For each unique paper, read the abstract:
  ```
  run(tool="arxiv__get_paper", params={"arxiv_id": "<id>"})
  ```
  or
  ```
  run(tool="openalex__get_paper", params={"openalex_id": "<id>"})
  ```
- Score relevance 1-5 based on abstract (not title alone)
- Record all results in the discovery note

### Step 4: Identify Top Candidates
- Rank papers by relevance score
- Flag top 5-8 for deep analysis (paper-analysis skill)
- Note why each top candidate matters

### Step 5: Save Discovery Note
Create a workspace note with the schema below:
```
notes_create(title="discovery-<topic>", content="<html>", folder="research/discovery")
```

## Output Format

```
# Discovery: <topic>

## Search Parameters
- Queries: [list of search angles used]
- Sources: [arxiv, openalex]
- Date range: <range>
- Search date: <today>

## Results
| # | Paper | Source | Year | Relevance (1-5) | Summary | arxiv_id |
|---|-------|--------|------|-----------------|---------|----------|
| 1 | Title | arxiv | 2024 | 5 | One-sentence abstract summary | 2401.xxxxx |
| ... | ... | ... | ... | ... | ... | ... |

## Top Candidates (for deep analysis)
1. arxiv_id — why this paper is priority
2. arxiv_id — why this paper is priority
...

## Gaps
- Topics not well covered by search results
- Search angles that returned few results
```

## Examples

**Input**: "Find papers on mixture of experts for language models"

**Search angles**:
1. "mixture of experts language model" (broad)
2. "sparse MoE transformer scaling" (specific technique)
3. Search by author: "Noam Shazeer" (key author)

**Expected output**: Discovery note with 15-30 unique papers scored 1-5, top 5-8
flagged for deep analysis, gaps identified (e.g., "few papers on MoE for small
models — most work focuses on large-scale").

**Failure case**: Search for "quantum error correction with topological codes" on
arxiv returns many results but openalex returns few (different naming). Solution:
try alternative terms ("topological quantum codes", "surface codes").

## Verification Checklist
- [ ] At least 2 sources used per search angle
- [ ] Each paper has abstract-based summary (not title-only)
- [ ] Relevance scores based on abstract reading, not guessing
- [ ] Top candidates have explicit reasons for priority
- [ ] Gaps section identifies what was NOT found
- [ ] Note saved with all required schema fields

## When Stuck
- If search returns < 3 results: broaden query, try synonyms, try different sources
- If papers are inaccessible: note gap in log, try alternative sources
- If too many results (>50): narrow with categories, date range, or more specific terms
- If sources disagree on paper details: prefer arxiv for metadata, openalex for citations
- Always: record what you searched and what you found, even if results are poor

## Integration
- Upstream: called by `research-orchestrator`, `literature-review`
- Downstream: feeds into `paper-analysis` for top-priority papers
- Artifact handoff: discovery note must include `arxiv_id` column for paper-analysis
