#!/bin/sh
# Publishes dist/ to the gh-pages branch, which GitHub Pages serves.
set -e
cd dist
touch .nojekyll
git init -q -b gh-pages
git add -A
git commit -qm "Deploy $(date -u +%Y-%m-%dT%H:%MZ)"
git -c credential.helper= -c 'credential.helper=!gh auth git-credential' \
  push -f https://github.com/chiedoziee/poetry.git gh-pages
rm -rf .git
