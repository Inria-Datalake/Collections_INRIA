#!/usr/bin/env python3
"""Construit la carte du monde (contour simplifié + barycentres par pays)
et l'ajoute à src/geo.json.

Usage :
    python3 tools/build_world.py chemin/vers/ne_110m_admin_0_countries.geojson
"""
import json
import math
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
W, H = 720, 340
LAT0, LAT1 = -58.0, 84.0
EPS = 0.55

ALIAS = {
    "fr": "France", "us": "United States of America", "de": "Germany", "be": "Belgium",
    "ch": "Switzerland", "it": "Italy", "es": "Spain", "gb": "United Kingdom",
    "il": "Israel", "ca": "Canada", "hk": "Hong Kong", "pl": "Poland", "lb": "Lebanon",
    "dk": "Denmark", "nl": "Netherlands", "pt": "Portugal", "au": "Australia",
    "br": "Brazil", "cn": "China", "jp": "Japan", "in": "India", "tn": "Tunisia",
    "my": "Malaysia", "cl": "Chile", "se": "Sweden", "fi": "Finland", "no": "Norway",
    "nz": "New Zealand", "kr": "South Korea", "cz": "Czechia", "rs": "Serbia",
    "ru": "Russia", "ec": "Ecuador", "mu": "Mauritius", "tw": "Taiwan", "gr": "Greece",
    "at": "Austria", "ie": "Ireland", "ma": "Morocco", "dz": "Algeria", "eg": "Egypt",
    "ar": "Argentina", "mx": "Mexico", "za": "South Africa", "lu": "Luxembourg",
    "United States": "United States of America",
    "Russian Federation": "Russia",
    "Taiwan, Province of China": "Taiwan",
    "Korea, Republic of": "South Korea",
}


def proj(lon, lat):
    return ((lon + 180) / 360 * W, (LAT1 - lat) / (LAT1 - LAT0) * H)


def dp(pts, eps):
    if len(pts) < 3:
        return pts
    (x1, y1), (x2, y2) = pts[0], pts[-1]
    dmax, idx = 0.0, 0
    dx, dy = x2 - x1, y2 - y1
    n = math.hypot(dx, dy) or 1e-9
    for i in range(1, len(pts) - 1):
        px, py = pts[i]
        d = abs(dy * px - dx * py + x2 * y1 - y2 * x1) / n
        if d > dmax:
            dmax, idx = d, i
    if dmax > eps:
        return dp(pts[: idx + 1], eps)[:-1] + dp(pts[idx:], eps)
    return [pts[0], pts[-1]]


def polygons(geom):
    if not geom:
        return []
    if geom["type"] == "Polygon":
        return [geom["coordinates"]]
    if geom["type"] == "MultiPolygon":
        return geom["coordinates"]
    return []


def main():
    src = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "world.geojson")
    world = json.loads(src.read_text(encoding="utf-8"))
    paths, npts, centroids = [], 0, {}
    for feature in world["features"]:
        props = feature["properties"]
        name = props.get("NAME") or props.get("ADMIN") or ""
        best, best_area = None, 0.0
        for poly in polygons(feature["geometry"]):
            if not poly:
                continue
            ring = poly[0]
            pts = [proj(c[0], max(LAT0, min(LAT1, c[1]))) for c in ring]
            # un anneau fermé a ses extrémités confondues : on retire le doublon
            # final, sinon Douglas-Peucker s'effondre sur un segment nul.
            if len(pts) > 2 and pts[0] == pts[-1]:
                pts = pts[:-1]
            if len(pts) < 4:
                continue
            simp = dp(pts, EPS)
            if len(simp) < 4:
                continue
            npts += len(simp)
            paths.append("M" + " ".join(f"{x:.1f},{y:.1f}" for x, y in simp) + "Z")
            area = abs(sum(simp[i][0] * simp[(i + 1) % len(simp)][1]
                           - simp[(i + 1) % len(simp)][0] * simp[i][1]
                           for i in range(len(simp)))) / 2
            if area > best_area:
                best_area = area
                best = (round(sum(p[0] for p in simp) / len(simp), 1),
                        round(sum(p[1] for p in simp) / len(simp), 1))
        if best:
            centroids[name] = best
    # les noms du fichier HAL diffèrent parfois de Natural Earth :
    # on duplique le barycentre sous le nom utilisé dans publications.json
    for ours, ne in ALIAS.items():
        if ne in centroids and ours not in centroids:
            centroids[ours] = centroids[ne]

    land = "".join(paths)
    print(f"{len(paths)} anneaux, {npts} points, {len(land)} octets, {len(centroids)} pays")

    geo_path = ROOT / "src" / "geo.json"
    geo = json.loads(geo_path.read_text(encoding="utf-8"))
    geo["world"] = {"w": W, "h": H, "land": land, "at": centroids}
    geo_path.write_text(json.dumps(geo, ensure_ascii=False, indent=1), encoding="utf-8")
    print("geo.json mis à jour :", geo_path, len(geo_path.read_bytes()), "octets")

    pays = set()
    for rel in ("data/publications.json", "../../other/interstices/data/publications.json",
                "../../other/pepr/data/publications.json"):
        f = (ROOT / rel).resolve()
        if not f.exists():
            continue
        for r in json.loads(f.read_text(encoding="utf-8")):
            for c in (r.get("countries") or ([r["country"]] if r.get("country") else [])):
                pays.add(str(c))
    missing = sorted(c for c in pays if (ALIAS.get(c, c)) not in centroids)
    print("pays sans barycentre :", missing or "aucun")


if __name__ == "__main__":
    main()
