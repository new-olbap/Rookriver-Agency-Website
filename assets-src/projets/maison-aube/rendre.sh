#!/bin/sh
# Toute la série, par tranches de deux minutes. Relancer reprend où on en était. BLENDER, TRAVAIL et POLICE viennent de l'environnement.
cd "$(dirname "$0")"
B() { $BLENDER table.py "$@" 2>&1 | grep -E " s$|RESTE|FINI|Error|pleine"; }
[ -f "$TRAVAIL/large_ciel_est_1400.exr" ] || { [ -f "$TRAVAIL/pret" ] || { B construire; touch "$TRAVAIL/pret"; }; B passe large ciel_est 1400 40; }
for p in ciel_ouest lampe bougie; do until [ -f "$TRAVAIL/large_${p}_1400.exr" ]; do B passe large $p 1400 40; done; done
serie() { until B soleil $1 6.33333 19.68 $4 $2 $3 | tee /dev/stderr | grep -q FINI; do sleep 1; done; }
serie large 900 12 1.33333333
for p in ciel_est ciel_ouest lampe bougie; do until [ -f "$TRAVAIL/haut_${p}_800.exr" ]; do B passe haut $p 800 40; done; done
serie haut 540 12 1.33333333
serie large 900 12 0.33333333
serie haut 540 12 0.33333333
B passe large profondeur 800 8; B passe haut profondeur 480 8
# détails, à une heure précise ; la vitre reste transparente
for d in "pain 8.6" "couvert 17" "branche 7.6"; do set -- $d; [ -f "$TRAVAIL/essai_$1_$2.png" ] && [ "$(identify -format %w "$TRAVAIL/essai_$1_$2.png")" = 1000 ] || B essai $1 $2 1000 40; done
