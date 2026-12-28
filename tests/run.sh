#!/bin/bash
# tests/run.sh              all 22 suites and the 17 layout scripts, four at a time (about 13 minutes on four cores)
# tests/run.sh L K tL1      only these
# Settings: OUT=<folder for logs and pictures>  PORT=8766  JOBS=4
HERE=$(cd "$(dirname "$0")" && pwd); export HERE REPO=$(dirname "$HERE") PORT=${PORT:-8766}
export BASE=http://localhost:$PORT/ OUT=${OUT:-${TMPDIR:-/tmp}/minifigure-scan-tests}
SUITES="G B J 9 Q D S C1 T X1 X2 F1 F2 K N C2 X3 F3 L F4 P U"      # the long ones first
LAYOUT="t17 t20 tL3 t22 t13 t14 t11 t16 t15 t12 t10 tL1 tL2 tL4 t21 t18 t23"
LIST=${*:-$SUITES $LAYOUT}
for t in $LIST; do case " $SUITES $LAYOUT " in *" $t "*) ;; *) echo "No such suite or script: $t"; exit 2;; esac; done
mkdir -p "$OUT" 2>/dev/null; OUT=$(cd "$OUT" 2>/dev/null && pwd) || { echo "Cannot use the folder for the logs; choose another one with OUT=…"; exit 2; }
logOf() { case $1 in t[0-9L]*) echo "$OUT/layout_$1.log";; *) echo "$OUT/suite_test$1.log";; esac; }
# an old log must never be taken for this run's
for t in $LIST; do rm -f "$(logOf "$t")"; : > "$(logOf "$t")" || { echo "Cannot write to $OUT"; exit 2; }; done
node -e "require('playwright')" 2>/dev/null || (cd "$HERE" && node -e "require('playwright')") 2>/dev/null || { echo "Playwright is missing, see tests/README.md"; exit 2; }
if curl -s -o /dev/null -m 2 "$BASE"; then echo "Port $PORT is already in use; choose another one with PORT=…"; exit 2; fi
python3 -I -m http.server "$PORT" --bind 127.0.0.1 --directory "$REPO" >/dev/null 2>&1 & SRV=$!
trap 'kill $SRV 2>/dev/null' EXIT
for i in 1 2 3 4 5 6 7 8 9 10; do curl -s -o /dev/null -m 2 "$BASE" && break; sleep 0.5; done
LIMIT=; for c in timeout gtimeout; do command -v $c >/dev/null && { LIMIT="$c --foreground 1900"; break; }; done      # without either the scripts run without a limit
export LIMIT OUT; export -f logOf
one() {
  log=$(logOf "$1")
  case $1 in t[0-9L]*) $LIMIT node "$HERE/layout/$1.js" > "$log" 2>&1;; *) $LIMIT node "$HERE/run-suite.js" "$1" > "$log" 2>&1;; esac
  echo "exit $?" >> "$log"; echo "$1: $(tail -n 2 "$log" | tr '\n' ' ')"
}
export -f one
echo $LIST | tr ' ' '\n' | xargs -P "${JOBS:-4}" -I{} bash -c 'one {}'
BAD=0; SUM=0
echo; echo "== not passed"
for t in $LIST; do
  log=$(logOf "$t"); n=$(grep -c '^PASS' "$log"); case $t in t[0-9L]*) ;; *) SUM=$((SUM + ${n:-0}));; esac
  # passed: it came to its end, counted at least one check and none failed
  if [ "$(tail -n 1 "$log")" != "exit 0" ] || ! grep -qE '(^|: )[1-9][0-9]* passed, 0 failed' "$log" || grep -q '^FAIL\|^CRASH' "$log"; then
    BAD=1; echo "-- $t ($(tail -n 1 "$log"))"; grep '^FAIL\|CRASH\|Error' "$log" | cut -c1-500 | head -20
  fi
done
[ $BAD = 0 ] && echo "(nothing)"
echo "== checks passed in the suites: $SUM"
echo "== logs and pictures: $OUT (after a full run: SUITE_LOGS=\"$OUT/suite\" python3 -I tests/check_docs.py)"
exit $BAD
