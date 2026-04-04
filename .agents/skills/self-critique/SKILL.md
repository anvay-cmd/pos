---
name: self-critique
description: Structured self-evaluation with confidence scoring and adversarial review.
requires: []
composes: []
output: confidence score + issues list in conversation
prompts: [verification-standards]
---

# Self-Critique

## When to Use
- After completing any major research output (analysis, review, writing)
- When you're unsure about the quality of your own work
- Before finalizing a deliverable
- When explicitly asked to evaluate quality

## When NOT to Use
- For verifying individual claims (use verification-cascade)
- For checking formatting/structure (use check-format harness)

## Purpose

Structured adversarial self-evaluation. You are not a reliable judge of your own
output — this skill provides mechanical checks to compensate. Produces a confidence
score and specific issues list.

## Procedure

### Step 0: Load Standards
```
files_cat("/global/prompts/verification-standards.md")
```

### Step 1: Evidence Audit
For each claim in the output:
- Is it supported by a source you actually read?
- Is the source cited or referenced?
- Could a skeptical reader trace the claim back to evidence?

Count: N claims total, M with sources, K with verified sources.

### Step 2: Completeness Check
- Are there obvious gaps in the analysis?
- Are limitations stated explicitly?
- Are alternative explanations considered?
- Would a domain expert find something missing?

### Step 3: Adversarial Read
Read the output as a hostile reviewer would:
- What's the weakest claim? Could it be attacked?
- Is there any hand-waving? (sentences that sound good but say nothing)
- Are there unsupported generalizations?
- Does the output make the reader smarter, or just informed?

### Step 4: Anti-Failure Pattern Check
Check against each pattern from anti-failure.md:
- [ ] No vague hand-waving ("it can be shown that...")
- [ ] No premature pattern-matching (mapped to known result without checking)
- [ ] Not regression to the mean (generic summary vs genuine insight)
- [ ] Didn't quit early (explored the full space)
- [ ] No fake confidence (claims distinguished from speculation)
- [ ] No hallucinated citations (all sources verified)

### Step 5: Score and Report

```
Dimensions:
- Evidence quality: X/10 (are claims supported?)
- Completeness: X/10 (are there gaps?)
- Honesty: X/10 (are limitations acknowledged?)
- Usefulness: X/10 (can the reader do something new?)

Overall confidence: HIGH / MEDIUM / LOW

Issues:
1. [issue — severity: CRITICAL/SIGNIFICANT/MINOR — suggested fix]
2. ...

Verdict: ACCEPT / REVISE / REJECT
- ACCEPT: score ≥ 8 across all dimensions, no CRITICAL issues
- REVISE: score ≥ 6, no more than 2 SIGNIFICANT issues
- REJECT: score < 6 on any dimension, or any CRITICAL issue
```

## Examples

**Input**: A paper analysis note claiming "transformers scale linearly with sequence length"

**Critique**:
- Evidence: The paper shows O(n) for their specific variant, but the claim omits
  "for this specific variant." Score: 6/10 (supported but overgeneralized).
- Completeness: Missing comparison to standard O(n²) attention. Score: 5/10.
- Honesty: No mention of quality tradeoffs. Score: 4/10.
- Usefulness: Reader learns the claim but can't evaluate it. Score: 5/10.
- Verdict: REVISE. Add qualifications, add comparison, acknowledge tradeoffs.

## Verification Checklist
- [ ] Every dimension scored with justification
- [ ] At least one adversarial question asked
- [ ] Anti-failure pattern check completed
- [ ] Issues listed with severity and fix
- [ ] Verdict matches scores (not inflated)

## When Stuck
- If you can't find issues: you're not looking hard enough. Try: "What would make
  a reviewer reject this?" or "What's the weakest link in this chain?"
- If everything seems fine: explicitly check for regression to the mean — is this
  output genuinely insightful or just a competent summary?

## Integration
- Upstream: called by `literature-review`, `writing-pass`, `research-orchestrator`
- Downstream: issues feed back into revision cycles
- Can be run standalone on any workspace note
