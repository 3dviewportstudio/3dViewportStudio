#!/bin/bash
# Descarga luces de estudio y texturas fotografiadas (Poly Haven y ambientCG, licencia CC0) en la carpeta $1.
set -e; mkdir -p "$1"; cd "$1"
P=https://dl.polyhaven.org/file/ph-assets
[ -s studio.hdr ] || curl -sSfL -A Mozilla/5.0 -o studio.hdr "$P/HDRIs/hdr/2k/studio_small_09_2k.hdr"
for a in rough_linen denim_fabric_04; do for m in diff rough disp; do
  [ -s "$a-$m.jpg" ] || curl -sSfL -A Mozilla/5.0 -o "$a-$m.jpg" "$P/Textures/jpg/2k/$a/${a}_${m}_2k.jpg"
done; done
for a in cork:Cork001; do
  n=${a%%:*}; [ -s "$n-diff.jpg" ] && continue
  curl -sSfL -A Mozilla/5.0 -o tmp.zip "https://ambientcg.com/get?file=${a##*:}_2K-JPG.zip"
  unzip -oqj tmp.zip -d tmp_tex
  for m in Color:diff Roughness:rough Displacement:disp; do mv tmp_tex/*_${m%%:*}.jpg "$n-${m##*:}.jpg"; done
  rm -r tmp.zip tmp_tex
done
