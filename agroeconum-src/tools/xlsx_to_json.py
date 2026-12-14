#!/usr/bin/env python3
"""Convertit l'export Excel AureHAL en data/publications.json.

Le fichier source a une ligne par (publication, auteur, entité) ; ce script
regroupe par halID pour obtenir une ligne par publication, avec des listes
d'auteurs, de laboratoires, de villes, de pays, de domaines et de mots-clés.

Usage :
    python3 tools/xlsx_to_json.py publications.xlsx data/publications.json
    python3 tools/xlsx_to_json.py publications.xlsx data/publications.json --with-abstract

Dépendances : pandas et openpyxl (pip install pandas openpyxl).
"""
import json
import os
import re
import sys

import pandas as pd

# domaines HAL : on garde la racine ("Computer Science [cs]/..." -> "Computer Science [cs]")
ROOT = lambda d: str(d).split("/")[0].strip()

# villes : dernier code postal de l'adresse, puis le nom qui suit
POSTAL = re.compile(r"(\d{5})\s*[, ]?\s*([A-Za-zÀ-ÖØ-öø-ÿ'’\-. ]+)")
CEDEX = re.compile(r"\b(?:cedex|CEDEX|Cedex)\b")

CITY_CASE = {
    # variantes d'orthographe rencontrées dans les adresses
    "Montepellier": "Montpellier",
    "Villenave D'Ornon": "Villenave-d'Ornon",
    "Le Kremlin-Bicêtrefrance": "Le Kremlin-Bicêtre",
    "Montbonnot Saint-Martin": "Montbonnot-Saint-Martin",
    "Marne-La-Vallée": "Marne-la-Vallée",
    "Petit Bourg": "Petit-Bourg",
    "Gif Sur Yvette": "Gif-sur-Yvette",
    "Gif-Sur-Yvette": "Gif-sur-Yvette",
    "Gif": "Gif-sur-Yvette",
    "Champs Sur Marne": "Champs-sur-Marne",
    "Clermont Ferrand": "Clermont-Ferrand",
    "Saint-Genés Champanelle": "Saint-Genès-Champanelle",
    "Jouy En Josas": "Jouy-en-Josas",
    "Bry-Sur-Marne": "Bry-sur-Marne",
    "Paris Dedex": "Paris",
    "Rennes Cédex": "Rennes",
    "Surgeres": "Surgères",
    "Vandoeuvre-Lès-Nancy": "Vandœuvre-lès-Nancy",
    "Evry": "Évry-Courcouronnes",
    "Castanet Tolosan": "Castanet-Tolosan",
    "Montferrier Sur Lez": "Montferrier-sur-Lez",
    "Orleans": "Orléans",
    "Aubiere": "Aubière",
    "Villeneuve D'Ascq": "Villeneuve-d'Ascq",
    "Saint Ismier": "Saint-Ismier",
    "La Tronche": "La Tronche",
    # villes étrangères : on enlève le pays collé au nom
    "Zaragoza - España": "Zaragoza",
    "Torino Italie": "Torino",
    "Bologna Italiy": "Bologna",
    "Chemnitz Germany": "Chemnitz",
    "Auckland Mail Centreauckland": "Auckland",
    "Berlinhauptgebäuderaum": "Berlin",
    "Er Piso. Santiago": "Santiago",
    "Turun Yliopisto": "Turku",
    "Santiago De Compostela": "Santiago de Compostela",
    # valeurs qui ne sont pas des villes
    "P.R.China": "", "China": "", "Usa": "", "Israel": "", "Mauritius": "", "Guadeloupe": "",
}


def fr_case(value):
    """Casse des noms de lieux français : Jouy-en-Josas, Villenave-d'Ornon..."""
    out = value.title()
    for a, b in (("-D'", "-d'"), (" D'", " d'"), (" L'", " l'"), ("-En-", "-en-"), ("-Sur-", "-sur-"),
                 ("-Les-", "-les-"), ("-La-", "-la-"), ("-Le-", "-le-"), ("-De-", "-de-"), ("-Du-", "-du-"),
                 ("-Lès-", "-lès-"), ("-Sous-", "-sous-"), ("-Et-", "-et-")):
        out = out.replace(a, b)
    return out


