#!/usr/bin/env bash
# fair-tbt.sh: Lighthouse TBT for every run-dist of base, skill2-v1 (archive) and skill2-v2, interleaved so machine
# load hits all arms equally. 3 rounds; each round visits every brief/run with the three arms back to back.
cd /var/tmp/asta-bench; CP=/home/fanzru/.agent-browser/browsers/chrome-157.0.8103.38/chrome
OUT=results/fair-tbt.tsv; : > $OUT; PIDS=(); port=5100; declare -A P
for b in landing signin dashboard checkout; do for n in 1 2 3; do
  for a in base v1 v2; do
    case $a in base) d=runs/$b-base-$n/dist;; v1) d=archive/skill2-v1/runs/$b-skill2-$n/dist;; v2) d=runs/$b-skill2-$n/dist;; esac
    port=$((port+1)); P[$b-$a-$n]=$port; python3 -m http.server $port -b 127.0.0.1 -d $d >/dev/null 2>&1 & PIDS+=($!)
  done; done; done
sleep 2
for r in 1 2 3; do for b in landing signin dashboard checkout; do for n in 1 2 3; do for a in base v1 v2; do
  t=$(CHROME_PATH=$CP tools/node_modules/.bin/lighthouse http://127.0.0.1:${P[$b-$a-$n]}/ --quiet --output=json --output-path=stdout --only-categories=performance --chrome-flags="--headless=new --no-sandbox" 2>/dev/null | python3 -c "import json,sys;a=json.load(sys.stdin)['audits'];print(round(a['total-blocking-time']['numericValue']),round(a['mainthread-work-breakdown']['numericValue']))")
  printf '%s\t%s\t%s\t%s\t%s\t%s\n' $r $b $n $a $t "$(cut -d' ' -f1 /proc/loadavg)" | tr ' ' '\t' >> $OUT
done; done; done; done
kill "${PIDS[@]}"; echo FAIR-DONE
