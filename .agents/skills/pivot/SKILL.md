---
name: pivot
description: Recognize dead-end research threads, document learnings, redirect.
requires: [notes]
composes: []
output: Dead Ends entry in research-plan.md + research log entry
prompts: []
---

# Pivot

## When to Use
- A research thread has produced no useful results after sustained effort
- A hypothesis has been contradicted by evidence
- A data source or tool is unavailable and blocking progress
- You've been stuck on the same approach for >20 minutes

## When NOT to Use
- You've only tried one approach (try harder first — see anti-failure #4)
- The difficulty is expected (hard problems take time)
- You haven't verified the failure (check before abandoning)

## Purpose

Structured failure recovery. When a research thread is genuinely dead, this skill
ensures the failure is documented (what was tried, why it failed, what was learned)
before redirecting to a new approach. Prevents both premature abandonment and
silent failure.

## Procedure

### Step 1: Verify the Failure
Before pivoting, confirm the approach is actually blocked:
- Have you tried at least 3 different angles?
- Is the block fundamental or just a missing piece?
- Could a different framing of the same approach work?

If unsure, try one more approach before pivoting.

### Step 2: Document What Was Tried
Write down:
- The original goal of this thread
- Each approach attempted (with enough detail to not repeat it)
- Where each approach broke down (the exact sticking point)
- What was learned from the failure

### Step 3: Extract Insights
Failures teach something. Before moving on:
- Did the failure reveal a constraint you didn't know about?
- Did it narrow the space of viable approaches?
- Did it point to a related but different question worth pursuing?
- Could the partial results be useful elsewhere?

### Step 4: Update Research Plan
Add an entry to the Dead Ends section of research-plan.md:
```
## Dead Ends
- **<thread title>** (date): Tried [approaches]. Failed because [reason].
  Learned: [insight]. Partial results: [if any, with note links].
```

### Step 5: Update Research Log
Follow the research-log skill to record the pivot:
```
files_cat("/global/skills/research-log.md")
```
Include the dead end in the "Dead Ends" section of the log entry.

### Step 6: Choose New Direction
Using insights from the failure:
- What approaches remain untried?
- Does the failure suggest a different question?
- Should the scope be narrowed or broadened?
- Is this a good time to use hypothesis-generation?

State the new direction explicitly before proceeding.

## Output Format

No separate note. Outputs are:
1. Updated Dead Ends section in research-plan.md
2. Research log entry documenting the pivot
3. Stated new direction in conversation

## Examples

**Scenario**: Searching for papers on "quantum advantage for combinatorial optimization"
returns many theoretical papers but no empirical results.

**Pivot**:
- Tried: arxiv search (3 queries), openalex search (2 queries), author search
- Block: The field has no empirical results yet — all papers are theoretical bounds
- Learned: The gap between theory and practice in quantum optimization is itself
  a findable, documentable fact
- New direction: Reframe as "What does the theory predict about when empirical
  quantum advantage might be achievable?" — a different but answerable question

## Verification Checklist
- [ ] Failure verified (not premature abandonment)
- [ ] At least 3 approaches were tried
- [ ] Dead end documented with specific reasons
- [ ] Insights extracted from the failure
- [ ] Research plan updated
- [ ] New direction explicitly stated

## When Stuck
- If you can't determine why it failed: describe what you observe, ask the user
- If no alternative directions exist: this may be a genuinely hard problem —
  document the state thoroughly and ask the user for guidance

## Integration
- Upstream: triggered when any skill hits a dead end
- Downstream: may trigger `hypothesis-generation` for new approaches
- Updates: research-plan.md (Dead Ends section) and research/log note