def parse_city(address):
    if not isinstance(address, str) or not address.strip():
        return ""
    last = None
    for m in POSTAL.finditer(address):
        last = m
    if not last:
        return ""
    tail = CEDEX.split(last.group(2))[0]
    tail = re.sub(r"\s+\d+.*$", "", tail).strip(" ,;.-")
    if len(tail) < 3:
        return ""
    tail = fr_case(tail)
    return CITY_CASE.get(tail, tail)


def txt(value):
    """Valeur texte nettoyée, '' si la cellule est vide (NaN, None)."""
    return value.strip() if isinstance(value, str) else ""


def split_list(value, sep=";"):
    if not isinstance(value, str):
        return []
    return [x.strip() for x in value.split(sep) if x.strip()]


def main():
    if len(sys.argv) < 3:
        raise SystemExit(__doc__)
    src, dst = sys.argv[1], sys.argv[2]
    with_abstract = "--with-abstract" in sys.argv[3:]

    df = pd.read_excel(src, sheet_name=0, dtype=str)
    missing = {"halID", "year", "DocType", "author"} - set(df.columns)
    if missing:
        raise SystemExit(f"Colonnes manquantes : {', '.join(sorted(missing))}")

    out = []
    for hal_id, g in df.groupby("halID", sort=False):
        year = next((v for v in g["year"] if isinstance(v, str) and v.strip()), "")
        doc = next((v for v in g["DocType"] if isinstance(v, str) and v.strip()), "UNDEFINED")

        authors = []
        for a in g["author"]:
            if isinstance(a, str) and a.strip() and a.strip() not in authors:
                authors.append(a.strip())

        domains, keywords = [], []
        for d in g["hal_domain"]:
            for x in split_list(d):
                r = ROOT(x)
                if r and r not in domains:
                    domains.append(r)
        for k in g["hal_keywords"]:
            for x in split_list(k):
                if x not in keywords:
                    keywords.append(x)

        labs, orgs, cities, countries = [], [], [], []
        for _, row in g.iterrows():
            kind = txt(row.get("type"))
            label = txt(row.get("acronym")) or txt(row.get("name"))
            if kind == "laboratory" and label and label not in labs:
                labs.append(label)
            if kind in ("institution", "regroupinstitution", "regrouplaboratory") and label and label not in orgs:
                orgs.append(label)
            city = parse_city(row.get("address"))
            if city and city not in cities:
                cities.append(city)
            pays = txt(row.get("Nom_Pays"))
            if pays and pays not in countries:
                countries.append(pays)

        centres = [c for c in dict.fromkeys(txt(v) for v in g["Centre"].tolist()) if c]
        record = {
            "halId": hal_id,
            "year": year,
            "docType": doc,
            "authors": authors,
            "labs": labs,
            "orgs": orgs,
            "cities": cities,
            "countries": countries,
            "domains": domains,
            "keywords": keywords,
            "inria": bool((g["Inria"] == "oui").any()),
            "centre": centres[0] if centres else "",
        }
        if with_abstract:
            record["abstract"] = next((a for a in g["abstract"] if isinstance(a, str) and a.strip()), "")
        out.append(record)

    with open(dst, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, separators=(",", ":"))

    # date d'extraction affichée dans le pied de page du tableau de bord
    import datetime
    dash = os.path.join(os.path.dirname(dst) or ".", "..", "dashboard.json")
    with open(dash, "w", encoding="utf-8") as f:
        json.dump({"extracted": datetime.date.today().isoformat()}, f, ensure_ascii=False, indent=2)
        f.write("\n")
    print(f"date d'extraction écrite dans {dash}")

    n_lab = sum(1 for r in out if r["labs"])
    n_city = sum(1 for r in out if r["cities"])
    print(f"{len(out)} publications écrites dans {dst}")
    print(f"  avec laboratoire : {n_lab} | avec ville : {n_city} | Inria : {sum(r['inria'] for r in out)}")
    print(f"  auteurs distincts : {len({a for r in out for a in r['authors']})} | laboratoires : {len({l for r in out for l in r['labs']})}")
    print(f"  pays : {len({c for r in out for c in r['countries']})} | villes : {len({c for r in out for c in r['cities']})}")


if __name__ == "__main__":
    main()
