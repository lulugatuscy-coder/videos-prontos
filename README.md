# ● CONVERSA FIADA — Vídeos Prontos

Catálogo limpo de episódios finalizados e aprovados no QA (sem arquivos temporários, `.wav` ou caches).

| Episódio | Título | Duração | `still_share` | `motion_mean` | `hard_cuts` / `avg_shot_s` | `LUFS` / `Peak` | Links |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| `ep01-tribunal-tupperware` | **O Tribunal do Tupperware** | `90.3s` | `0.01` | `4.79` | `28` (`46` cortes no storyboard) / `3.11s` | `-14.9 LUFS` / `-4.1 dBFS` | [final.mp4](./ep01-tribunal-tupperware/final.mp4) · [showcase.jpg](./ep01-tribunal-tupperware/showcase.jpg) · [reaction_sheet.jpg](./ep01-tribunal-tupperware/reaction_sheet.jpg) · [script.json](./ep01-tribunal-tupperware/script.json) · [meta.json](./ep01-tribunal-tupperware/meta.json) |

## Branding do Canal
- [channel-assets/avatar.png](./channel-assets/avatar.png) (`800×800`)
- [channel-assets/banner.png](./channel-assets/banner.png) (`2560×1440`)

## Automação YouTube (para transferir pro computador definitivo)
Script oficial via YouTube Data API v3: [youtube/yt_manager.py](./youtube/yt_manager.py).

> **Segurança:** `client_secret.json` e `token.json` **nunca** vão para o GitHub (bloqueados no `.gitignore`). Salve-os localmente em `~/.config/conversa-fiada-yt/`.

```bash
pip install --only-binary=cryptography google-api-python-client google-auth-oauthlib google-auth-httplib2
python youtube/yt_manager.py auth
python youtube/yt_manager.py upload ep01-tribunal-tupperware/final.mp4 --meta ep01-tribunal-tupperware/meta.json --privacy unlisted
```
