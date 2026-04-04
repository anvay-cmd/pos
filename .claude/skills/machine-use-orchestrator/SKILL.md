---
name: machine-use-orchestrator
description: >
  Plan and coordinate work on remote GPU/compute machines. For Level 2
  orchestrators only. Use when the user's task mentions a remote machine, GPU
  requirements, or when code must run on infrastructure beyond the local
  environment. This skill handles ORIENT-phase recon (is the machine up? what's
  installed? how much GPU memory?), environment setup via scout/worker
  delegation, and structuring worker prompts so they know to use the machine-use
  skill for execution. You never SSH yourself — all remote commands go through
  delegated agents.
type: orchestrator
requires: [shell]
composes: [machine-use]
output: execution environment details in .openscientist/sessions/{session-id}/findings.md
prompts: []
---

# Machine Use — Orchestrator

Coordinate work that requires remote compute machines. You assess the machine,
prepare the environment, and instruct workers to execute remotely. You NEVER
run gcloud/SSH/rsync commands yourself — delegate everything.

## Starting Point

When your task involves running code on a remote machine (GPU training,
benchmarks, heavy compute), activate this skill during ORIENT. The user or
steerer will have mentioned the machine name and what needs to run there.

## When to Use

- User mentions a specific machine (e.g., "run this on minecraft-zee")
- Task requires GPU (model training, CUDA, inference at scale)
- Task requires more RAM/CPU than the local machine
- Running benchmarks on dedicated hardware
- Any task where code is edited locally but executed remotely

## When NOT to Use

- Everything runs locally (no remote machine mentioned)
- Task is pure research/reading (no code execution)
- The remote machine is just a data source (use regular file tools)

## Phases

All phases are delegated to sub-agents. You read their reports and decide
next steps — you never execute remote commands directly.

### Phase 1: RECON (during ORIENT)

Spawn a **Scout** to assess the remote machine. The scout prompt should include:

```
Assess the remote machine <machine-name> for our task. Run these checks:

0. Machine is running (MUST check before SSH):
   gcloud compute instances describe <machine> --zone="<zone>" --project="fydy-dev" --format="value(status)"
   If TERMINATED, report it — do NOT start the machine without orchestrator approval.

1. SSH connectivity:
   gcloud compute ssh --zone "<zone>" "<machine>" --project "fydy-dev" --command="echo ok"

2. GPU availability:
   gcloud compute ssh --zone "<zone>" "<machine>" --project "fydy-dev" --command="nvidia-smi --query-gpu=name,memory.free,utilization.gpu --format=csv,noheader"

3. Disk space:
   gcloud compute ssh ... --command="df -h / --output=avail | tail -1"

4. Existing work directory:
   gcloud compute ssh ... --command="ls ~/work/ 2>/dev/null"

5. Python environment:
   gcloud compute ssh ... --command="python3 --version; which uv 2>/dev/null; ls ~/work/<project>/.venv/bin/python 2>/dev/null"

6. Docker availability (if needed):
   gcloud compute ssh ... --command="docker --version 2>/dev/null"

7. Running processes (check for conflicts):
   gcloud compute ssh ... --command="tmux ls 2>/dev/null; nvidia-smi --query-compute-apps=pid,name,used_memory --format=csv,noheader 2>/dev/null"

Report: machine status, GPU model + free VRAM, disk free, installed tools,
existing project directories, running processes, and any blockers.
```

Record findings in `.openscientist/sessions/{session-id}/findings.md` under `## Execution Environment`.

### Phase 2: SETUP (if needed)

If the scout reports missing dependencies or no project directory, spawn a
**Worker** with the machine-use skill to set up the environment:

```
Use the machine-use skill. Set up the execution environment on <machine>.

REMOTE EXECUTION ENVIRONMENT:
- Machine: <machine-name>
- Zone: <zone>
- Project: fydy-dev
- User: <remote-user>
- Remote work directory: ~/work/<project>/
- Session name: setup-<project>

Tasks:
1. Sync the project code from <local-project-path>/ to remote ~/work/<project>/
2. Create Python environment if .venv/ doesn't exist
3. Install dependencies
4. Verify: run a basic import test (python -c "print('ok')")

Report what was installed, any issues, and the final state of the environment.
```

### Phase 3: DELEGATE (during EXECUTE)

When spawning workers for the actual task, include the full execution context.
Every worker that needs remote execution MUST receive this block:

```
REMOTE EXECUTION ENVIRONMENT:
- Machine: <machine-name>
- Zone: <zone>
- Project: fydy-dev
- User: <remote-user>
- Local workdir: <absolute-local-path>
- Remote workdir: ~/work/<project>/
- GPU: <gpu-model> (<free-vram> free)
- Python: <version> at ~/work/<project>/.venv/
- Session name: <unique-name, e.g., worker-001-train>
- Expected outputs: <list of files/dirs the worker should produce>
- Cleanup policy: <kill tmux session when done | leave running>

Use the machine-use skill for all code execution. Your workflow:
1. Edit/write code LOCALLY in your working directory
2. Sync to remote (do NOT use --delete on first sync; protect results/)
3. Execute on remote via gcloud compute ssh --command="..."
4. Fetch results back to local
5. Clean up remote tmux session

Do NOT run compute-heavy code locally. All training, inference, and benchmarks
run on the remote machine.

NEVER sync these to remote: .env, credentials, *.key, service-account*.json
```

**Critical**: Each worker MUST get a unique session name. Never use generic
names like "job" — use `worker-<NNN>-<task>` to prevent collisions.

### Phase 4: MONITOR (during VERIFY)

