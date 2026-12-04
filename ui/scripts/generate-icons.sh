#!/usr/bin/env bash
# Regenerates favicons and app icons from ui/branding/logo.svg (the only source).
# Needs inkscape and ImageMagick (convert). Run from anywhere: ui/scripts/generate-icons.sh
set -euo pipefail
cd "$(dirname "$0")/.."
B=branding; P=public; T=$(mktemp -d); trap 'rm -rf "$T"' EXIT

png() { inkscape "$1" --export-type=png --export-width="$2" --export-filename="$3" >/dev/null 2>&1; }

mkdir -p "$P/icons"
cp "$B/logo.svg" "$P/logo.svg"
cp "$B/logo.svg" "$P/favicon.svg"
png "$B/logo.svg" 16 "$P/icons/favicon-16x16.png"
png "$B/logo.svg" 32 "$P/icons/favicon-32x32.png"
png "$B/logo.svg" 96 "$P/icons/favicon-96x96.png"
png "$B/logo.svg" 128 "$P/icons/favicon-128x128.png"
png "$B/logo.svg" 192 "$P/icons/icon-192x192.png"
png "$B/logo.svg" 512 "$P/icons/icon-512x512.png"
# iOS rounds the corners itself: give it a full-bleed square.
sed 's/rx="14"/rx="0"/' "$B/logo.svg" > "$T/square.svg"
png "$T/square.svg" 180 "$P/icons/apple-touch-icon.png"
# Multi-size .ico for old browsers and /favicon.ico requests.
png "$B/logo.svg" 48 "$T/48.png"
convert "$P/icons/favicon-16x16.png" "$P/icons/favicon-32x32.png" "$T/48.png" "$P/favicon.ico"
echo "icons written to $P/"
