# 3 Novos Pilotos Roblox — Avaliação (`● CONVERSA FIADA`)

Apenas estes **3 pilotos** foram publicados para você assistir e votar **antes** de renderizar `rsv04–rsv20` ou agendar qualquer coisa no YouTube Studio.

> Todos os 3 usam a voz oficial do `ep01`: **`pt-BR-AntonioNeural` (`rate="+18%"`, `pitch="+20Hz"`)**.  
> Os arquivos `.mp4` ficam anexados na **[Release `pilotos-roblox-3`](https://github.com/lulugatuscy-coder/videos-prontos/releases/tag/pilotos-roblox-3)** (respeitando o `.gitignore` sem binários pesados no histórico Git).

---

## 1. `rsv01-remotion-bateria.mp4` — *"A Bateria de 1%"*
- **Skills:** `playlikemen/roblox-reels-skill` + `remotion-dev/skills` (`<ThreeCanvas>`)
- **Métricas reais (Gate 2):** `1080×1920` · `24fps` · **`55.81s`** · `30 MB` · **`-14.9 LUFS`** (`LRA 3.5`) · `0` freezes · `0` blacks
- **Download / Assistir:** [rsv01-remotion-bateria.mp4](https://github.com/lulugatuscy-coder/videos-prontos/releases/download/pilotos-roblox-3/rsv01-remotion-bateria.mp4)
- **Tempo de render:** `1m47s` (4 shards `--gl=angle`)
- **Pontos fortes:** Cel-shading limpo, cortes rápidos com stickers (`BIP!`, `CARGA!`, `99%`), legendas sincronizadas por palavra, ótima leitura das barras de bateria.
- **Defeitos reais observados:** `cable-reveal` mostra os personagens de costas em vez de 3/4 lateral; no `mayor-99` a legenda cruza levemente o rosto do prefeito; na correria final um sticker encosta por um instante no `100%`.

![Preview rsv01](./rsv01_sheet.jpg)

---

## 2. `rsv02-cinema-ultimo-wifi.mp4` — *"O Último Sinal de Wi-Fi do Bairro"*
- **Skill:** `yuzhang-zhong/roblox-style-video` (`--quality standard --style cinematic --motion bounce`)
- **Métricas reais (Gate 2):** `1080×1920` · `24fps` · **`42.60s`** *(cortado de `77.28s` para remover `34.7s` de dead air!)* · `21 MB` · **`-13.6 LUFS`** (`LRA 2.9`) · `0` freezes · `0` blacks
- **Download / Assistir:** [rsv02-cinema-ultimo-wifi.mp4](https://github.com/lulugatuscy-coder/videos-prontos/releases/download/pilotos-roblox-3/rsv02-cinema-ultimo-wifi.mp4)
- **Tempo de render:** `44m46s` (ray-marching SDF na CPU)
- **Pontos fortes:** Melhor iluminação, textura e expressões faciais entre os 3; troca de luz para golden hour no final; ritmo firme após o corte do silêncio.
- **Defeitos reais observados:** No plano da Duda o braço amarelo do Seu Zé ainda invade a borda esquerda; legenda estática por frase inteira (menos dinâmica que Remotion); tempo de render muito alto em `standard`.

![Preview rsv02](./rsv02_sheet.jpg)

---

## 3. `rsv03-ese-vida-lag.mp4` — *"E se a sua vida real tivesse lag?"*
- **Fórmula & Skill:** **Matheus Celtic — Shorts Roblox IA** (`"E se...?"` + `Dia 1 → Dia 2 → Dia 3` + twist + loop) + `remotion-dev/skills`
- **Métricas reais (Gate 2):** `1080×1920` · `24fps` · **`50.85s`** · `19 MB` · **`-14.9 LUFS`** (`LRA 2.2`) · `0` freezes · `0` blacks
- **Download / Assistir:** [rsv03-ese-vida-lag.mp4](https://github.com/lulugatuscy-coder/videos-prontos/releases/download/pilotos-roblox-3/rsv03-ese-vida-lag.mp4)
- **Tempo de render:** `1m58s` (4 shards `--gl=angle`)
- **Pontos fortes:** Visual neon mais diferenciador no feed, HUD persistente (`DIA 1/2/3/REBOOT` + `PING`), efeito fantasma de lag, `"SERVIDOR OFF!"` centralizado e legível, legendas cinéticas curtas.
- **Defeitos reais observados:** Em um close do twist a borda do telão `"SERVIDOR"` aparece atrás do HUD; no plano `Dia 1` o herói fica levemente à esquerda.

![Preview rsv03](./rsv03_sheet.jpg)

---

## Resultado da Votação (`2026-12-26` — [Issue #1](https://github.com/lulugatuscy-coder/videos-prontos/issues/1))
- **`rsv01`:** ❌ Não gostei
- **`rsv02`:** ✅ **Gostei / Vencedor** (melhores personagens Roblox, porém precisa melhorar **resolução real**, **câmera mais aberta/cinematográfica** e **animações mais trabalhadas**)
- **`rsv03`:** ❌ Não gostei

👉 Próxima etapa documentada em **[../roblox-v2/ROBLOX_SETUP_E_HANDOFF.md](../roblox-v2/ROBLOX_SETUP_E_HANDOFF.md)** (novas skills Roblox/Blender/Three.js + script de setup + prompt para nova conversa).  
`rsv04–rsv20` permanecem **pausados** até o novo piloto Roblox v2 ser aprovado.
