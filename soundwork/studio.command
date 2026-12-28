#!/bin/bash
# macOS: dubbelklik om de geluidsstudio te openen.
cd "$(dirname "$0")/.." || exit 1
node soundwork/studio.mjs
read -n 1 -s -r -p "Druk op een toets om dit venster te sluiten."
