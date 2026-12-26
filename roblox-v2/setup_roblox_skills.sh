#!/usr/bin/env bash
set -euo pipefail

# Instala/atualiza localmente todas as skills de Roblox avaliadas para o projeto Roblox v2
# Uso: bash setup_roblox_skills.sh [destino_opcional]
DEST="${1:-$HOME/roblox-skills}"
mkdir -p "$DEST"

echo "=== Verificando pré-requisitos ==="
for cmd in git node python3 ffmpeg gh; do
  if command -v "$cmd" >/dev/null 2>&1; then
    echo "  [OK] $cmd -> $(command -v "$cmd")"
  else
    echo "  [FALTANDO] $cmd"
  fi
done
if command -v blender >/dev/null 2>&1; then
  echo "  [OK] blender -> $(blender --version | head -n 1)"
else
  echo "  [OPCIONAL] blender não encontrado (necessário para animate-roblox-characters / render_blender.py / ricks-clip-skill)"
fi

echo ""
echo "=== Clonando / atualizando skills em: $DEST ==="
clone_or_pull() {
  local repo="$1"
  local name
  name="$(basename "$repo")"
  if [ -d "$DEST/$name/.git" ]; then
    echo "  [UPDATE] $repo"
    git -C "$DEST/$name" pull --ff-only || true
  else
    echo "  [CLONE]  $repo"
    git clone --depth 1 "https://github.com/$repo.git" "$DEST/$name"
  fi
}

# Base vencedora (rsv02) + exportador nativo para Roblox Studio & Blender
clone_or_pull "yuzhang-zhong/roblox-style-video"

# Melhor upgrade SEM Blender: Three.js nativo 1080x1920, toy-plastic PBR, DOF, player HTML, GPU MP4
clone_or_pull "bangtutorial/bang-animation-roblox"

# Melhor upgrade COM Blender: animação Roblox R6/R15 profissional (foot-lock, Graph Editor, .rbxanim/FBX)
clone_or_pull "dillydog580/animate-roblox-characters"

# 18 skills Roblox (foco: roblox-animation, roblox-cutscene, roblox-map, roblox-vfx, roblox-sfx, roblox-3d-model)
clone_or_pull "SyphoDev-yt/roblox-ai-skills"

# Referência híbrida Blender 5.2 GPU + Remotion 4.x (9:16 30fps, -15 LUFS)
clone_or_pull "JosuaZxz/ricks-clip-skill"

# Referência de roteiro "In this town..." (visual rsv01 foi reprovado)
clone_or_pull "playlikemen/roblox-reels-skill"

echo ""
echo "Pronto! Skills em: $DEST"
echo "Leia ROBLOX_SETUP_E_HANDOFF.md para as regras do Roblox v2 e o prompt de nova conversa."
