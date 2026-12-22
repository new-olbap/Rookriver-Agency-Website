#!/bin/sh
# bobines et navette : rendu Cycles, bord de l'ombre fondu, WebP. Supprimer un fichier pour le refaire. Usage : sh rendre.sh <commande blender> <dossier temporaire>
D=$(dirname "$0"); S=$D/../../../public/img/projets/penelope
for x in "bobine b3202f client" "bobine 24508f article" "bobine e58a9a quantite" "bobine 33261d prix" "navette b3202f navette-bois"; do
  set -- "$1" "$2" $x
  [ -f $S/$5.webp ] && continue
  until [ -f $2/$5.png ]; do $1 $D/objets.py -- $2 $3 $4 $5 760 48; sleep 5; done; convert $2/$5.png \( +clone -alpha off -fill white -colorize 100 -shave 58x58 -bordercolor black -border 58 -blur 0x26 \) \( -clone 0 -alpha extract \) \( -clone 1,2 -compose multiply -composite \) -delete 1,2 -compose CopyOpacity -composite -quality 82 -define webp:alpha-quality=80 $S/$5.webp
done
ls -la $S
