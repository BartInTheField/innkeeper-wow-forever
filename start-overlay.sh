#!/usr/bin/env sh
# Starts the Innkeeper overlay for WoW on Linux and macOS. Ctrl+Alt+C shows/hides it.
set -eu
DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
unset ELECTRON_RUN_AS_NODE
cd "$DIR/overlay"
exec ./node_modules/.bin/electron . "$@"
