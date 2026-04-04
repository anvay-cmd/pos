---
name: literature-review
description: Full literature survey from discovery through synthesis.
requires: [arxiv, openalex, search, notes]
composes: [paper-discovery, paper-analysis, self-critique]
output: workspace note at research/reviews/<topic>
prompts: [working-methodology, verification-standards]
---

# Literature Review

## When to Use
- Comprehensive survey of a research area
- Building foundation for a research proposal or paper
- Understanding the state of the art on a topic

## When NOT to Use
- Quick scan of a topic (use paper-discovery)
- Analyzing a single paper (use paper-analysis)
- The user just wants a few key papers (use paper-discovery)

## Purpose

End-to-end literature review: discover papers, analyze the most important ones,
synthesize findings into themes, verify key claims, and produce a structured
review note. This is a multi-step skill that composes paper-discovery, paper-analysis,
and self-critique.

## Procedure

### Step 0: Load Context
```
files_cat(path="/global/prompts/working-methodology.md")
files_cat(path="/global/prompts/verification-standards.md")
```

### Step 1: Scope
Define with the user:
- Research question (specific, answerable)
- Scope constraints (time range, subfields, paper count target)
- What the review will be used for (proposal, paper, exploration)

### Step 2: Discover Papers
Load and follow the paper-discovery skill:
```
files_cat(path="/global/skills/paper-discovery.md")
```
Run paper-discovery for the topic. This produces a discovery note with
scored papers and top candidates.

### Step 3: Analyze Top Papers
Load and follow the paper-analysis skill:
```
files_cat(path="/global/skills/paper-analysis.md")
```
For each top candidate from discovery (typically 5-10 papers):
- Download and index the paper
- Extract key claims, methods, limitations
- Verify central claims at L2 (cross-reference)

If analyzing many papers, consider using parallel-investigation:
```
files_cat(path="/global/skills/parallel-investigation.md")
```

### Step 4: Synthesize
Read all analysis notes and identify:
- **Themes**: What topics or approaches recur across papers?
- **Consensus**: What do most papers agree on?
- **Contested**: Where do papers disagree?
- **Gaps**: What questions are unanswered?
- **Trends**: How has the field evolved over time?

Group findings by theme, not by paper. Each finding should cite
multiple sources where possible.

### Step 5: Verify Key Synthesis Claims
For each synthesized finding in the review:
- Apply verification-cascade at L2+ (cross-reference across sources)
- Note which findings are consensus vs contested
- Flag any finding that rests on a single source

### Step 6: Self-Critique
Load and follow the self-critique skill:
```
files_cat(path="/global/skills/self-critique.md")
```
Evaluate the review. Target: ≥8/10 on all dimensions.
If score < 8, identify issues and revise.

### Step 7: Save Review Note
```
notes_create(title="<topic>", content="<html>", folder="research/reviews")
```

## Output Format

```
# Review: <topic>

## Scope
- Research question: <specific question>
- Date range: <range searched>
- Sources: <tools/databases used>
- Papers analyzed: <N total, M in depth>

## Synthesis

### Theme 1: <theme name>
<Paragraph synthesizing findings across multiple papers>
- Finding A (confirmed by [paper1], [paper2], [paper3]; confidence: HIGH)
- Finding B (contested: [paper1] claims X, [paper2] claims Y; confidence: MEDIUM)

### Theme 2: <theme name>
...

## Consensus
- [what the field agrees on, with sources]

## Open Questions
- [unanswered questions with evidence that they're open]

## Gaps
- [what's missing from the literature, with search evidence]

## Sources
| Paper | Year | Contribution to review | Verification level |
|-------|------|----------------------|-------------------|
```

## Long Run Protocol
- Checkpoint: after discovery, after each batch of analysis, after synthesis
- Exit criteria (ALL must be true):
  - At least N relevant papers analyzed (user-specified or default 10)
  - Key claims cross-referenced across ≥2 independent sources
  - No claim at confidence level UNVERIFIED in the final review
  - Gaps identified with search evidence showing gap is real
  - Synthesis note complete with all required schema fields
  - Self-critique score ≥8/10 on all dimensions
- Resume: read checkpoint note, continue from last completed step

## Verification Checklist
- [ ] Multiple sources used in discovery (not just arxiv)
- [ ] Top papers analyzed, not just skimmed
- [ ] Synthesis organized by theme, not by paper
- [ ] Key findings cross-referenced across sources
- [ ] Confidence levels assigned to all findings
- [ ] Gaps identified with evidence
- [ ] Self-critique completed with passing score

## When Stuck
- If discovery finds too few papers: broaden scope, try different terms, check
  adjacent fields
- If papers contradict each other: this is a finding, not a problem — document the
  disagreement and try to understand why
- If synthesis feels like a list of summaries: you're not synthesizing yet — look
  for themes, trends, and connections across papers
- If self-critique fails: read the issues, fix them, re-run critique

## Integration
- Upstream: called by `research-orchestrator`
- Downstream: review note may feed into `writing-pass` for polishing
- Composes: `paper-discovery` → `paper-analysis` → `self-critique`
