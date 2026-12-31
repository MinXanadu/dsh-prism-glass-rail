#!/bin/bash
# Build locally from the installed Node headers; no downloads or install hooks.
set -euo pipefail
cd "$(dirname "$0")"
HDR="${GLASS_NODE_HEADERS:-$(node -p "process.config.variables.node_prefix")/include/node}"
if [[ ! -f "$HDR/node_api.h" ]]; then
  echo "Set GLASS_NODE_HEADERS to the directory containing node_api.h" >&2
  exit 1
fi
xcrun --sdk macosx clang++ -shared -fPIC -std=c++17 -arch arm64 -mmacosx-version-min=26.0 \
  -DNAPI_VERSION=8 -undefined dynamic_lookup -O2 -fvisibility=hidden -I"$HDR" \
  glass.mm -framework AppKit -framework Foundation -o glass-frost.node
echo "Built native/glass-frost.node"
