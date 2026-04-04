# Research Skills

Multi-step research workflows. Read the full skill before starting:
`files_cat(path="/global/skills/<name>.md")`

For tool reference docs: `files_cat(path="/global/tools/INDEX.md")`
For discipline prompts: `files_cat(path="/global/prompts/INDEX.md")`

## Quick Decision Tree

- **Start a research project** → research-orchestrator (`/research <question>`)
- **Find papers on a topic** → paper-discovery (`/discover <topic>`)
- **Deep-read a specific paper** → paper-analysis (`/analyze <arxiv_id>`)
- **Full literature survey** → literature-review (`/review <topic>`)
- **Verify a claim** → verification-cascade (`/verify <claim>`)
- **Generate research approaches** → hypothesis-generation
- **Run parallel sub-agents** → parallel-investigation
- **Dead end, need to redirect** → pivot (`/pivot`)
- **Evaluate own output quality** → self-critique (`/critique`)
- **Log session progress** → research-log (`/log`)
- **Write or revise research text** → writing-pass (`/write <section>`)

## Skill Index

| File | Trigger | Composes | Output |
|------|---------|----------|--------|
| research-orchestrator.md | `/research <question>` | hypothesis-generation, paper-discovery, paper-analysis, verification-cascade, research-log | research-plan.md updates + workspace notes |
| hypothesis-generation.md | enumerate approaches before committing | — | ranked approach list in conversation |
| paper-discovery.md | `/discover <topic>` | — | note at `research/discovery/<topic>` |
| paper-analysis.md | `/analyze <arxiv_id>` | verification-cascade | note at `research/papers/<id>` |
| literature-review.md | `/review <topic>` | paper-discovery, paper-analysis, self-critique | note at `research/reviews/<topic>` |
| parallel-investigation.md | multiple items to process concurrently | — | synthesis note merging sub-agent outputs |
| pivot.md | `/pivot` | — | Dead Ends entry in research-plan.md |
| self-critique.md | `/critique` | — | confidence score + issues list |
| verification-cascade.md | `/verify <claim>` | — | scored verdict (1.0/0.5/0.0) with findings |
| research-log.md | `/log` | — | entry appended to `research/log` note |
| writing-pass.md | `/write <section>` | verification-cascade, self-critique | polished text in workspace note |
