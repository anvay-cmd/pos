---
name: verification-cascade
description: Multi-level claim verification with scored output and refinement loop.
requires: [arxiv, openalex, search]
composes: []
output: scored verdict (1.0/0.5/0.0) with findings
prompts: [verification-standards]
---

# Verification Cascade

## When to Use
- Verifying claims extracted from papers (paper-analysis)
- Checking facts before including in a literature review
- Validating your own conclusions before finalizing
- Any time you need to assign confidence to a claim

## When NOT to Use
- Quick exploratory work where claims will be revisited later
- The claim is a direct quote with page reference (already L4)

## Purpose

Systematically verify claims at increasing levels of rigor. Produces a scored
verdict with specific findings. Inspired by solver's multi-level verification
but reimagined for research (solver's levels are math-specific).

## Procedure

### Step 0: Load Standards
```
files_cat("/global/prompts/verification-standards.md")
```

### Step 1: Determine Required Level
- Exploratory claim → Level 1 (spot check)
- Literature review claim → Level 2 (cross-reference)
- Key finding or conclusion → Level 3 (adversarial)
- Quantitative claim in deliverable → Level 4 (formal)

### Step 2: Level 1 — Source Check (mandatory)
Go to the original source. Read the relevant section (not just the abstract).
- Does the source actually say what the claim states?
- Is the claim a direct quote, paraphrase, or inference?
- Are there qualifications or conditions the claim omits?

Record: source, page/section, quote vs paraphrase, any qualifications found.

If Level 1 is sufficient, score and stop. Otherwise continue.

### Step 3: Level 2 — Cross-Reference
Find at least one independent source:
```
run(tool="openalex__search_papers", params={"query": "<claim topic>"})
run(tool="search__search_documents", params={"query": "<claim>"})
```

Check:
- Do independent sources confirm, contradict, or ignore this claim?
- Is this consensus, contested, or novel?
- Note sample sizes, effect sizes, replication status if applicable.

Record: confirming sources, contradicting sources, status (consensus/contested/novel).

### Step 4: Level 3 — Adversarial
Actively try to disprove the claim:
- Steel-man the strongest counterargument
- Search for contradicting evidence: `run(tool="arxiv__search_papers", params={"query": "<negation of claim>"})`
- Check for confounds and alternative explanations
- Ask: "Under what conditions would this claim be false?"

Record: counterarguments found, confounds identified, conditions for falsity.

### Step 5: Level 4 — Formal (when required)
- Direct quotation from primary source with page/section
- Reproducible computation with stated inputs and outputs
- Mathematical proof with all steps

### Step 6: Score and Verdict
```
Score:
  1.0 = all claims verified at required level, no gaps
  0.5 = most claims verified, minor gaps identified and flagged
  0.0 = critical claims unverified or contradicted

Confidence: HIGH / MEDIUM / LOW / UNVERIFIED

Verdict: VERIFIED / PARTIALLY VERIFIED / CONTRADICTED / UNVERIFIABLE
```

### Step 7: Refinement Loop
If score < required threshold:
1. Identify the weakest claim
2. Escalate to next verification level
3. If verification fails, fix the claim (qualify, correct, or remove)
4. Re-verify (regression check — fixes can introduce new errors)

## Output Format

```
## Verification Report

### Claim: <the claim being verified>
- Source: <original source with section/page>
- Required level: L<N>
- Achieved level: L<N>

### Findings
- L1 (Source Check): <what the source actually says>
- L2 (Cross-Reference): <confirming/contradicting sources>
- L3 (Adversarial): <counterarguments, confounds>

### Verdict
- Score: <1.0/0.5/0.0>
- Confidence: <HIGH/MEDIUM/LOW>
- Status: <VERIFIED/PARTIALLY VERIFIED/CONTRADICTED/UNVERIFIABLE>
- Qualifications: <conditions or caveats to note>
```

## Separated Verification Harnesses

For thorough verification of a complete output (not just individual claims),
run these specialized checks independently:

| Harness | Focus | Key checks |
|---------|-------|-----------|
| check-sources | Citation accuracy | Source exists, says what's claimed, quote fidelity |
| check-claims | Evidence sufficiency | Logical consistency, alternative explanations, evidence gaps |
| check-writing | Prose quality | Bloat, filler, signaling transforms, reader outcome test |
| check-format | Structure | Required fields present, cross-references valid, note schema compliance |

Each harness produces PASS/WARN/FAIL with specific findings by severity.

## 3-Run Scoring Cycle

For quality-critical outputs, run verification 3 times:

```
Run 1: Broad evaluation — identify all issues, score across dimensions
  → Fix identified issues
Run 2: Focused re-check — verify fixes, check for regressions, re-score
  → Fix remaining issues
Run 3: Final acceptance — confirm thresholds met (target: ≥0.8 overall)
  → Accept or escalate to user
```

## Examples

**Claim**: "Sparse MoE models reduce compute by 4x at equivalent quality"
- L1: Source (paper X, Section 4.2) says "4.1x FLOPs reduction with <0.5% quality loss"
  → Claim slightly overstates ("equivalent" vs "<0.5% loss"). Flag.
- L2: Paper Y reports "3-5x compute reduction depending on expert count"
  → Confirms range. Consensus.
- L3: Paper Z shows "quality degradation increases with sparsity beyond 8 experts"
  → Qualification needed: claim holds for ≤8 experts.
- Verdict: 0.5 (PARTIALLY VERIFIED), needs qualification about expert count.

## Verification Checklist
- [ ] Required verification level determined before starting
- [ ] Level 1 (source check) completed for every claim
- [ ] Higher levels applied where required
- [ ] Score and confidence assigned
- [ ] Qualifications and caveats noted
- [ ] Refinement loop run if score < threshold

## When Stuck
- If original source is unavailable: note as UNVERIFIABLE, state what's needed
- If no independent sources exist: note as NOVEL (single-source), reduce confidence
- If sources contradict: document both sides, flag as CONTESTED
- If claim is too vague to verify: request clarification or restate more precisely

## Integration
- Upstream: called by `paper-analysis`, `literature-review`, `writing-pass`, `research-orchestrator`
- Downstream: verification results feed into analysis notes and review synthesis
- Artifact handoff: produces scored verdicts that other skills reference by claim
