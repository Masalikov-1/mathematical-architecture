#!/usr/bin/env bash
# Unggah repo ini ke GitHub akun Masalikov-1 dan nyalakan GitHub Pages.
# Pemakaian (dari dalam folder ini):  bash deploy.sh [nama-repo]
set -euo pipefail
OWNER="Masalikov-1"
REPO="${1:-mathematical-architecture}"

command -v git >/dev/null || { echo "git belum ada. Jalankan: pkg install git"; exit 1; }
command -v gh  >/dev/null || { echo "GitHub CLI belum ada. Jalankan: pkg install gh"; exit 1; }
gh auth status >/dev/null 2>&1 || gh auth login --hostname github.com --git-protocol https --web
ME="$(gh api user --jq .login)"
if [ "$ME" != "$OWNER" ]; then
  echo "gh sedang masuk sebagai '$ME', bukan '$OWNER'."
  echo "Jalankan 'gh auth login' (atau 'gh auth switch') dengan akun $OWNER, lalu ulangi."
  exit 1
fi
gh auth setup-git >/dev/null

[ -d .git ] || git init -q -b main
git config user.name  >/dev/null || git config user.name  "$ME"
git config user.email >/dev/null || git config user.email "$(gh api user --jq .id)+$ME@users.noreply.github.com"
git add -A
git diff --cached --quiet || git commit -q -m "Terbitkan The Mathematical Architecture of Transformation, Geometry & Invariance"

if gh repo view "$OWNER/$REPO" >/dev/null 2>&1; then
  git remote get-url origin >/dev/null 2>&1 || git remote add origin "https://github.com/$OWNER/$REPO.git"
  git push -u origin main
else
  gh repo create "$OWNER/$REPO" --public --source=. --remote=origin --push \
    --description "Penjelajahan interaktif: Program Erlangen, grup transformasi, geometri proyektif, tensor, spinor, kuaternion, representasi, bundle"
fi

if gh api "repos/$OWNER/$REPO/pages" >/dev/null 2>&1; then
  echo "GitHub Pages sudah aktif."
else
  gh api -X POST "repos/$OWNER/$REPO/pages" -f "source[branch]=main" -f "source[path]=/" >/dev/null \
    && echo "GitHub Pages dinyalakan (branch main, folder root)." \
    || echo "Gagal menyalakan Pages lewat API. Nyalakan manual: Settings > Pages > Deploy from a branch > main / (root)."
fi
URL="https://$(echo "$OWNER" | tr '[:upper:]' '[:lower:]').github.io/$REPO/"
echo "Selesai. Halaman akan tayang dalam 1-2 menit di: $URL"
