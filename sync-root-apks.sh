#!/usr/bin/env bash
# Keep the customer-facing install URLs (vue-tv.github.io/vue.apk and /vue-car.apk,
# used via the Downloader app) in sync with the published public APKs.
# Run this after every public release, right after updating downloads/*-latest.apk.
set -euo pipefail
cd "$(dirname "$0")"
cp downloads/VUE-Android-TV-latest.apk  vue.apk
cp downloads/VUE-Android-Car-latest.apk vue-car.apk
echo "Synced root APKs:"
for f in vue.apk vue-car.apk; do echo "  $f -> $(sha256sum "$f" | cut -c1-16)"; done
