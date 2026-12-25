# Playbook Completo — Canal `● CONVERSA FIADA`

Guia 100% reproduzível para levar **tudo** para o seu computador definitivo: arquitetura do motor `v14`, pipeline de produção em lote, Gate 1 & Gate 2 QA, histórico completo de mudanças/correções e automação do YouTube Studio.

> **Segurança:** nunca commite `client_secret*.json`, `token*.json`, `*.pem`, `*.key`, `.env` ou a pasta `~/.config/conversa-fiada-yt/chrome-profile`. Todos os segredos já estão bloqueados no `.gitignore`.

---

## 1. Ambiente & Dependências (Computador Novo)

### Pastas usadas neste projeto
- **Repositório de entregas (GitHub):** `~/videos-prontos` (`https://github.com/lulugatuscy-coder/videos-prontos`)
- **Motor e projetos:** `~/video-dark-kit/`
  - Engine base: `~/video-dark-kit/projects/v14-fila-do-pao/`
  - Pipeline em lote (`ep02`–`ep34`): `~/video-dark-kit/projects/batch-ep02-ep11/`
    - `shared/characters_v14.js` (rig de 12 personagens + 24 reações)
    - `shared/sets_ep01.js` (8 cenários procedurais Canvas2D multicamadas com paralaxe)
    - `shared/props_ep01.js` (adereços presos nas mãos via `worldHand()`)
    - `shared/episode_engine.html` (motor orientável por JSON)
    - `shared/fonts/` (`Montserrat.ttf`, `Lexend.ttf`)
    - `shared/reaction_sheet.jpg` (folha das 24 reações)
    - `produce_batch.py` (TTS + mix + render + Gate 2 QA)
    - `episodes_spec.json`, `episodes_replace5.json`, `episodes_batch2_15.json`, `episodes_batch3_8_premium.json`
    - `qa_results.json` (métricas medidas de todos os episódios)
  - Renderizador: `~/video-dark-kit/scripts/render-webgl-fast.cjs`
  - TTS base: `~/video-dark-kit/projects/v5-levitar/tts_pitched.py`
- **Venv Python + Auditor de vídeo:** `~/reverse-engineer-video/.venv/bin/python` e `~/reverse-engineer-video/scripts/pulse.py`
- **Node:** `~/bin/node`
- **Cache temporário de áudio (NUNCA commitado):** `~/reverse-engineer-video/work/batch-ep02-ep11/`
- **Credenciais/perfil Chrome do YouTube (NUNCA commitado):** `~/.config/conversa-fiada-yt/chrome-profile`

### Pacotes Python & Node necessários
```bash
# Python (dentro de ~/reverse-engineer-video/.venv)
pip install edge-tts
pip install --only-binary=cryptography google-api-python-client google-auth-oauthlib google-auth-httplib2

# Node (dentro de ~/reverse-engineer-video)
npm install puppeteer
```
*(No macOS, `--only-binary=cryptography` evita erro de compilação Rust com `openssl-sys`.)*

---

## 2. Regras de Ouro (Padrão Visual, Ritmo e Áudio)

- **Formato:** `1080×1920 @ 30fps`, fontes locais `Montserrat.ttf` e `Lexend.ttf` (zero 404).
- **Watermark:** `● CONVERSA FIADA` alinhado à direita em `x = 1040`.
- **Legendas karaokê:** 3 palavras por bloco, `gap >= 34` (padrão usado: `36`), destaque `#ffd166`, posicionadas abaixo dos rostos (`cy = 1668`).
- **Cenários:** 8 cenários **100% procedurais animados** em Canvas2D com paralaxe real (zero JPG estático de fundo).
- **Elenco:** 12 personagens distintos (11 humanos + `Caramelo`) com respiração, troca de peso, piscadas, lip-sync, caminhada IK, squash-and-stretch nas reações e adereços nas mãos.
- **Reações:** 24 reações distintas em `CHAR_V14.REACTIONS` (conferidas em `reaction_sheet.jpg`).
- **Ritmo alvo:** `still_share <= 0.15` (nos nossos: `0.00`–`0.01`), `first_visual_change_s <= 0.1s`, `avg_shot_s <= 2.0s`, **`0` freezes**, **`0` black frames**.
- **Narração:** `edge-tts` (`pt-BR-AntonioNeural`, `pitch="+20Hz"`, `rate="+18%"`) via `tts_pitched.py`.
- **Mixagem:** trilha leve + SFX sincronizados, masterizado em **`-14 LUFS`** (`Peak <= -1.0 dBFS`, LRA compacto).

