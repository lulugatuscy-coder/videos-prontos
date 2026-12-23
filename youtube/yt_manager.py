#!/usr/bin/env python3
"""
YouTube Channel Manager for ● CONVERSA FIADA (official YouTube Data API v3).

Credentials are stored OUTSIDE git repos at:
  ~/.config/conversa-fiada-yt/client_secret.json
  ~/.config/conversa-fiada-yt/token.json

Usage:
  python yt_manager.py auth
  python yt_manager.py info
  python yt_manager.py list [--max 15]
  python yt_manager.py upload <video.mp4> --meta <meta.json> [--privacy unlisted|public|private] [--publish-at ISO8601]
  python yt_manager.py update <video_id> --meta <meta.json>
  python yt_manager.py stats <video_id>
"""
from __future__ import annotations

import argparse
import json
import os
import sys
from pathlib import Path

from google.auth.transport.requests import Request
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import InstalledAppFlow
from googleapiclient.discovery import build
from googleapiclient.http import MediaFileUpload

CONFIG_DIR = Path.home() / ".config" / "conversa-fiada-yt"
CLIENT_SECRET = Path(os.environ.get("YT_CLIENT_SECRET", CONFIG_DIR / "client_secret.json"))
TOKEN_FILE = Path(os.environ.get("YT_TOKEN_FILE", CONFIG_DIR / "token.json"))

SCOPES = [
    "https://www.googleapis.com/auth/youtube.upload",
    "https://www.googleapis.com/auth/youtube",
    "https://www.googleapis.com/auth/youtube.readonly",
]


def get_service():
    CONFIG_DIR.mkdir(parents=True, exist_ok=True)
    creds = None
    if TOKEN_FILE.exists():
        creds = Credentials.from_authorized_user_file(str(TOKEN_FILE), SCOPES)
    if not creds or not creds.valid:
        if creds and creds.expired and creds.refresh_token:
            creds.refresh(Request())
        else:
            if not CLIENT_SECRET.exists():
                sys.exit(
                    f"ERRO: client_secret.json não encontrado em:\n  {CLIENT_SECRET}\n"
                    "Baixe o OAuth Client ID (App para computador) no Google Cloud Console "
                    "e salve nesse caminho."
                )
            flow = InstalledAppFlow.from_client_secrets_file(str(CLIENT_SECRET), SCOPES)
            creds = flow.run_local_server(port=0, prompt="consent")
        TOKEN_FILE.write_text(creds.to_json(), encoding="utf-8")
        try:
            os.chmod(TOKEN_FILE, 0o600)
        except OSError:
            pass
    return build("youtube", "v3", credentials=creds)


def cmd_auth(_args):
    yt = get_service()
    res = yt.channels().list(part="snippet,statistics", mine=True).execute()
    items = res.get("items", [])
    if not items:
        print("Autenticado! Nenhum canal retornado para esta conta.")
        return
    ch = items[0]
    print(f"AUTENTICADO OK!")
    print(f"  Canal:      {ch['snippet']['title']}")
    print(f"  ID:         {ch['id']}")
    print(f"  Handle:     {ch['snippet'].get('customUrl', '(sem handle)')}")
    print(f"  Inscritos:  {ch['statistics'].get('subscriberCount', '0')}")
    print(f"  Vídeos:     {ch['statistics'].get('videoCount', '0')}")
    print(f"  Token salvo em: {TOKEN_FILE}")


def cmd_info(_args):
    cmd_auth(_args)


def cmd_list(args):
    yt = get_service()
    ch = yt.channels().list(part="contentDetails", mine=True).execute()["items"][0]
    uploads_id = ch["contentDetails"]["relatedPlaylists"]["uploads"]
    items = yt.playlistItems().list(
        part="snippet,status", playlistId=uploads_id, maxResults=args.max
    ).execute().get("items", [])
    if not items:
        print("Nenhum vídeo publicado ainda.")
        return
    for it in items:
        vid = it["snippet"]["resourceId"]["videoId"]
        title = it["snippet"]["title"]
        priv = it.get("status", {}).get("privacyStatus", "?")
        pub = it["snippet"]["publishedAt"]
        print(f"[{priv:8}] {vid}  {pub[:10]}  {title}")


