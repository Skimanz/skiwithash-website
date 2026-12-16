#!/usr/bin/env bash
set -euo pipefail

site_url="${SITE_URL:-https://skiwithash.com}"
task_tmp_dir="$(mktemp -d)"
trap 'rm -f "$task_tmp_dir"/{availability.json,nz-availability.json,headers.txt,availability.html,japan.html} && rmdir "$task_tmp_dir"' EXIT
headers="$task_tmp_dir/headers.txt"

fetch() {
  curl --fail --silent --show-error --location --retry 2 --max-time 30 "$@"
}

for feed in availability.json nz-availability.json; do
  live_json="$task_tmp_dir/$feed"
  fetch --dump-header "$headers" --output "$live_json" "$site_url/$feed"
  grep -Eqi '^content-type:[[:space:]]*application/json' "$headers"
  python3 -m json.tool "$live_json" >/dev/null
  if ! cmp -s "$feed" "$live_json"; then
    echo "Live $feed differs from the checked-out revision." >&2
    exit 1
  fi
  echo "Live $feed matches the checked-out revision."
done

fetch --output "$task_tmp_dir/availability.html" "$site_url/availability"
grep -q 'Ski availability' "$task_tmp_dir/availability.html"
grep -q 'New Zealand' "$task_tmp_dir/availability.html"

fetch --output "$task_tmp_dir/japan.html" "$site_url/japan"
grep -q 'Regular ¥100,000' "$task_tmp_dir/japan.html"
grep -q 'Peak ¥120,000' "$task_tmp_dir/japan.html"

echo "Public Japan and New Zealand availability and pricing checks passed for $site_url."