---

## 3. Como Criar um Novo Episódio Exatamente Igual

### Passo A — Escrever a especificação JSON
Crie ou adicione uma entrada em um arquivo `episodes_*.json` (ex.: `episodes_batch3_8_premium.json`).
Cada episódio define:
- `slug` (nome da pasta, ex.: `ep35-meu-episodio`)
- `title` (≤ 100 chars, gancho forte + `#Shorts`)
- `description` (resumo + CTA de comentário + hashtags)
- `scheduleDate` (`YYYY-MM-DD`) e `scheduleTime` (`18:30`)
- `lines` / cenas com: `speaker`, `text`, `set`, `cam`, `cast` (`id`, `x`, `y`, `scale`, `dir`, `rx`, `prop`, `walk`).

> **Validação obrigatória antes de renderizar:** confira se toda reação `rx` existe em `CHAR_V14.REACTIONS`. (No `ep04-grupo-condominio` antigo, `rx: "dramatic"` quebrou até ser trocado por `"embarrassed"`.)

### Passo B — Gerar áudio (TTS + Mix)
```bash
~/reverse-engineer-video/.venv/bin/python \
  ~/video-dark-kit/projects/batch-ep02-ep11/produce_batch.py audio \
  --spec ~/video-dark-kit/projects/batch-ep02-ep11/episodes_batch3_8_premium.json \
  ep31-apagao-no-predio
```

### Passo C — Gate 1 (stills visuais antes do render final)
Sempre ao mexer em engine/cenário/prop:
```bash
~/bin/node ~/video-dark-kit/scripts/render-webgl-fast.cjs \
  <pasta_do_ep> <out>/stills --stills
```
Inspecione visualmente: zero sobreposição de texto/balão/rosto, zero pé flutuando, zero braço desconectado, zero erro de console.

### Passo D — Render final + Gate 2 (QA automatizado)
```bash
~/reverse-engineer-video/.venv/bin/python \
  ~/video-dark-kit/projects/batch-ep02-ep11/produce_batch.py render \
  --spec ~/video-dark-kit/projects/batch-ep02-ep11/episodes_batch3_8_premium.json \
  ep31-apagao-no-predio
```
Por baixo dos panos, o `produce_batch.py` executa:
```bash
~/bin/node ~/video-dark-kit/scripts/render-webgl-fast.cjs \
  <src> <out>/final.mp4 --end <dur> --fps 30 --audio <mix_final.wav> --crf 22

~/reverse-engineer-video/.venv/bin/python \
  ~/reverse-engineer-video/scripts/pulse.py <out>/final.mp4 <qa_dir>

ffmpeg -i <out>/final.mp4 -vf "freezedetect=n=0.003:d=0.5,blackdetect=d=0.1:pix_th=0.1" -f null -
ffmpeg -i <out>/final.mp4 -af ebur128=peak=true -f null -
```
*(Sempre reporte os números reais e honestos do Gate 2; nunca afirme ter ouvido o áudio de ouvido.)*

### Passo E — Estrutura limpa no GitHub (`videos-prontos`)
**Regra atualizada (`25/12/2026`):** **NÃO subir mais `.mp4` para o GitHub.** Cada pasta `longform/<slug>/` guarda **apenas**:
- `thumb.jpg` (`1280×720`)
- `storyboard.jpg` (grid de QA)
- `script.json`
- `meta.json`

Os arquivos `.mp4` e caches de áudio são apagados localmente logo após confirmação do upload no YouTube Studio.

