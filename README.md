# ● CONVERSA FIADA — Vídeos Prontos

Catálogo local de **85 episódios** (`ep01–ep80` + novo lote multi-voz `ep81–ep85`) e automação do YouTube Studio (`UClk9eN3eXQgkYND2QtDY0aw`).

> **Guia técnico:** [PLAYBOOK_COMPLETO.md](./PLAYBOOK_COMPLETO.md)
>
> **Status real auditado (`24/12/2026`):**
> - **85/85 episódios no YouTube Studio (`23/12/2026` → `17/03/2027`, `1×/dia 18:30` BRT):** `2` **Públicos** (`ep01` e `ep02`) + `83` **Programados** + **`0` rascunhos** (os 8 antigos foram excluídos).
> - Todos os **78 títulos programados (`ep03–ep80`)** foram reescritos (sem `#Shorts`, sem `!`, sem `virou/viraram`, sem spoiler da punchline) e alinhados `1×/dia` com os `meta.json` locais.
> - **Branding v2 publicado ao vivo** (`channel-assets/avatar.png` `800×800` e `channel-assets/banner.png` `2560×1440`).
> - **Motor `v14` corrigido** (`sets_ep01.js`, `episode_engine.html`, `produce_batch.py`):
>   - Removidos os textos hardcoded de `TUPPERWARE` em `drawSuspectAlley` e `drawLiveStudio`.
>   - Corrigido o carro flutuando em `rival_salon` (adicionada calçada/asfalto na janela).
>   - Removido `caramelo` forçado nas cenas `trio_or_duo`.
>   - Adicionados 5 cenários coerentes (`bakery_queue`, `restaurant`, `elevator`, `office_meeting`, `bus_stop`).
>   - Adicionado suporte multi-voz (`narrator`, `male_young`, `male_old`, `female`, `female_old`) e coerência de cenário por fala.
> - **Nota importante:** os `.mp4` antigos `ep02–ep80` ainda contêm os frames renderizados **antes** dessa correção; apenas `ep81–ep85` (e futuros renders) usam o motor corrigido.
> - **`ep45–ep85`** ficam locais em `/Users/luca/videos-prontos/` (não enviados pro GitHub devido ao tamanho total > 1,5 GB).

---

## Novo Lote Piloto (`ep81–ep85` — Agendados `13/03` → `17/03/2027 18:30`, Motor Corrigido, Multi-Voz, Sem Caramelo)

| Episódio | Título | Duração | `still` | `LUFS` / `Peak` | Freezes / Blacks | Pasta |
| :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| `ep81-cafe-gratis-golpe` | **Ele cobrou R$ 15 pelo café que prometeu ser grátis** | `30.0s` | `0.00` | `-15.0` / `-4.1` | `0` / `0` | [Grid](./ep81-cafe-gratis-golpe/showcase.jpg) |
| `ep82-multa-apartamento-vazio` | **O síndico multou o vizinho errado por 6 meses** | `31.3s` | `0.04` | `-14.6` / `-4.1` | `0` / `0` | [Grid](./ep82-multa-apartamento-vazio/showcase.jpg) |
| `ep83-teste-primeiro-encontro` | **Ela pediu o prato mais barato pra testar o encontro** | `28.6s` | `0.00` | `-14.6` / `-4.1` | `0` / `0` | [Grid](./ep83-teste-primeiro-encontro/showcase.jpg) |
| `ep84-mensagem-apagar-pra-mim` | **O áudio que fez o grupo do prédio silenciar por 3 dias** | `28.1s` | `0.05` | `-14.8` / `-4.1` | `0` / `0` | [Grid](./ep84-mensagem-apagar-pra-mim/showcase.jpg) |
| `ep85-vaquinha-dona-jurema` | **Por que ninguém cobrava os R$ 200 da Dona Jurema** | `30.4s` | `0.00` | `-14.5` / `-4.1` | `0` / `0` | [Grid](./ep85-vaquinha-dona-jurema/showcase.jpg) |

*(Métricas completas dos 85 episódios em `/Users/luca/video-dark-kit/projects/batch-ep02-ep11/qa_results.json`, já limpo dos 5 slugs substituídos e com `lufs` de `ep01–ep11` recalculados.)*

---

## Próximos 20 Vídeos no YouTube Studio (1×/dia `18:30`, títulos reescritos)

