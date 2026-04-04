---
name: paper-analysis
description: Download, index, and extract claims/methods/gaps from a single paper.
requires: [arxiv, search, annotation]
composes: [verification-cascade]
output: workspace note at research/papers/<arxiv_id>
prompts: [working-methodology, verification-standards]
---

# Paper Analysis

## When to Use
- Deep-reading a paper identified by paper-discovery
- Extracting specific claims, methods, or results from a paper
- Building evidence for a literature review

## When NOT to Use
- You just need the abstract (use `arxiv__get_paper` directly)
- You're scanning many papers for relevance (use paper-discovery)

## Purpose

Download and index a paper, then systematically extract its key claims, methods,
limitations, and connections. Produces an analysis note with verified claims that
downstream skills (literature-review) can synthesize.

## Procedure

### Step 0: Load Context
```
files_cat(path="/global/prompts/working-methodology.md")
files_cat(path="/global/prompts/verification-standards.md")
files_cat(path="/global/tools/arxiv.md")
files_cat(path="/global/tools/search.md")
```

### Step 1: Download and Index
```
run(tool="arxiv__download_and_index_paper", params={"arxiv_id": "<id>"})
```
Wait for indexing to complete. This makes the paper searchable.

### Step 2: Read Structure
```
run(tool="search__get_document_structure", params={"source_id": "<source_id>"})
```
Understand the paper's organization before diving in.

### Step 3: Extract Key Claims
Read relevant sections using the search tool:
```
run(tool="search__search_documents", params={"query": "main contribution", "source_ids": ["<id>"]})
run(tool="search__search_documents", params={"query": "results", "source_ids": ["<id>"]})
```

For each key claim:
- State the claim precisely
- Note the evidence provided (experiment, proof, citation)
- Assign initial verification level (L1 from reading the source directly)
- Flag claims that need cross-referencing (L2+)

### Step 4: Extract Methods
- What approach does the paper use?
- What are the key assumptions?
- What data/benchmarks are used?
- What are the baselines?

### Step 5: Identify Gaps and Limitations
- What does the paper explicitly acknowledge as limitations?
- What limitations are NOT acknowledged but apparent?
- What follow-up questions does this raise?

### Step 6: Verify Key Claims (if needed)
For claims central to your research question, load the verification-cascade skill:
```
files_cat("/global/skills/verification-cascade.md")
```
Apply at least Level 2 (cross-reference) for claims you'll cite.

### Step 7: Save Analysis Note
```
notes_create(title="<arxiv_id>", content="<html>", folder="research/papers")
```

## Output Format

```
# Analysis: <title> (<arxiv_id>)

## Meta
- Authors: <list>
- Year: <year>
- Venue: <venue if known>
- Source ID: <for search tool queries>

## Key Claims
1. <claim> — evidence: <type> — verification: L1 (source checked)
2. <claim> — evidence: <type> — verification: L2 (cross-referenced with <source>)
...

## Methods
- Approach: <description>
- Key assumptions: <list>
- Data/benchmarks: <list>
- Baselines: <list>

## Gaps / Limitations
- Acknowledged: <what the paper says>
- Unacknowledged: <what you noticed>
- Follow-up questions: <list>

## Connections
- Related to: [other papers in workspace]
- Contradicts: [if any]
- Extends: [if any]

## Confidence: HIGH/MEDIUM/LOW
<justification for confidence level>
```

## Examples

**Input**: `arxiv_id = "2401.04088"` (a hypothetical MoE paper)

**Process**:
1. Download and index → source_id returned
2. Read structure → sections: intro, related work, method, experiments, conclusion
3. Search for "main contribution" → find claims about scaling efficiency
4. Key claim: "MoE reduces compute by 4x at same quality" — evidence: Table 2
5. Cross-reference: search openalex for similar claims → found 2 corroborating papers
6. Verification: L2 (cross-referenced), confidence HIGH

## Verification Checklist
- [ ] Paper downloaded and indexed successfully
- [ ] All key claims extracted with evidence type noted
- [ ] Claims central to research question verified at L2+
- [ ] Methods section includes assumptions (not just approach)
- [ ] Gaps section includes both acknowledged and unacknowledged limitations
- [ ] Analysis note saved with all required fields

## When Stuck
- If download fails: check arxiv_id format, try alternative sources
- If search returns poor results: try different queries, read sections manually via get_source_content
- If paper is too long: focus on abstract, intro, and conclusion first, then targeted sections
- If claims are ambiguous: quote directly rather than paraphrase
- Always: save partial analysis rather than nothing

## Integration
- Upstream: called by `literature-review`, `research-orchestrator`; uses papers from `paper-discovery`
- Downstream: analysis notes feed into `literature-review` synthesis
- Artifact handoff: analysis note must include Key Claims with verification levels