Spawn a **Scout** to check worker progress on the remote machine:

```
Check the status of job <session-name> on <machine-name>. Run:
1. gcloud compute ssh ... --command="tmux has-session -t <session-name> 2>/dev/null && echo RUNNING || echo DONE"
2. gcloud compute ssh ... --command="cat ~/work/<project>/<session-name>.exitcode 2>/dev/null || echo 'still running'"
3. gcloud compute ssh ... --command="tail -10 ~/work/<project>/<session-name>.log 2>/dev/null"
4. gcloud compute ssh ... --command="nvidia-smi --query-gpu=utilization.gpu,memory.used --format=csv,noheader"

Report: job status, exit code (if finished), last log lines, GPU utilization.
```

### Phase 5: COLLECT (during MERGE)

Spawn a **Worker** to fetch results from the remote machine:

```
Use the machine-use skill. Fetch results from <machine-name>.

REMOTE EXECUTION ENVIRONMENT:
- Machine: <machine-name>
- Zone: <zone>
- Project: fydy-dev
- User: <remote-user>
- Session name: collect-results

Fetch these from remote to local:
- ~/work/<project>/<expected-outputs> → ./<local-destination>/

After fetching, clean up:
- Kill tmux session <session-name> if still running
- Verify fetched files exist locally

Report: files fetched, sizes, any errors.
```

## Agent Roster

| Phase | Agent Type | What They Do |
|-------|-----------|-------------|
| RECON | Scout | Check machine status/GPU/disk/env |
| SETUP | Worker (machine-use skill) | Sync code, install deps, verify |
| DELEGATE | Worker (machine-use skill + task skill) | Edit locally, execute remotely |
| MONITOR | Scout | Check job status and logs on remote |
| COLLECT | Worker (machine-use skill) | Fetch results, clean up remote |

**You (orchestrator) never run gcloud/SSH/rsync commands.** You read reports
and decide next steps.

## Review Policy

- After RECON: verify machine is accessible and has resources before proceeding
- After SETUP: verify environment works (basic import test passed)
- After DELEGATE: spawn monitor scout to check results exist before collecting
- After COLLECT: verify fetched files exist locally before merging

## Merge Policy

Results from remote execution are fetched to local working directory by the
COLLECT worker. Standard merge applies — workers commit locally, orchestrator
merges branches.

## Remote Execution Environment Schema

When recording environment details in findings.md, use this structure:

```markdown
## Execution Environment
- **Mode**: remote
- **Machine**: minecraft-zee
- **Zone**: us-west1-b
- **Project**: fydy-dev
- **User**: zeero
- **GPU**: NVIDIA A100-SXM4-40GB (38GB free)
- **RAM**: 83GB
- **Disk**: 336GB free
- **Remote workdir**: ~/work/<project>/
- **Python**: 3.12.13 (uv managed)
- **Docker**: 27.5.1 (nvidia-container-toolkit installed)
- **Blockers**: none
- **May start/stop machine**: yes/no (per user instruction)
```

## Known Machines

| Machine | Zone | GPU | RAM | CPUs | User | Work Dir |
|---------|------|-----|-----|------|------|----------|
| `minecraft-zee` | us-west1-b | A100 40GB | 83GB | 12 | zeero | ~/work/ |
| `games` | us-central1-c | A100 40GB | 83GB | 12 | tanishq | ~/work/ |

Check running machines (delegate to scout):
```bash
gcloud compute instances list --project=fydy-dev --filter="status=RUNNING" \
  --format="table(name,zone,machineType,status)"
```

## Examples

### Example: Running a benchmark on minecraft-zee

**User prompt**: "Run FeatureBench fast split on minecraft-zee"

**ORIENT**: Load machine-use-orchestrator skill. Spawn scout for RECON.
Scout reports: minecraft-zee RUNNING, A100 38GB free, Python 3.12, ~/work/coscientist-evals exists.

**findings.md entry**:
```markdown
## Execution Environment
- Mode: remote
- Machine: minecraft-zee (us-west1-b)
- GPU: A100 40GB (38GB free)
- Python: 3.12.13
- Remote workdir: ~/work/coscientist-evals/
- Blockers: none
```

**EXECUTE**: Spawn worker with prompt:
```
Run the FeatureBench fast split benchmark.

REMOTE EXECUTION ENVIRONMENT:
- Machine: minecraft-zee
- Zone: us-west1-b
- Project: fydy-dev
- User: zeero
- Local workdir: /home/zeero/Desktop/SPOT/coscientist-evals
- Remote workdir: ~/work/coscientist-evals/
- GPU: A100 40GB (38GB free)
- Python: 3.12.13 at ~/work/coscientist-evals/.venv/
- Session name: worker-001-featurebench
- Expected outputs: runs/<timestamp>/output.jsonl, runs/<timestamp>/report.json
- Cleanup policy: kill tmux when done

Use the machine-use skill. Sync code, run the benchmark, fetch results.
```

**MONITOR**: Spawn scout to check `worker-001-featurebench` session status.
**COLLECT**: Spawn worker to fetch `runs/` directory from remote.

## Anti-Patterns

- Running gcloud/SSH commands yourself (always delegate)
- Using generic tmux session names (use unique per-worker names)
- Forgetting to include REMOTE EXECUTION ENVIRONMENT in worker prompts
- Not checking GPU memory before dispatching a training job
- Syncing secrets (.env, credentials) to remote machines
- Starting the machine without user approval
- Leaving tmux sessions running after results are collected (wastes cost)
- Using `rsync --delete` without protecting results/checkpoints directories
