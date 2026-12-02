#!/usr/bin/env bash
# usage: run.sh <brief> <arm: base|skill|skill2> <n>
# skill2 = the skill from the feat/skill-compose branch, without the "Use the skill" line, to test auto-trigger too
set -u
B=$1; ARM=$2; N=$3
ROOT=/var/tmp/asta-bench; D=$ROOT/runs/$B-$ARM-$N
source ~/.nvm/nvm.sh >/dev/null; export PATH=~/.bun/bin:$PATH
mkdir -p $ROOT/runs
git clone -q $ROOT/template $D && cd $D || exit 1
pnpm install --offline >/dev/null 2>&1 || pnpm install >/dev/null 2>&1
if [ "$ARM" = skill ] || [ "$ARM" = skill2 ]; then npx -y asta-ui@latest skills install --project >/dev/null 2>&1; fi
if [ "$ARM" = skill2 ]; then
  cp ${SKILL_SRC:-$HOME/github.com/astabyteidn/asta-ui-sk/skills}/astabyte-ui/SKILL.md .claude/skills/astabyte-ui/SKILL.md
  # The skill self-updates from the published site; read-only keeps the branch copy under test.
  chmod -R a-w .claude/skills/astabyte-ui
fi
git add -A >/dev/null; git -c user.email=b@b -c user.name=bench commit -qm baseline >/dev/null 2>&1
PROMPT="$(cat $ROOT/briefs/$B.txt)$(cat $ROOT/suffix.txt)"
if [ "$ARM" = skill ]; then PROMPT="$PROMPT Use the astabyte-ui skill."; fi
START=$(date +%s)
timeout 45m claude -p "$PROMPT" --model claude-opus-5-5 --output-format json --dangerously-skip-permissions --setting-sources project --max-turns 120 > $D/.bench-result.json 2> $D/.bench-stderr.log
echo $(( $(date +%s) - START )) > $D/.bench-seconds
pnpm build > $D/.bench-build.log 2>&1; echo $? > $D/.bench-build-exit
echo "done $B $ARM $N exit=$(cat $D/.bench-build-exit)"
