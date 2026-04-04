---
name: writing-pass
description: Multi-pass writing with 3-run scoring cycles and quality thresholds.
requires: [notes]
composes: [verification-cascade, self-critique]
output: polished text in workspace note
prompts: [writing-craft, verification-standards]
---

# Writing Pass

## When to Use
- Polishing a literature review for presentation
- Writing a research summary or report
- Drafting a section of a paper or proposal
- Any time research output needs to be well-written

## When NOT to Use
- Quick notes for personal reference (just write them)
- Log entries (use research-log)
- First-pass analysis (quality comes after correctness)

## Purpose

Multi-pass writing workflow with explicit quality dimensions, scoring, and
iteration. Each pass has a specific focus. Writing quality is measured and
iterated until thresholds are met, following uaqo's proven 3-run cycle pattern.

## Procedure

### Step 0: Load Writing Standards
```
files_cat("/global/prompts/writing-craft.md")
files_cat("/global/prompts/verification-standards.md")
```

### Pass 1: Structure
- Read the source material (analysis notes, review notes, etc.)
- Create an outline: sections, key points per section, flow
- Get outline approved by user before proceeding
- Write skeleton with section headers and 1-sentence summaries

### Pass 2: Content
- Fill in each section with evidence from source notes
- Every claim must link to a source (analysis note, paper, etc.)
- Use two-pass exposition: informal explanation, then formal statement
- Thread concrete examples across sections

### Pass 3: Verify
Load verification-cascade:
```
files_cat("/global/skills/verification-cascade.md")
```
Run check-sources harness:
- [ ] Every claim has a cited source
- [ ] Citations are accurate (source says what you claim)
- [ ] No hallucinated citations

Run check-claims harness:
- [ ] Evidence sufficient for each claim
- [ ] Alternative explanations considered
- [ ] Limitations stated

### Pass 4: Style
Apply writing-craft standards:
- Delete all signaling transforms (5 types)
- Apply warmth/bloat test to every paragraph
- Remove empty sentences (substitution test)
- Check register consistency
- Verify the quality test: what can the reader do after reading this?

### Pass 5: 3-Run Review Cycle

**Run 1: Broad evaluation**
Load self-critique:
```
files_cat("/global/skills/self-critique.md")
```
Score across dimensions:
- Evidence quality: X/10
- Completeness: X/10
- Clarity: X/10
- Usefulness: X/10
- Writing quality: X/10

Identify all issues by severity (CRITICAL/SIGNIFICANT/MINOR).
Fix identified issues.

**Run 2: Regression check**
Re-run self-critique on the fixed version.
Check: did fixes introduce new problems?
Re-score. Scores should improve or stay stable.
Fix remaining issues.

**Run 3: Final acceptance**
Final self-critique.
Target: ≥8/10 on all dimensions.
If met: ACCEPT.
If not: document what remains below threshold and ask the user.

### Pass 6: Save
Save or update the workspace note:
```
notes_edit(note_id="<name>", content="<new>", folder="<path>")
```
or create new:
```
notes_create(title="<name>", content="<html>", folder="<path>")
```

## Output Format

The final note should be clean, well-structured HTML. The scores and review
cycle results are logged to the research log, not included in the final output.

## Long Run Protocol
- Checkpoint: after each pass, note progress in research-plan.md
- Exit criteria:
  - All 5 passes completed
  - 3-run review cycle completed
  - All dimensions ≥8/10 (or user has accepted lower scores)
  - No CRITICAL issues remaining
- Resume: read checkpoint, continue from last completed pass

## Examples

**Input**: Polish a literature review note on "sparse attention mechanisms"

**Pass 1 output**: Outline with 4 sections (intro, methods comparison, results,
open questions), each with 3-4 bullet points.

**Pass 4 findings**: 3 signaling transforms deleted ("In this section, we discuss..."
→ removed), 2 bloat sentences deleted, 1 empty sentence found via substitution test.

**Run 1 scores**: Evidence 9, Completeness 7, Clarity 8, Usefulness 7, Writing 8.
Issue: Completeness — missing discussion of computational cost comparison.

**Run 2 scores**: Evidence 9, Completeness 8, Clarity 8, Usefulness 8, Writing 9.
No regressions from fix.

**Run 3 scores**: All ≥8. ACCEPT.

## Verification Checklist
- [ ] All 5 passes completed in order
- [ ] 3-run review cycle completed with improving scores
- [ ] All dimensions ≥8/10
- [ ] No CRITICAL issues remaining
- [ ] Final version saved to workspace note
- [ ] Scores logged to research log

## When Stuck
- If scores won't improve: the source material may be insufficient — go back
  to analysis or discovery for more evidence
- If style pass removes too much: you may be cutting substance, not bloat —
  re-read the warmth vs bloat distinction
- If review cycle loops without convergence: after 3 runs, present to user
  with remaining issues documented

## Integration
- Upstream: called after `literature-review`, `research-orchestrator`
- Downstream: produces final deliverable note
- Composes: `verification-cascade` (Pass 3), `self-critique` (Pass 5)