| Data | Episódio | ID YouTube | Novo Título |
| :---: | :--- | :---: | :--- |
| `25/12 18:30` | `ep10-churrasco-vegano` | `KvNJ72gFggs` | Ele chamou a rua pro churrasco e fez isso |
| `26/12 18:30` | `ep03-pix-de-um-centavo` | `xt1SrrqFMEM` | Um Pix de R$ 0,01 parou o bairro inteiro |
| `27/12 18:30` | `ep08-influenciador-por-1-dia` | `YrdzDVWjUZs` | Seu Zé gravou 1 vídeo e calou o influencer |
| `28/12 18:30` | `ep06-bolo-de-pote-mafia` | `ELSKMqOVBOM` | O bolo fit de R$ 40 que deu polícia no bairro |
| `29/12 18:30` | `ep04-academia-primeira-vez` | `ax2muvXQn3k` | Ele apostou que ficava sarado em 7 dias |
| `30/12 18:30` | `ep11-eleicao-sindico` | `MXLD_bRTfy4` | O bairro votou de birra e olha quem ganhou |
| `31/12 18:30` | `ep05-karaoke-madrugada` | `VX5S42lj6DI` | A batalha de karaokê que acordou a praça |
| `01/01 18:30` | `ep09-jantar-chique` | `9-n4ikc_wYM` | O jantar chique que acabou na pastelaria |
| `02/01 18:30` | `ep07-viagem-excursao` | `1Xl1qdY_5Go` | Ela cobrou excursão pra praia e levou pra cá |
| `03/01 18:30` | `ep12-motorista-nota-1` | `X2ZToRMlomM` | O motorista de app mais estranho do bairro |
| `04/01 18:30` | `ep13-corte-de-cabelo` | `lRpN-gGmQ3I` | Ela pediu só as pontinhas e saiu assim |
| `05/01 18:30` | `ep14-festa-surpresa-errada` | `ezIYr2arFoE` | Eles fizeram festa surpresa na casa errada |
| `06/01 18:30` | `ep15-black-friday-geladeira` | `Zysx02_Tadc` | Acordou 3h por uma TV 4K e voltou com isso |
| `07/01 18:30` | `ep16-prova-de-habilitacao` | `Mj8HBHaWMbY` | A baliza da Vó Rosa parou a autoescola |
| `08/01 18:30` | `ep17-dieta-de-segunda` | `NqmqEuA3vag` | A dieta do prédio inteiro durou 14 minutos |
| `09/01 18:30` | `ep18-entrevista-de-emprego` | `iA6Q4QqjKPU` | Dudu foi pra entrevista de chinelo e deu nisso |
| `10/01 18:30` | `ep19-chuva-no-varal` | `dcUplvcmjhs` | Caiu um pingo e o prédio entrou em pânico |
| `11/01 18:30` | `ep20-casamento-do-ano` | `XkeNh_B2V20` | O buquê da noiva caiu no lugar mais errado |
| `12/01 18:30` | `ep21-microondas-explodiu` | `MuxstyOklMo` | Léo pôs ovo no micro-ondas por 10 minutos |
| `13/01 18:30` | `ep22-trote-da-pizza` | `Nmw9mB4BuI8` | O trote da pizza caiu na porta mais errada |

---

## Branding do Canal (v2 — Expressivo & Mobile-Safe)
- [channel-assets/avatar.png](./channel-assets/avatar.png) (`800×800`)
- [channel-assets/banner.png](./channel-assets/banner.png) (`2560×1440`)

## Scripts de Automação YouTube
- [youtube/audit_shorts_list.cjs](./youtube/audit_shorts_list.cjs) — auditoria paginada dinâmica, deduplicação por ID, coleta de `views`, `comments` e `likes` (`--json` opcional).
- [youtube/upload_and_schedule_jan.cjs](./youtube/upload_and_schedule_jan.cjs) — upload com detecção do limite diário e likes ocultos.
- [youtube/upload_2x_day_ep35_ep80.cjs](./youtube/upload_2x_day_ep35_ep80.cjs) — histórico do lote `ep35–ep80`.
- [youtube/reschedule_2x_day.cjs](./youtube/reschedule_2x_day.cjs) — histórico de reagendamento.
- [youtube/set_exact_dec_dates.cjs](./youtube/set_exact_dec_dates.cjs) — ajuste pontual de datas.
- [youtube/hide_likes.cjs](./youtube/hide_likes.cjs) — oculta contagem de likes em lote.
- [youtube/yt_manager.py](./youtube/yt_manager.py) — API oficial YouTube Data API v3.
