#!/bin/sh
set -eu

if ! command -v gitleaks >/dev/null 2>&1; then
  printf '%s\n' 'gitleaks is required' >&2
  exit 1
fi

tmpdir=$(mktemp -d)
trap 'rm -rf "$tmpdir"' EXIT HUP INT TERM
mkdir "$tmpdir/benign" "$tmpdir/detection" "$tmpdir/repo"
printf '%s\n' 'ordinary public configuration' > "$tmpdir/benign/config.txt"
fixture="$(openssl rand -hex 32)"
printf 'api_key = "%s"\n' "$fixture" > "$tmpdir/detection/generated-fixture.txt"

gitleaks dir "$tmpdir/benign" --redact --no-banner >/dev/null 2>&1
if gitleaks dir "$tmpdir/detection" --redact --no-banner >/dev/null 2>&1; then
  printf '%s\n' 'Gitleaks did not detect the generated fixture' >&2
  exit 1
fi

git -C "$tmpdir/repo" init -q
git -C "$tmpdir/repo" config user.name 'Gitleaks fixture'
git -C "$tmpdir/repo" config user.email 'gitleaks-fixture@example.invalid'
printf '%s\n' 'ordinary public configuration' > "$tmpdir/repo/staged.txt"
git -C "$tmpdir/repo" add staged.txt
(cd "$tmpdir/repo" && gitleaks protect --staged --redact --no-banner >/dev/null 2>&1)
printf 'api_key = "%s"\n' "$fixture" > "$tmpdir/repo/staged.txt"
git -C "$tmpdir/repo" add staged.txt
if (cd "$tmpdir/repo" && gitleaks protect --staged --redact --no-banner >/dev/null 2>&1); then
  printf '%s\n' 'Gitleaks staged scan did not detect the generated fixture' >&2
  exit 1
fi

printf '%s\n' 'Gitleaks fixture checks passed (benign accepted, generated fixtures detected in files and staged diffs).'
