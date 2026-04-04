---
name: hypothesis-generation
description: Enumerate research approaches before committing, rank by feasibility.
requires: []
composes: []
output: ranked approach list in conversation
prompts: [research-discipline]
---

# Hypothesis Generation

## When to Use
- Starting research on a new question
- After a pivot, choosing a new direction
- When multiple approaches seem viable and you need to choose
- Before committing significant effort to any single approach

## When NOT to Use
- The approach is obvious and well-defined
- The user has already specified what to do
- You're mid-execution on a working approach

## Purpose

Enumerate ALL plausible research approaches before committing to one. Prevents
anchoring on the first idea. Adapted from solver's hypothesis skill — in math,
this means listing proof strategies; in research, it means listing investigation
angles, data sources, and frameworks.

## Procedure

### Step 1: Understand the Question
State the research question precisely. If it's vague, narrow it.
What would count as a satisfactory answer?

### Step 2: Enumerate Approaches (at least 5)
For each approach, specify:
- **Name**: short label
- **Method**: how you'd execute it (which tools, which sources)
- **Expected output**: what it would produce if successful
- **Risk**: what could go wrong, what's the riskiest assumption
- **Feasibility**: can you do this with available tools? (HIGH/MEDIUM/LOW)
- **Expected payoff**: how much would this advance the research? (HIGH/MEDIUM/LOW)

Think broadly:
- Different search strategies (keyword, author, citation graph)
- Different data sources (arxiv, openalex, huggingface, indexed docs)
- Different theoretical frameworks
- Different granularities (one deep paper vs many shallow)
- Cross-disciplinary angles (what would this be called in another field?)

### Step 3: Quick-Test Top 3
For the 3 highest-ranked approaches (by feasibility × payoff):
- Spend 2-3 minutes testing viability
- Run a quick search, check if data exists, verify assumptions
- Score: VIABLE / UNCERTAIN / BLOCKED

### Step 4: Rank and Recommend
Present final ranking with rationale:
```
1. [Approach] — feasibility: HIGH, payoff: HIGH, quick-test: VIABLE
   Recommended because: [reason]
2. [Approach] — feasibility: MEDIUM, payoff: HIGH, quick-test: UNCERTAIN
   Backup because: [reason]
3. [Approach] — feasibility: HIGH, payoff: MEDIUM, quick-test: VIABLE
   Safe option because: [reason]
```

### Step 5: De-Risk the Winner
Before full commitment, identify the riskiest assumption in approach #1.
Test it. If it fails, move to approach #2.

## Output Format

Delivered in conversation (not saved to a note). The chosen approach
flows into the next skill (paper-discovery, paper-analysis, etc.).

```
## Approaches for: <research question>

| # | Approach | Method | Feasibility | Payoff | Quick-test |
|---|----------|--------|-------------|--------|-----------|
| 1 | ... | ... | HIGH | HIGH | VIABLE |
| 2 | ... | ... | MEDIUM | HIGH | UNCERTAIN |
| ... | ... | ... | ... | ... | ... |

**Recommendation**: Approach 1 because [reason].
**Risk**: [riskiest assumption]. Test by: [how to test].
**Fallback**: Approach 2 if risk materializes.
```

## Examples

**Question**: "How do sparse attention mechanisms compare to linear attention?"

**Approaches**:
1. **Benchmark survey** — Search arxiv for comparison papers, extract results tables.
   Feasibility: HIGH. Payoff: HIGH. Risk: comparison papers may not exist.
2. **Individual analysis** — Find best paper on each approach, analyze methods.
   Feasibility: HIGH. Payoff: MEDIUM. Risk: hard to compare across different setups.
3. **Citation graph** — Find seminal paper, trace citations for both branches.
   Feasibility: MEDIUM. Payoff: HIGH. Risk: need to identify correct seminal paper.
4. **HuggingFace models** — Find implementations, compare reported metrics.
   Feasibility: MEDIUM. Payoff: MEDIUM. Risk: metrics may not be comparable.
5. **Author search** — Find researchers who work on both, read their comparative work.
   Feasibility: LOW. Payoff: HIGH. Risk: may not exist.

Quick-test #1: arxiv search "sparse attention vs linear attention comparison" → 3 relevant papers found. VIABLE.

## Verification Checklist
- [ ] At least 5 approaches enumerated
- [ ] Each has method, feasibility, payoff, and risk
- [ ] Top 3 quick-tested
- [ ] Riskiest assumption identified for recommended approach
- [ ] Fallback specified

## When Stuck
- If you can't think of 5 approaches: think about different sources, different
  frameworks, different granularities, different fields
- If all approaches seem LOW feasibility: the question may be too ambitious —
  consider narrowing scope

## Integration
- Upstream: called by `research-orchestrator`, triggered after `pivot`
- Downstream: chosen approach feeds into `paper-discovery` or `paper-analysis`
- No persistent artifact — output is in conversation context
