# Roblox v2 — Direção Oficial, Skills e Handoff Completo (`● CONVERSA FIADA`)

> **Última atualização:** `2026-12-26`  
> **Canal:** `● CONVERSA FIADA` (`UClk9eN3eXQgkYND2QtDY0aw` · `@CONVERSAFIADA-oficiall`)  
> **Objetivo atual:** produzir Shorts **`9:16` no estilo Roblox** com **personagens Roblox autênticos**, **animação Roblox trabalhada de verdade**, **câmera mais aberta e cinematográfica**, e **qualidade nativa `1080×1920`** (sem upscale borrado de `360×640`).

---

## 1. Decisão Oficial e Voto da [Issue #1](https://github.com/lulugatuscy-coder/videos-prontos/issues/1)

| Piloto | Skill / Fórmula | Voto |
| --- | --- | --- |
| `rsv01-remotion-bateria` | `playlikemen/roblox-reels-skill` + `remotion-dev/skills` | ❌ **Não gostei** |
| `rsv02-cinema-ultimo-wifi` | `yuzhang-zhong/roblox-style-video` (`standard/cinematic`) | ✅ **Vencedor (direção certa)** |
| `rsv03-ese-vida-lag` | Matheus Celtic *"E se...?"* + `remotion-dev/skills` | ❌ **Não gostei** |

