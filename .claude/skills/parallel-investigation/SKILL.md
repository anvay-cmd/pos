---
name: parallel-investigation
description: Sub-agent orchestration for concurrent research tasks with synthesis.
requires: [notes]
composes: []
output: synthesis note merging sub-agent outputs
prompts: []
---

# Parallel Investigation

## When to Use
- Analyzing 3+ papers simultaneously
- Testing multiple hypotheses concurrently
- Searching multiple databases for the same question
- Any task that can be split into independent units

## When NOT to Use
- Tasks with dependencies (step B needs step A's output)
- Simple sequential work (overhead of synthesis > time saved)
- Only 1-2 items to process (just do them sequentially)

## Purpose

Orchestrate multiple sub-agents working on independent research tasks, then
synthesize their results. Adapted from solver's parallel skill — the key insight
is that synthesis is mandatory and is where the real value emerges.

## Procedure

### Step 1: Define Sub-Tasks
For each sub-agent, specify a contract:

```
Sub-agent N:
- Task: [specific, self-contained task]
- Context: [research question + any needed background]
- Skill to follow: [which skill to load via files_cat]
- Output: [workspace note path where results go]
- Success criteria: [what "done" looks like]
- Scope limit: [time/depth boundary]
```

### Step 2: Launch Sub-Agents
Launch 2-4 sub-agents (not more — synthesis overhead grows with count).
Each sub-agent should:
1. Load the specified skill via `files_cat`
2. Follow the skill procedure
3. Save output to the specified note path
4. Include a summary and confidence score in the note

### Step 3: Monitor (if possible)
If sub-agents are running long:
- Check their output notes periodically
- Kill any that are clearly off-track or stuck
- Don't wait for stragglers if you have enough results

### Step 4: Synthesize (MANDATORY)
After all sub-agents complete, read their output notes and produce a synthesis:

```
## Synthesis

### Agreements
- [finding confirmed by multiple sub-agents]

### Contradictions
- [where sub-agents disagree — investigate why]

### Unique Findings
- [insights from individual sub-agents worth preserving]

### Coverage
- [what was covered across all sub-agents]
- [what was missed — gaps between sub-agent scopes]

### Confidence
- Overall: HIGH/MEDIUM/LOW
- Based on: [number of confirming sources, quality of individual analyses]
```

Save synthesis to a workspace note.

### Step 5: Resolve Contradictions
If sub-agents produced conflicting findings:
- Check if they used different sources or definitions
- Determine which finding has stronger evidence
- Note the disagreement in the synthesis (don't silently pick one)

## Output Format

```
# Synthesis: <topic or task description>

## Sub-Agent Results
| Agent | Task | Note Path | Confidence | Key Finding |
|-------|------|-----------|------------|-------------|
| 1 | ... | research/papers/X | HIGH | ... |
| 2 | ... | research/papers/Y | MEDIUM | ... |

## Agreements
- ...

## Contradictions
- ...

## Unique Findings
- ...

## Overall Assessment
- Confidence: HIGH/MEDIUM/LOW
- Coverage: [what was covered, what was missed]
```

## Examples

**Task**: Analyze 4 papers on different attention mechanisms

**Sub-agent contracts**:
1. Agent 1: Analyze paper 2401.xxxx (linear attention) → research/papers/2401.xxxx
2. Agent 2: Analyze paper 2402.xxxx (sparse attention) → research/papers/2402.xxxx
3. Agent 3: Analyze paper 2403.xxxx (flash attention) → research/papers/2403.xxxx
4. Agent 4: Analyze paper 2404.xxxx (multi-head attention) → research/papers/2404.xxxx

**Synthesis**: All papers claim O(n) or O(n log n) complexity, but use different
benchmarks. Papers 1 and 2 test on the same dataset → directly comparable.
Papers 3 and 4 use different datasets → comparison requires caution.

## Verification Checklist
- [ ] Sub-agent contracts defined with specific tasks and output paths
- [ ] 2-4 sub-agents (not more)
- [ ] Each sub-agent saved output to specified note path
- [ ] Synthesis note produced (not just individual analyses)
- [ ] Contradictions identified and investigated
- [ ] Overall confidence assessed

## When Stuck
- If a sub-agent produces garbage: discard its output, retry with clearer instructions
- If synthesis finds no agreements: the topic may be more fragmented than expected —
  document this as a finding
- If sub-agents take too long: set explicit scope limits in contracts

## Integration
- Upstream: called by `literature-review` for batch paper analysis
- Downstream: synthesis note feeds into review synthesis
- Sub-agents should follow specific skills (paper-analysis, paper-discovery, etc.)
