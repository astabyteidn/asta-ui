#!/usr/bin/env bash
cd /var/tmp/asta-bench
for b in landing signin dashboard checkout; do for n in 1 2 3; do for a in base skill; do
  [ -d runs/$b-$a-$n ] || echo "$b $a $n"
done; done; done | xargs -P4 -L1 ./run.sh
echo ALL-RUNS-DONE
source ~/.nvm/nvm.sh >/dev/null
for d in runs/*; do n=$(basename $d); [ -f results/$n.json ] || node measure.mjs $n; done
echo ALL-MEASURED
