#!/usr/bin/env bash
cd /var/tmp/asta-bench
for b in landing signin dashboard checkout; do for n in 1 2 3; do
  [ -d runs/$b-skill2-$n ] || echo "$b skill2 $n"
done; done | xargs -P4 -L1 ./run.sh
echo ALL-RUNS-DONE
source ~/.nvm/nvm.sh >/dev/null
for d in runs/*-skill2-*; do n=$(basename $d); [ -f results/$n.json ] || node measure.mjs $n; done
echo ALL-MEASURED
