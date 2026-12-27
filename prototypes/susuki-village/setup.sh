#!/bin/sh
# Gets the Susuki engine at the version this was made with, adds the village to it and builds its art.
#   sh prototypes/susuki-village/setup.sh [folder]     (default: ../susuki-village-build beside this repository)
# Needs git, node and Rust. On Linux also: libasound2-dev libudev-dev pkg-config
set -e
here=$(cd "$(dirname "$0")" && pwd)
to=${1:-$here/../../../susuki-village-build}
if [ -e "$to" ]; then echo "$to is already there: give another folder"; exit 1; fi
GIT_LFS_SKIP_SMUDGE=1 git clone --filter=blob:none --no-checkout https://github.com/Baylel-Games/susuki "$to"
cd "$to"
git sparse-checkout set --no-cone '/*' '!/examples/viraj/'
git checkout -q 4b40e35
mkdir -p examples/hollow
cp -R "$here/source/." examples/hollow/
node examples/hollow/art/make.cjs
node tools/export.js --out examples/hollow/assets --over assets examples/hollow/art/hollow.html examples/hollow/art/villager.html
echo "Ready. Play it:  cd $to && cargo run --release --example hollow"
