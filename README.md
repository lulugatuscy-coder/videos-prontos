# ● CONVERSA FIADA — Catálogo Leve (Sem MP4s no GitHub)

Repositório de **roteiros, metadados, thumbnails, storyboards, branding e scripts** do canal **`● CONVERSA FIADA`** (`UClk9eN3eXQgkYND2QtDY0aw`).

> **Regra atual de armazenamento (`25/12/2026`):** **não subir mais arquivos `.mp4` para o GitHub** (evita estourar o limite de 100 MB/arquivo e inflar o repo). Os vídeos longos `16:9` são renderizados, auditados, enviados ao YouTube Studio e **apagados localmente logo após confirmação do upload**.
>
> **Voz padrão oficial do canal (igual ao `ep01`):** `pt-BR-AntonioNeural`, **`rate="+18%"`**, **`pitch="+20Hz"`**.

## Grade Atual no YouTube Studio
- **Shorts (`9:16`):** **`85` vídeos** (`2` Públicos + `83` Programados, `1×/dia` às **`18:30` BRT**, `23/12/2026` → `17/03/2027`, **`0` rascunhos**).
  - `ep81–ep85` já re-gravados e substituídos com **`AntonioNeural +18% +20Hz`** (MP4s locais apagados após upload).
- **Vídeos Longos (`16:9`, `1920×1080`, `~5–6 min` cada, `1` a cada `2` dias às `19:00` BRT):**
  - `long01` → `long15` (`26/12/2026` → `23/01/2027`).
  - Motor multi-estilo (`character-acting`, `editorial-motion`, `sketch-notebook`, `collage-25d`, `spatial-3d`), thumbnail `1280×720` customizada e QA FFmpeg.
  - Pastas leves em `./longform/<slug>/` (`script.json`, `meta.json`, `thumb.jpg`, `storyboard.jpg`).

## Melhorias Aplicadas no Canal (`25/12/2026`)
- **Branding v2 confirmado após reload:** [avatar.png](./channel-assets/avatar.png) (`800×800`) e [banner.png](./channel-assets/banner.png) (`2560×1440`) publicados ao vivo.
- **Descrição do canal preenchida** (estava 100% vazia).
- **Títulos limpos** em `ep01–ep85` (sem `#Shorts`, sem `!`, sem spoiler da punchline).
- **Motor `v14` corrigido:** zero texto `TUPPERWARE` hardcoded, zero carro flutuante, zero `caramelo` forçado, 5 novos cenários coerentes.
- **Scripts:** [audit_shorts_list.cjs](./youtube/audit_shorts_list.cjs) com paginação dinâmica, deduplicação por ID e coleta de métricas.

## Próximos Passos / Manutenção
- Após cada lote de uploads longos, rodar `audit_shorts_list.cjs` e verificar a aba **Vídeos** no Studio (`26/12/2026` → `23/01/2027`).
- Só manter no Git: `README.md`, `PLAYBOOK_COMPLETO.md`, `channel-assets/`, `youtube/`, `*/meta.json`, `*/script.json`, `*/thumb.jpg`, `*/storyboard.jpg`.