**Feedback exato do dono (Issue #1 + chat `2026-12-26`):**
- *"Cara, está legal o 2, mas a câmera está muito perto e não está prendendo muito, mas a animação está até que boa. Então conserte isso e tente fazer um estilo parecido com o vídeo que eu te mostrei."*
- *"O dois estava melhor, mas sendo sincero, não estava tão bom. Os personagens ficaram os melhores, sem dúvida, porque eles ficaram Roblox, mas a qualidade deles ficou ruim. Eu sinto que também a câmera estava muito perto, as animações estavam muito simples. Nos vídeos que usam os bonecos de Roblox, é bem mais trabalhado. Eu sinto que nós estamos no caminho certo com o dois, mas ainda falta melhorar isso."*

**Status:** `rsv04–rsv20` e qualquer agendamento novo no YouTube Studio continuam **PAUSADOS** até aprovar um novo piloto **Roblox v2** com qualidade/câmera/animação resolvidas.

---

## 2. Diagnóstico Técnico Real: por que o `rsv02` ficou abaixo do esperado

Inspecionando `yuzhang-zhong/roblox-style-video/scripts/render_preview.mjs` e `edit_decision_list.json`:

1. **Baixa resolução (causa da "qualidade ruim"):**
   - `--quality standard` renderiza placas SDF em **`360×640`** na CPU e dá **upscale `3×`** para `1080×1920`.
   - Mesmo `--quality high` (`540×960`) e `--quality ultra` (`720×1280`) ainda fazem upscale na CPU e são lentos (`standard` já levou **`44m46s`** para ~40s úteis).
2. **Câmera muito perto (causa do "não está prendendo"):**
   - O `rsv02` encadeou planos `ms` (`35mm`) e `mcu` (`45mm`) fechados, quase sem planos abertos (`ws`/`fs` `24–28mm`) mostrando o cenário inteiro e a ação dos personagens.
   - No `shot_05`, o braço amarelo do Seu Zé ainda invadiu a borda esquerda da Duda.
3. **Animação simples + dead air:**
   - O backend `sdf` usa gestos/poses simplificados e adicionou **`~34.7s` de silêncio morto** após cada fala (`77.28s` bruto → `42.60s` após corte por waveform no `ffmpeg`).
4. **Backends subutilizados dentro da própria skill `roblox-style-video`:**
   - Ela já inclui **`scripts/render_blender.py`** (mesh 3D real em Blender 4.2+/5.x — hoje gera showcase e keyframes `--shots-only`) e **`scripts/export_roblox_studio.mjs`** (compila o episódio direto em script **Luau nativo do Roblox Studio**, com rigs `SmoothPlastic` R6/R15, `Motor6D`, `BillboardGui` e `Scriptable Camera`!).

---

## 3. Mapa de Skills Roblox (Salvas e Verificadas em `2026-12-26`)

| Repo / Skill | Estrelas / Atualização | O que resolve | Requer Blender / Studio? | Papel no Roblox v2 |
| --- | --- | --- | --- | --- |
| [`yuzhang-zhong/roblox-style-video`](https://github.com/yuzhang-zhong/roblox-style-video) | base do `rsv02` | Direção de episódio, rigs R6/R15 clássicos, `export_roblox_studio.mjs` (Luau) e `render_blender.py` | Opcional (SDF roda só com Node) | **Manter como base de personagens/roteiro/export Studio** |
| [`bangtutorial/bang-animation-roblox`](https://github.com/bangtutorial/bang-animation-roblox) | 37 ⭐ · `2026-12-21` | **Avatares blocky toy-plastic em Three.js nativo `1080×1920`**, DOF, reflexo de céu, texturas em código, walks/expressões, **HTML Preview Player** e render **GPU MP4** (`-14 LUFS`, legendas pop 2–3 palavras) | **Não** (roda em browser GPU / fallback CPU) | **🔥 Melhor upgrade imediato sem Blender** |
| [`dillydog580/animate-roblox-characters`](https://github.com/dillydog580/animate-roblox-characters) | 101 ⭐ · `2026-07-15` | Animação **R6/R15 profissional no Blender** com control rigs, Graph Editor, foot-lock, verificação frente/lado, export `.rbxanim`/FBX e preview GIF | **Sim** (Blender 4.5+ LTS + `blender-mcp` + Python 3.10+) | **🔥 Melhor upgrade de animação no computador final** |
| [`SyphoDev-yt/roblox-ai-skills`](https://github.com/SyphoDev-yt/roblox-ai-skills) | 511 ⭐ · `2026-12-10` | **18 skills de Roblox**, incluindo `roblox-animation`, `roblox-cutscene`, `roblox-map`, `roblox-vfx`, `roblox-sfx`, `roblox-3d-model`, `roblox-texture-gen` | **Sim** (foco Roblox Studio / Blender) | **Pacote de apoio para cutscenes, mapas, VFX e SFX** |
| [`JosuaZxz/ricks-clip-skill`](https://github.com/JosuaZxz/ricks-clip-skill) | 28 ⭐ · `2026-11-24` | Pipeline híbrido **Blender 5.2 GPU (EEVEE PBR) + Remotion 4.x**, `1080×1920`, `30fps`, `libass` e `-15 LUFS` | **Sim** (Blender 5.2 GPU + Remotion) | **Referência de iluminação/render Blender GPU + Remotion** |
| [`playlikemen/roblox-reels-skill`](https://github.com/playlikemen/roblox-reels-skill) | base do `rsv01` | Estrutura narrativa *"In this town..."* / ritmo de cortes rápidos | Não | **Usar só como referência de roteiro** (visual `rsv01` reprovado) |

> **No computador local atual (`/Users/luca`):** todas as 6 skills já foram copiadas para `/Users/luca/video-dark-kit/roblox-skills/` (`~169 MB`).  
> **Em outro computador:** rode `./setup_roblox_skills.sh` nesta pasta.

---

## 4. Regras Obrigatórias para o Próximo Piloto (Roblox v2)

1. **Qualidade nativa, zero upscale `360×640`:**
   - **Sem Blender:** testar **`bang-animation-roblox`** (Three.js `1080×1920` nativo com toy-plastic PBR, DOF e reflexos) **OU** `roblox-style-video` com `--quality ultra` apenas para comparações curtas.
   - **Com Blender / Roblox Studio (no computador final):** usar **`export_roblox_studio.mjs`** + **`dillydog580/animate-roblox-characters`** + **`SyphoDev-yt/roblox-ai-skills` (`roblox-cutscene`, `roblox-vfx`, `roblox-map`)** para gravar/renderizar em **`1080×1920` real** (Blender EEVEE/Cycles GPU ou Roblox Studio).
2. **Câmera cinematográfica que prende (corrigindo o `rsv02`):**
   - Abrir com **plano amplo (`ws` / `fs`, `24–28mm`)** com movimento claro (dolly/orbit/crane) mostrando cenário + ação logo nos **primeiros `2s`**.
   - Alternar **distância** a cada **`1.5–2.5s`**: `wide → medium → close-up de reação → insert de prop → wide` (proibido encadear vários `ms`/`mcu` iguais!).
   - **Zero OTS obstruindo rosto** (nenhum braço amarelo tampando personagem).
3. **Animação Roblox trabalhada:**
   - Walk cycles reais com *foot-lock*, antecipação + overshoot, pose hold, *head turn* antes da fala, interação real com props (mão segurando objeto) e reações de figurantes ao fundo.
4. **Legendas & Ritmo:**
   - Legendas dinâmicas curtas (`2–3 palavras`, estilo pop), fora do rosto dos personagens.
   - **Cortar 100% do dead air** entre falas (duração alvo `35–50s`, `0` freezes, `0` blacks).
5. **Voz Oficial (TRAVADA):**
   - `pt-BR-AntonioNeural`, **`rate="+18%"`**, **`pitch="+20Hz"`** (igual ao `ep01`), masterizado a **`-14 LUFS`**.
6. **Estilo / Referência:**
   - Seguir o nicho viral estilo **`@betonoroblox`** (*"Nesse mundo/bairro, todo mundo..."*, regra absurda clara nos primeiros `2s`, escalada visual e twist real no final).

---

## 5. Como Passar Tudo para Outro Computador

### Pré-requisitos recomendados no computador novo
- **Git + GitHub CLI (`gh`)** autenticado em `lulugatuscy-coder`
- **Node.js 20+** e **Python 3.10+** (`edge-tts`, `numpy`, `pillow`)
- **FFmpeg** com `libx264` e `libass`
- **Para o salto real de qualidade:**
  - **Blender 4.5 LTS ou 5.2+ (com GPU)** + `blender-mcp` (para `animate-roblox-characters`, `render_blender.py` e `ricks-clip-skill`)
  - **Roblox Studio** + plugin *Blender Animations (ultimate edition)* (asset `16708835782`) + *Roblox Studio MCP* (para rodar `export_roblox_studio.mjs` e gravar nativo)

### Instalação em 2 comandos
```bash
git clone https://github.com/lulugatuscy-coder/videos-prontos.git
cd videos-prontos/roblox-v2 && bash setup_roblox_skills.sh
```

### Armadilhas Técnicas Já Descobertas (não perder tempo de novo!)
- **macOS < 15 (Sequoia) + Remotion 4.x:** o `ffmpeg`/`ffprobe` embutido em `@remotion/compositor-darwin-x64` falha (`_AVCaptureDeviceTypeContinuityCamera` ausente). Solução testada: renderizar frames JPEG em **4 shards paralelos** com `--sequence --muted --gl=angle --concurrency=1` e fazer encode/mux com `ffmpeg` do sistema (`1m47s` por vídeo de 55s!).
- **`roblox-style-video` dead air:** `render_preview.mjs` injeta `~3–5s` de silêncio após cada fala mesmo recebendo WAVs PT-BR. Sempre rodar trim por envelope de áudio / duração exata dos WAVs antes de publicar.
- **Git Hygiene:** `.gitignore` bloqueia `*.mp4`, `*.wav`, `.frames*` e credenciais. Para enviar pilotos para avaliação remota, usar **`gh release create`** (MP4s anexados) + **`gh issue create`** (checkboxes `Gostei` / `Não gostei`).
- **Segurança:** nunca commitar `client_secret*.json`, `token*.json`, `.env`, cookies ou perfil do Chrome.

---

## 6. Prompt Pronto para Colar em uma Nova Conversa

```text
Estou continuando o projeto do canal de YouTube Shorts ● CONVERSA FIADA (UClk9eN3eXQgkYND2QtDY0aw).
Repo: https://github.com/lulugatuscy-coder/videos-prontos

Antes de fazer qualquer coisa, leia:
1. roblox-v2/ROBLOX_SETUP_E_HANDOFF.md
2. README.md
3. A Issue #1 (https://github.com/lulugatuscy-coder/videos-prontos/issues/1)

Resumo rápido:
- Votei no rsv02 (yuzhang-zhong/roblox-style-video) como o melhor dos 3 pilotos (bonecos mais Roblox), mas reprovei rsv01 e rsv03.
- O rsv02 ainda precisa melhorar em: (1) qualidade real (não usar 360x640 upscaled), (2) câmera mais aberta/cinematográfica que prenda nos primeiros 2s (sem braço tampando rosto), e (3) animações Roblox mais trabalhadas (walk cycle, gestos, props, reações).
- Quero usar as novas skills listadas em roblox-v2/ROBLOX_SETUP_E_HANDOFF.md (especialmente bang-animation-roblox sem Blender, e animate-roblox-characters / export_roblox_studio.mjs / SyphoDev-yt/roblox-ai-skills quando usar Blender ou Roblox Studio).
- Voz obrigatória (igual ep01): pt-BR-AntonioNeural, rate="+18%", pitch="+20Hz", -14 LUFS, zero dead air.
- rsv04–rsv20 e agendamentos novos no YouTube Studio continuam PAUSADOS até eu aprovar o novo piloto Roblox v2.
```
