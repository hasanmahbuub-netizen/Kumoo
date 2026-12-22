#!/bin/sh
# Usage: blender/run.sh scene.py [args]
dir=$(cd "$(dirname "$0")" && pwd); scene=$1; shift
exec "/Applications/Blender.app/Contents/MacOS/Blender" -b --factory-startup -P "$dir/$scene" -- "$@" 2>&1 | grep -vE "^Fra|Saved|^$|Blender"
