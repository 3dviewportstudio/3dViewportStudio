#!/usr/bin/env bash
# Genera gestion-motion.html de todas las clínicas activas (menos centre-medic-rubi, cerrada) y pasa toda la QA de motion.
# bash motion/qa_todas.sh <dir_trabajo>   -> copia cada HTML a motion/demo/<slug>/ y deja resumen en <dir>/resumen.txt
set -u; cd "$(dirname "$0")/.."; W="${1:-out/qa-todas}"; mkdir -p "$W"; : > "$W/resumen.txt"
for f in clinics/[a-z]*.json; do
  s=$(basename "$f" .json); [ "$s" = centre-medic-rubi ] && continue
  o="$W/$s"; rm -rf "$o"; mkdir -p "$o"; r=""
  node motion/motion_qa.js "$f" "$o/mq" > "$o/motion_qa.log" 2>&1 || r="$r motion_qa"
  H="$o/mq/gestion-motion.html"
  node app_qa.js "$H" "$o/app" app > "$o/app_qa.log" 2>&1 || r="$r app_qa"
  node motion/motion_rows_qa.js "$H" "$o/rows" > "$o/rows.log" 2>&1 || r="$r rows"
  node motion/motion_inputs_qa.js "$H" "$o/inp" > "$o/inp.log" 2>&1 || r="$r inputs"
  node motion/motion_touch_qa.js "$H" "$o/touch" m > "$o/touch.log" 2>&1 || r="$r touch"
  bad=$(awk '$4!=$5 || ($6+0)!=0' "$o/touch.log" | grep -v '=0$' | grep -v '^errores \[\]$' | grep -vc '^$'); [ "$bad" != 0 ] && r="$r touch-sync"
  node motion/motion_touch_qa.js "$H" "$o/touchrm" mrm rm > "$o/touchrm.log" 2>&1 || r="$r touch-rm"
  mkdir -p "motion/demo/$s"; cp "$H" "motion/demo/$s/gestion-motion.html"
  echo "$s ${r:-OK}" | tee -a "$W/resumen.txt"
done
echo "$(grep -c ' OK$' "$W/resumen.txt")/$(wc -l < "$W/resumen.txt") OK"