Push leve para o GitHub:
```bash
git -C ~/videos-prontos add README.md PLAYBOOK_COMPLETO.md .gitignore longform/
git -C ~/videos-prontos commit -m "Add long-form scripts, thumbs, and metadata (no MP4)"
git -C ~/videos-prontos push origin main
```

### Motor 16:9 (`longform-15`)
- Engine: `~/video-dark-kit/projects/longform-15/shared/longform_engine.html` (`1920×1080 @ 24fps`, `crf 24`)
- Renderizador: `~/video-dark-kit/scripts/render-16x9.cjs`
- Thumbnail `1280×720`: `~/video-dark-kit/projects/longform-15/shared/thumb_engine.html`
- Voz oficial (igual `ep01`): `edge-tts` (`pt-BR-AntonioNeural`, **`pitch="+20Hz"`**, **`rate="+18%"`**)
- Multi-estilo: `character-acting`, `editorial-motion`, `sketch-notebook`, `collage-25d`, `spatial-3d`
- Cadência long-form: `1` a cada `2` dias às `19:00` BRT (`26/12/2026` → `23/01/2027`).

---

## 4. Automação do YouTube Studio (Como Funciona)

Scripts em `~/videos-prontos/youtube/`:
- [upload_and_schedule_jan.cjs](./youtube/upload_and_schedule_jan.cjs) — sobe o MP4 via Puppeteer no perfil já logado, preenche título/descrição, marca *"Não é conteúdo para crianças"*, desmarca *"Mostrar quantos espectadores gostaram deste vídeo"* (likes ocultos), expande *Programar*, escolhe a data exata no calendário, clica em `Programar` e valida.
- [audit_shorts_list.cjs](./youtube/audit_shorts_list.cjs) — percorre todas as páginas de `Conteúdo → Shorts` e imprime a lista **real** salva no Studio (id, visibilidade, data, título).
- [hide_likes.cjs](./youtube/hide_likes.cjs) — oculta contagem de likes em lote nos vídeos já existentes.
- [set_exact_dec_dates.cjs](./youtube/set_exact_dec_dates.cjs) — corrige datas diretamente no modal `#visibility-text` de dezembro/2026.
- [yt_manager.py](./youtube/yt_manager.py) — alternativa via YouTube Data API v3 (requer OAuth local fora do Git).

### Uso típico
```bash
# Subir e agendar episódios específicos
~/bin/node ~/videos-prontos/youtube/upload_and_schedule_jan.cjs ep27-heranca-da-avo ep28-segredo-do-porteiro

# Auditar o que realmente está salvo no Studio (sempre rodar depois!)
~/bin/node ~/videos-prontos/youtube/audit_shorts_list.cjs
```

> **Login no computador novo:** abra o Chrome uma vez apontando para `--user-data-dir=~/.config/conversa-fiada-yt/chrome-profile` e faça login na conta Google do canal **`CONVERSA FIADA`** (`UClk9eN3eXQgkYND2QtDY0aw`). Depois os scripts reutilizam a sessão automaticamente.

---

## 5. Registro Completo de Mudanças e Bugs Corrigidos

### Conteúdo & Roteiro
1. **EP01 (`ep01-tribunal-tupperware`):** episódio artesanal 100% original em `video.html` + `sets_ep01.js` + `props_ep01.js`.
2. **Diversificação `ep02`–`ep11`:** 5 episódios repetitivos de "objeto roubado/sumido" (`ep04-grupo-condominio`, `ep05-varal-guerra`, `ep07-wifi-ladrao`, `ep08-bingo-proibido`, `ep09-encomenda-errada`) foram **substituídos e removidos do repo** por 5 gêneros distintos (`ep04-academia-primeira-vez`, `ep05-karaoke-madrugada`, `ep07-viagem-excursao`, `ep08-influenciador-por-1-dia`, `ep09-jantar-chique`) e alternados dia a dia na grade.
3. **Lote 2 (`ep12`–`ep26`):** 15 Shorts rápidos e diversos (`39.7s`–`49.0s`, `avg_shot_s` `1.24s`–`1.54s`).
4. **Lote 3 Premium (`ep27`–`ep34`):** 8 histórias mais profundas e envolventes com arco completo de 3 atos (conflito, emoção, reviravolta e pergunta para comentários).