def cmd_upload(args):
    video_path = Path(args.video).resolve()
    if not video_path.exists():
        sys.exit(f"ERRO: vídeo não encontrado: {video_path}")
    meta = json.loads(Path(args.meta).read_text(encoding="utf-8"))
    privacy = args.privacy or meta.get("privacyStatus", "unlisted")
    status = {
        "privacyStatus": "private" if args.publish_at else privacy,
        "selfDeclaredMadeForKids": bool(meta.get("selfDeclaredMadeForKids", False)),
    }
    if args.publish_at:
        status["publishAt"] = args.publish_at

    body = {
        "snippet": {
            "title": meta["title"][:100],
            "description": meta.get("description", ""),
            "tags": meta.get("tags", []),
            "categoryId": str(meta.get("categoryId", "23")),  # 23 = Comedy
            "defaultLanguage": meta.get("defaultLanguage", "pt-BR"),
            "defaultAudioLanguage": meta.get("defaultAudioLanguage", "pt-BR"),
        },
        "status": status,
    }

    yt = get_service()
    media = MediaFileUpload(str(video_path), chunksize=8 * 1024 * 1024, resumable=True, mimetype="video/mp4")
    req = yt.videos().insert(part="snippet,status", body=body, media_body=media)
    resp = None
    while resp is None:
        st, resp = req.next_chunk()
        if st:
            print(f"  upload: {int(st.progress() * 100)}%", flush=True)
    vid = resp["id"]
    print(f"UPLOAD CONCLUÍDO!")
    print(f"  Video ID:   {vid}")
    print(f"  Link:       https://youtu.be/{vid}")
    print(f"  Short:      https://www.youtube.com/shorts/{vid}")
    print(f"  Status:     {resp['status']['privacyStatus']}")


def cmd_stats(args):
    yt = get_service()
    res = yt.videos().list(part="snippet,statistics,status", id=args.video_id).execute()
    items = res.get("items", [])
    if not items:
        sys.exit(f"Vídeo não encontrado: {args.video_id}")
    v = items[0]
    s = v.get("statistics", {})
    print(f"Título:       {v['snippet']['title']}")
    print(f"Status:       {v['status']['privacyStatus']}")
    print(f"Views:        {s.get('viewCount', '0')}")
    print(f"Likes:        {s.get('likeCount', '0')}")
    print(f"Comentários:  {s.get('commentCount', '0')}")


def main():
    p = argparse.ArgumentParser(description="Gerenciador oficial do canal ● CONVERSA FIADA")
    sub = p.add_subparsers(dest="cmd", required=True)

    sub.add_parser("auth", help="Autentica via OAuth e salva token.json local")
    sub.add_parser("info", help="Mostra informações do canal autenticado")

    pl = sub.add_parser("list", help="Lista vídeos enviados")
    pl.add_argument("--max", type=int, default=15)

    pu = sub.add_parser("upload", help="Envia um vídeo MP4 para o YouTube")
    pu.add_argument("video", help="Caminho para o .mp4")
    pu.add_argument("--meta", required=True, help="Caminho para meta.json")
    pu.add_argument("--privacy", choices=["public", "unlisted", "private"], default=None)
    pu.add_argument("--publish-at", dest="publish_at", default=None, help="ISO8601 UTC ex: 2026-12-24T21:00:00Z")

    ps = sub.add_parser("stats", help="Estatísticas de um vídeo")
    ps.add_argument("video_id")

    args = p.parse_args()
    {"auth": cmd_auth, "info": cmd_info, "list": cmd_list, "upload": cmd_upload, "stats": cmd_stats}[args.cmd](args)


if __name__ == "__main__":
    main()
