#!/bin/bash
# macOS: dubbelklik om de goedgekeurde beelden uit artwork/inbox naar een pull request te sturen.
cd "$(dirname "$0")/.." || exit 1
node artwork/beelden-naar-pr.mjs "$@"
echo
read -n 1 -s -r -p "Druk op een toets om dit venster te sluiten."
