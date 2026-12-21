"""Fetch the newest records in the Discogs collection and save them to data/discogs.json.

Runs in GitHub Actions with the DISCOGS_TOKEN secret (a Discogs personal access token).
The token never reaches the website; only the public collection details are written.
"""
import json
import os
import re
import sys
import urllib.request
from datetime import datetime, timezone

API = "https://api.discogs.com"
OUT = "data/discogs.json"
KEEP = 100  # newest records to store; the page shows the first 24

token = os.environ.get("DISCOGS_TOKEN", "").strip()
if not token:
    print("DISCOGS_TOKEN is not set; skipping.")
    sys.exit(0)


def get(path):
    req = urllib.request.Request(API + path, headers={
        "Authorization": "Discogs token=" + token,
        "User-Agent": "teddyvadmad.com-collection-sync/1.0",
    })
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r)


def clean_artist(name):
    # Discogs adds " (2)" etc. to tell apart artists with the same name
    return re.sub(r"\s\(\d+\)$", "", name)


username = get("/oauth/identity")["username"]
releases, total, page = [], 0, 1
while len(releases) < KEEP:
    data = get(f"/users/{username}/collection/folders/0/releases"
               f"?sort=added&sort_order=desc&per_page=100&page={page}")
    total = data["pagination"]["items"]
    for item in data["releases"]:
        info = item["basic_information"]
        fmt = info.get("formats") or [{}]
        releases.append({
            "id": info["id"],
            "title": info["title"],
            "artist": ", ".join(clean_artist(a["name"]) for a in info.get("artists", [])),
            "year": info.get("year") or None,
            "format": fmt[0].get("name"),
            "cover": info.get("cover_image") or info.get("thumb") or None,
            "url": f"https://www.discogs.com/release/{info['id']}",
            "added": item.get("date_added"),
        })
    if page >= data["pagination"]["pages"]:
        break
    page += 1
releases = releases[:KEEP]

new = {"username": username, "total": total, "releases": releases}

# Only rewrite the file when the collection changed, so the repo isn't spammed with commits.
try:
    with open(OUT, encoding="utf-8") as f:
        old = json.load(f)
    old.pop("updated", None)
    if old == new:
        print("No change in the collection.")
        sys.exit(0)
except (FileNotFoundError, json.JSONDecodeError):
    pass

new["updated"] = datetime.now(timezone.utc).isoformat(timespec="seconds")
os.makedirs(os.path.dirname(OUT), exist_ok=True)
with open(OUT, "w", encoding="utf-8") as f:
    json.dump(new, f, ensure_ascii=False, indent=1)
print(f"Saved {len(releases)} of {total} records for {username}.")
