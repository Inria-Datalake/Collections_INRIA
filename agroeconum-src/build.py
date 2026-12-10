#!/usr/bin/env python3
"""Assemble index.html à partir de src/ (squelette + CSS + JS + géométrie).

Usage :
    python3 build.py                          # écrit ./index.html
    python3 build.py ../docs/agroeconum/index.html   # écrit directement dans docs/

Aucune dépendance : Python 3.8+ suffit.
"""
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent
SRC = ROOT / "src"
target = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "index.html"
if not target.is_absolute():
    target = (pathlib.Path.cwd() / target).resolve()

shell = (SRC / "index.html").read_text(encoding="utf-8")
css = (SRC / "dash.css").read_text(encoding="utf-8")
js = (SRC / "dash.js").read_text(encoding="utf-8")
extras = SRC / "extras.js"
if extras.exists():
    js += "\n" + extras.read_text(encoding="utf-8")
geo = json.loads((SRC / "geo.json").read_text(encoding="utf-8"))

# la géométrie de la carte est injectée en JSON compact dans dash.js
js = js.replace("__GEO__", json.dumps(geo, ensure_ascii=False, separators=(",", ":")))

out = shell.replace("__CSS__", css).replace("__JS__", js)

if "__CSS__" in out or "__JS__" in out or "__GEO__" in out:
    raise SystemExit("Placeholder non remplacé, vérifiez src/")

target.parent.mkdir(parents=True, exist_ok=True)
target.write_text(out, encoding="utf-8")
print("écrit :", target, len(out.encode("utf-8")), "octets")