### Correções Técnicas no Motor & QA
1. **Gate 1 `ep01` (4 correções):** ticker de `live_studio` colidia com watermark (`y=130→200`, badge `y=340`); props customizados usavam coords locais em vez de mundo (criada `worldHand(opts, localHand)`); tampa azul cobria olhos do `Caramelo` (reposicionada pro focinho); Tupperware flutuava na geladeira (adicionada prateleira + brilho).
2. **`pulse.py`:** exige dois argumentos posicionais `<video> <out_dir>`.
3. **Regex de LUFS em `produce_batch.py`:** lia `-70.0` (frame `t:0`); corrigido para `re.findall(r"I:\s+(-?\d+\.\d+)\s+LUFS", eb)[-1]`.
4. **Reação inválida:** `ep04-grupo-condominio` usava `rx: "dramatic"` (inexistente); corrigido para `"embarrassed"`.
5. **Branding:** `banner.png` ajustado (`Caramelo` movido para `x=830`) para não sobrepor o subtítulo; cópias salvas em `~/Downloads/`.

### Correções Técnicas na Automação do YouTube Studio (`pt-BR`)
1. **Seletores corretos:** botão Avançar é `#next-button` (não `"Próximo"`); botão final é `#done-button` (muda de `"Salvar"` para `"Programar"` após expandir `#second-container-expand-button`); no `/video/<id>/edit`, o dropdown é `#visibility-text`.
2. **Bug do calendário (`ytcp-date-picker`):**
   - Digitar `DD/MM/YYYY` no input **é ignorado** pelo YouTube (voltava sempre para `24/12`). Solução: clicar diretamente em `span.calendar-day`.
   - O calendário renderiza **2–3 meses visíveis ao mesmo tempo**; usar `matching[last]` jogava para o mês seguinte (`fev/2027`!). Solução final em `upload_and_schedule_jan.cjs`: `matching.length >= 3 ? matching[1] : matching[0]` (para `dez/jan/fev` em dias `24`–`25`, pega **janeiro**) + clique único no `#datepicker-trigger` + validação com **regex exata** `/\b${dayStr}\s+de\s+jan\.?\s+de\s+2027\b/i`.
3. **Bug do falso positivo no limite diário:** quando o canal bate *"O limite diário de envios foi alcançado"*, o YouTube continua renderizando o formulário esmaecido **atrás** do aviso vermelho! O script antigo clicava em `Programar` bloqueado e imprimia `✅ OK`. Solução: checar `body.innerText` logo após `uploadFile`, verificar se `#done-button` não está `disabled`, e sempre confirmar com `audit_shorts_list.cjs`.
4. **Estabilidade Puppeteer:** adicionado `protocolTimeout: 60000` para evitar timeout em `Runtime.callFunctionOn` durante lotes longos.
5. **Likes ocultos:** desmarca *"Mostrar quantos espectadores gostaram deste vídeo"* em todos os uploads novos (`upload_and_schedule_jan.cjs`) e nos antigos (`hide_likes.cjs`).
6. **Verificação única do canal:** feita manualmente pelo dono em `24/12/2026`, liberando envios acima de ~10/dia.

---

## 6. Checklist para Transferir pro Computador Novo
- [ ] Clonar `https://github.com/lulugatuscy-coder/videos-prontos` em `~/videos-prontos`.
- [ ] Copiar `~/video-dark-kit/` (engine `v14`, `batch-ep02-ep11`, `render-webgl-fast.cjs`, `tts_pitched.py`).
- [ ] Recriar venv Python + `edge-tts` + `pulse.py` e instalar `puppeteer` no Node.
- [ ] Logar manualmente no Chrome com `--user-data-dir=~/.config/conversa-fiada-yt/chrome-profile` no canal `CONVERSA FIADA`.
- [ ] (Opcional) Salvar credenciais OAuth da API em `~/.config/conversa-fiada-yt/` fora do Git.
- [ ] Rodar `audit_shorts_list.cjs` para conferir o estado ao vivo antes de subir novos lotes.
