# ● CONVERSA FIADA — Vídeos Prontos

Catálogo limpo de episódios finalizados e aprovados no QA (sem arquivos temporários, `.wav` ou caches).

## Grade Diversificada de Agendamento (1 vídeo por dia às 18:00)

| Data | Episódio | Gênero / Premissa | Título | Duração | `still_share` | `motion_mean` | `hard_cuts` / `avg_shot_s` | `LUFS` / `Peak` | Links |
| :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| Publicado (`unlisted`) | `ep01-tribunal-tupperware` | Mistério / Tribunal de rua | **O Tribunal do Tupperware** | `90.3s` | `0.01` | `4.79` | `28` / `3.11s` | `-14.9` / `-4.1` | [MP4](./ep01-tribunal-tupperware/final.mp4) · [Grid](./ep01-tribunal-tupperware/showcase.jpg) |
| `2026-12-24 18:00` | `ep02-vaga-14-fantasma` | Golpe / Esperto se dando mal | **O porteiro ALUGOU a vaga fantasma do prédio por R$ 300! #Shorts** | `69.9s` | `0.01` | `6.59` | `36` / `1.89s` | `-14.7` / `-4.3` | [MP4](./ep02-vaga-14-fantasma/final.mp4) · [Grid](./ep02-vaga-14-fantasma/showcase.jpg) |
| `2026-12-25 18:00` | `ep10-churrasco-vegano` | Festa que deu errado | **Ele convidou a rua pro CHURRASCO e serviu ABOBRINHA! #Shorts** | `54.9s` | `0.00` | `8.06` | `35` / `1.52s` | `-14.9` / `-4.2` | [MP4](./ep10-churrasco-vegano/final.mp4) · [Grid](./ep10-churrasco-vegano/showcase.jpg) |
| `2026-12-26 18:00` | `ep03-pix-de-um-centavo` | Tecnologia / Treta de indiretas | **Ele pagou a coxinha com PIX de R$ 0,01 e criou uma GUERRA! #Shorts** | `63.4s` | `0.00` | `7.18` | `36` / `1.71s` | `-14.9` / `-4.1` | [MP4](./ep03-pix-de-um-centavo/final.mp4) · [Grid](./ep03-pix-de-um-centavo/showcase.jpg) |
| `2026-12-27 18:00` | `ep08-influenciador-por-1-dia` | Sátira de internet | **Seu Zé virou INFLUENCER por 1 dia e HUMILHOU o Breno! #Shorts** | `55.1s` | `0.00` | `8.43` | `33` / `1.62s` | `-14.6` / `-4.2` | [MP4](./ep08-influenciador-por-1-dia/final.mp4) · [Grid](./ep08-influenciador-por-1-dia/showcase.jpg) |
| `2026-12-28 18:00` | `ep06-bolo-de-pote-mafia` | Empreendedorismo absurdo | **O BOLO FIT de R$ 40 que virou escândalo no bairro! #Shorts** | `59.5s` | `0.00` | `8.31` | `37` / `1.57s` | `-14.9` / `-4.2` | [MP4](./ep06-bolo-de-pote-mafia/final.mp4) · [Grid](./ep06-bolo-de-pote-mafia/showcase.jpg) |
| `2026-12-29 18:00` | `ep04-academia-primeira-vez` | Desafio físico / Aposta | **O Seu Zé apostou que ficava SARADO em 7 dias! #Shorts** | `58.3s` | `0.00` | `7.28` | `32` / `1.77s` | `-14.8` / `-4.2` | [MP4](./ep04-academia-primeira-vez/final.mp4) · [Grid](./ep04-academia-primeira-vez/showcase.jpg) |
| `2026-12-30 18:00` | `ep11-eleicao-sindico` | Eleição / Sátira de bairro | **O bairro votou de birra… e o CARAMELO VIROU SÍNDICO! #Shorts** | `57.3s` | `0.00` | `7.96` | `33` / `1.69s` | `-14.6` / `-4.2` | [MP4](./ep11-eleicao-sindico/final.mp4) · [Grid](./ep11-eleicao-sindico/showcase.jpg) |
| `2026-12-31 18:00` | `ep05-karaoke-madrugada` | Batalha musical / Competição | **Dona Jurema x Dudu na BATALHA DE KARAOKÊ da praça! #Shorts** | `57.3s` | `0.00` | `8.12` | `30` / `1.85s` | `-14.7` / `-4.2` | [MP4](./ep05-karaoke-madrugada/final.mp4) · [Grid](./ep05-karaoke-madrugada/showcase.jpg) |
| `2027-01-01 18:00` | `ep09-jantar-chique` | Comédia de costumes / Fome | **Dona Jurema serviu JANTAR CHIQUE… e todo mundo saiu com FOME! #Shorts** | `59.7s` | `0.00` | `8.11` | `37` / `1.57s` | `-14.8` / `-4.2` | [MP4](./ep09-jantar-chique/final.mp4) · [Grid](./ep09-jantar-chique/showcase.jpg) |
| `2027-01-02 18:00` | `ep07-viagem-excursao` | Road-trip / Caos em grupo | **A excursão pra praia da Vó Rosa parou na PISCINA INFLÁVEL! #Shorts** | `55.8s` | `0.00` | `7.87` | `34` / `1.59s` | `-14.7` / `-4.3` | [MP4](./ep07-viagem-excursao/final.mp4) · [Grid](./ep07-viagem-excursao/showcase.jpg) |

*(Todos os episódios: `1080×1920 @ 30fps`, `first_visual_change_s = 0.1s`, **`0` freezes**, **`0` black frames**, 8 cenários 100% procedurais animados, 12 personagens e 24 reações do rig `v14`.)*

## Branding do Canal
- [channel-assets/avatar.png](./channel-assets/avatar.png) (`800×800`)
- [channel-assets/banner.png](./channel-assets/banner.png) (`2560×1440`)

## Automação YouTube
- Upload via navegador (Puppeteer): [youtube/yt_studio_upload.cjs](./youtube/yt_studio_upload.cjs) (suporta `--schedule-date` / `--schedule-time` e lê `meta.json` automaticamente).
- Upload via API oficial (YouTube Data API v3): [youtube/yt_manager.py](./youtube/yt_manager.py).
- **Segurança:** `client_secret*.json` e `token*.json` são bloqueados no `.gitignore`.
