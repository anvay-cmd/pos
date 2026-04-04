---
name: machine-use
description: >
  Execute code on remote GPU/compute machines via gcloud compute ssh. For
  Level 3 workers only. Use when your task requires running code, training
  models, or executing experiments on a remote machine. Covers syncing local
  code to remote, running commands via SSH, monitoring long-running jobs, and
  fetching results back. The orchestrator will tell you which machine to use
  and provide a REMOTE EXECUTION ENVIRONMENT block with all details.
type: agent
requires: [shell]
composes: []
output: execution results fetched to local working directory
prompts: []
---

# Machine Use — Worker

Run code on remote machines via `gcloud compute ssh`. You edit code locally,
sync it to the remote machine, execute there, and fetch results back.

## Starting Point

The orchestrator's spawn prompt MUST include a `REMOTE EXECUTION ENVIRONMENT`
block. Read it first — it has machine name, zone, user, workdir, session name,
and expected outputs.

If no machine details are in your prompt, report in your rehydration packet:
`### Needs attention: yes (no REMOTE EXECUTION ENVIRONMENT block provided)`

## Workflow

```
LOCAL                              REMOTE (GPU machine)
─────                              ──────────────────
1. Edit/write code
2. rsync ─────────────────────>    ~/work/project/
3. gcloud ssh --command="..." ─>   executes on GPU
4. gcloud ssh --command="..." ─>   monitor progress
5. gcloud scp results <───────    fetch output
6. Read results, continue
```

## Step 1: Sync Code to Remote

After editing files locally, sync your working directory:

```bash
rsync -avz \
  --exclude='.venv/' --exclude='node_modules/' --exclude='__pycache__/' \
  --exclude='.git/' --exclude='*.pyc' \
  --exclude='.env' --exclude='credentials*' --exclude='*.key' \
  --exclude='service-account*.json' \
  -e "gcloud compute ssh --zone=<ZONE> --project=fydy-dev <MACHINE> --" \
  <LOCAL_WORKDIR>/ :~/work/<PROJECT>/
```

**Safety rules:**
- Do NOT use `--delete` unless you are certain the remote has no artifacts you need (checkpoints, results, wandb logs)
- If you must use `--delete`, add `--exclude='results/' --exclude='checkpoints/' --exclude='*.pt' --exclude='*.ckpt'`
- NEVER sync secrets: `.env`, credentials, `*.key`, service account JSON files
- Always exclude `.venv/` and `.git/` — the remote has its own

## Step 2: Execute on Remote

**Short commands** (< 5 minutes):
```bash
gcloud compute ssh --zone "<ZONE>" "<MACHINE>" --project "fydy-dev" \
  --command="cd ~/work/<PROJECT> && source .venv/bin/activate && python run.py"
```

**Long-running commands** (training, benchmarks — use tmux):
```bash
gcloud compute ssh --zone "<ZONE>" "<MACHINE>" --project "fydy-dev" \
  --command='tmux kill-session -t <SESSION_NAME> 2>/dev/null; tmux new-session -d -s <SESSION_NAME> "cd ~/work/<PROJECT> && source .venv/bin/activate && python train.py 2>&1 | tee <SESSION_NAME>.log; echo \$? > <SESSION_NAME>.exitcode; echo DONE"'
```

**Critical rules:**
- Always use the unique `<SESSION_NAME>` from your REMOTE EXECUTION ENVIRONMENT block
- NEVER use generic names like "job" or "train" — other workers may be on the same machine
- The exit code is written to `<SESSION_NAME>.exitcode` for definitive success/failure checking
- Always use tmux for anything > 5 minutes — SSH disconnections kill non-tmux processes

## Step 3: Monitor Progress

```bash
# Is the job still running?
gcloud compute ssh --zone "<ZONE>" "<MACHINE>" --project "fydy-dev" \
  --command="tmux has-session -t <SESSION_NAME> 2>/dev/null && echo RUNNING || echo FINISHED"

# Check exit code (only meaningful after FINISHED)
gcloud compute ssh --zone "<ZONE>" "<MACHINE>" --project "fydy-dev" \
  --command="cat ~/work/<PROJECT>/<SESSION_NAME>.exitcode 2>/dev/null || echo 'still running'"

# View recent output
gcloud compute ssh --zone "<ZONE>" "<MACHINE>" --project "fydy-dev" \
  --command="tail -20 ~/work/<PROJECT>/<SESSION_NAME>.log"

# Check GPU utilization
gcloud compute ssh --zone "<ZONE>" "<MACHINE>" --project "fydy-dev" \
  --command="nvidia-smi --query-gpu=utilization.gpu,memory.used --format=csv,noheader"
```

Poll every 30-60 seconds for long jobs. Don't spam SSH connections.

## Step 4: Fetch Results

```bash
# Single file
gcloud compute scp --zone "<ZONE>" --project "fydy-dev" \
  "<MACHINE>:~/work/<PROJECT>/results.json" ./results.json

# Directory
gcloud compute scp --zone "<ZONE>" --project "fydy-dev" --recurse \
  "<MACHINE>:~/work/<PROJECT>/results/" ./results/

# Or rsync (better for large directories, no --delete)
rsync -avz \
  -e "gcloud compute ssh --zone=<ZONE> --project=fydy-dev <MACHINE> --" \
  :~/work/<PROJECT>/results/ ./results/
```

Always verify fetched files exist locally before reporting success.

## Step 5: Clean Up

