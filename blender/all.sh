#!/bin/sh
# Renders everything the site uses, one job at a time (two at once run out of graphics memory).
# Usage: blender/all.sh <work folder>. Stops and restarts safely: finished pictures are skipped.
here=$(dirname "$0"); w=$1; r="$here/run.sh"
$r diary.py $w/diary $w/diary-out still 0 1 2 3 4
$r hero.py $w/hero K U M cow teal violet
$r swing.py $w/swing
$r opening.py $w/opening
$r cursor.py $w/cursor
$r process.py $w/process
for i in 0 1 2 3 4; do $r diary.py $w/diary $w/diary-out flip $i; done
$r bits.py $w/bits
echo ALL DONE
