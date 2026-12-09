#!/usr/bin/env bash
set -euo pipefail
case "${1:?snapshot missing}" in
  approved) ref=f56a806b6b8c70dd254ff45f0b43d5375580bed0
            homepage=6a21660cc56e41cba9ec27cef46e6be44824fd53 ;;
  previous) ref=502240ab0563382309e5ebd6d484c903dffd2834
            homepage=7c3727454507ff4a26777d7dce5c10a39b482f55 ;;
  *) exit 2 ;;
esac
repo=${2:?repo missing}
out=${3:?output missing}
test "$(git -C "$repo" rev-parse "$ref:index.html")" = "$homepage"
test ! -e "$out"
mkdir -p "$out"
git -C "$repo" archive "$ref" -- . \
  ':(exclude)docs' ':(exclude)output' ':(exclude)tests' \
  ':(exclude,glob)**/.*' ':(exclude).gitignore' \
  ':(exclude,glob)*.md' ':(exclude,glob)**/*.md' |
  tar -x -C "$out"
# Archive pathspecs are not relied upon for dotfiles created by the filesystem.
test -z "$(find "$out" -type l -print -quit)"
test -z "$(find "$out" -type f -name '.DS_Store' -print -quit)"
git -C "$repo" show "$ref:.nojekyll" > "$out/.nojekyll"
test "$(cat "$out/CNAME")" = hrneiroway.ru
test "$(git hash-object "$out/index.html")" = "$homepage"
test -s "$out/personalnye-podarki/index.html"
test -s "$out/robots.txt"
test -s "$out/sitemap.xml"
printf 'Packaged %s files from %s\n' "$(find "$out" -type f | wc -l)" "$ref"