```bash
# Kill tmux session when done
gcloud compute ssh --zone "<ZONE>" "<MACHINE>" --project "fydy-dev" \
  --command="tmux kill-session -t <SESSION_NAME> 2>/dev/null"
```

Follow the cleanup policy from your REMOTE EXECUTION ENVIRONMENT block.
Don't leave sessions running — remote machines cost money.

## Common Patterns

### Python Script Execution
```bash
# Sync, run, fetch — the standard cycle
rsync -avz --exclude='.venv/' --exclude='.git/' --exclude='.env' \
  -e "gcloud compute ssh --zone=us-west1-b --project=fydy-dev minecraft-zee --" \
  ./ :~/work/my-project/

gcloud compute ssh --zone "us-west1-b" "minecraft-zee" --project "fydy-dev" \
  --command="cd ~/work/my-project && source .venv/bin/activate && python main.py > output.log 2>&1"

gcloud compute scp --zone "us-west1-b" --project "fydy-dev" \
  "minecraft-zee:~/work/my-project/output.log" ./output.log
```

### Install Dependencies
```bash
gcloud compute ssh --zone "<ZONE>" "<MACHINE>" --project "fydy-dev" \
  --command="export PATH=\$HOME/.local/bin:\$PATH && cd ~/work/<PROJECT> && source .venv/bin/activate && uv pip install -r requirements.txt"
```

### GPU Training with Checkpoints
```bash
gcloud compute ssh --zone "<ZONE>" "<MACHINE>" --project "fydy-dev" \
  --command='tmux new-session -d -s <SESSION_NAME> "cd ~/work/<PROJECT> && source .venv/bin/activate && python train.py --checkpoint-dir ./checkpoints 2>&1 | tee <SESSION_NAME>.log; echo \$? > <SESSION_NAME>.exitcode"'

# Poll for completion
gcloud compute ssh --zone "<ZONE>" "<MACHINE>" --project "fydy-dev" \
  --command="cat ~/work/<PROJECT>/<SESSION_NAME>.exitcode 2>/dev/null || echo running"
```

### Docker Execution (with GPU)
```bash
gcloud compute ssh --zone "<ZONE>" "<MACHINE>" --project "fydy-dev" \
  --command='cd ~/work/<PROJECT> && docker run --rm --gpus all -v $(pwd):/workspace -w /workspace pytorch/pytorch:2.4.0-cuda12.4-cudnn9-runtime python train.py'
```

## Examples

### Example: Training a model on minecraft-zee

Given REMOTE EXECUTION ENVIRONMENT with machine=minecraft-zee, session=worker-003-train:

```bash
# 1. Edit train.py locally (using WriteFile/StrReplaceFile)
# 2. Sync
rsync -avz --exclude='.venv/' --exclude='.git/' --exclude='.env' --exclude='checkpoints/' \
  -e "gcloud compute ssh --zone=us-west1-b --project=fydy-dev minecraft-zee --" \
  ./ :~/work/ml-project/

# 3. Execute in tmux
gcloud compute ssh --zone "us-west1-b" "minecraft-zee" --project "fydy-dev" \
  --command='tmux new-session -d -s worker-003-train "cd ~/work/ml-project && source .venv/bin/activate && python train.py --epochs 10 2>&1 | tee worker-003-train.log; echo \$? > worker-003-train.exitcode; echo DONE"'

# 4. Monitor (after waiting ~5 min)
gcloud compute ssh --zone "us-west1-b" "minecraft-zee" --project "fydy-dev" \
  --command="cat ~/work/ml-project/worker-003-train.exitcode 2>/dev/null || echo running"

# 5. Fetch results
gcloud compute scp --zone "us-west1-b" --project "fydy-dev" --recurse \
  "minecraft-zee:~/work/ml-project/checkpoints/" ./checkpoints/
gcloud compute scp --zone "us-west1-b" --project "fydy-dev" \
  "minecraft-zee:~/work/ml-project/worker-003-train.log" ./train.log

# 6. Clean up
gcloud compute ssh --zone "us-west1-b" "minecraft-zee" --project "fydy-dev" \
  --command="tmux kill-session -t worker-003-train 2>/dev/null"
```

## Troubleshooting

| Problem | Fix |
|---------|-----|
| SSH auth fails | Run `gcloud auth login` (needs interactive browser) |
| Machine is TERMINATED | Report to orchestrator — do not start without approval |
| GPU OOM | `nvidia-smi` to check what's using VRAM, kill stale processes |
| Rsync fails | Check `-e` flag: `-e "gcloud compute ssh --zone=... --project=... <machine> --"` |
| Tmux session died | Check `~/work/<project>/<session>.log` and `<session>.exitcode` |
| Permission denied | Check remote user matches REMOTE EXECUTION ENVIRONMENT |
| Python not found | `export PATH="$HOME/.local/bin:$PATH"` then use `uv` |
| Another worker's files | NEVER touch files outside your designated remote workdir |

## Verification Checklist

Before reporting completion in your rehydration packet:

- [ ] Code was synced to remote (rsync output shows files transferred)
- [ ] Command executed successfully (exit code 0 in `<SESSION_NAME>.exitcode`)
- [ ] Results exist on remote (ls/cat to verify)
- [ ] Results fetched back to local (files exist in local workdir)
- [ ] Remote tmux session cleaned up (per cleanup policy)
- [ ] No secrets were synced to remote
- [ ] GPU memory freed (no lingering processes from your session)
