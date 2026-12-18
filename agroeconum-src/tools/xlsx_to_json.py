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


STRUCT_TYPES_INST = ("institution", "regroupinstitution")
STRUCT_TYPES_LAB = ("department", "laboratory", "regrouplaboratory")
INRIA_CENTRES = {
    "419153", "104751", "34586", "2497", "1096051", "129671", "104752",
    "118511", "454310", "1175218", "1225635", "1225627", "207728",
}


def detect_schema(df):
    cols = set(df.columns)
    if "Identifiant Hal" in cols or "Institutions" in cols:
        return "aggregated"
    if {"halID", "id_Aurehal"} <= cols:
        return "raw"
    raise SystemExit("Schema inconnu, colonnes : " + ", ".join(map(str, df.columns)))


def records_aggregated(df):
    """Excel déjà agrégé (une ligne par publication, valeurs séparées par ';')."""
    out = []
    for _, row in df.iterrows():
        g = lambda k: txt(row.get(k))
        domains = []
        for d in split_list(g("Domaines")):
            r = ROOT(d)
            if r and r not in domains:
                domains.append(r)
        codes = split_list(g("Code_Pays"))
        names = split_list(g("Pays"))
        out.append({
            "halId": g("Identifiant Hal"),
            "year": g("Année"),
            "docType": g("Type de document") or "UNDEFINED",
            "authors": split_list(g("Auteurs")),
            "institutions": split_list(g("Institutions")),
            "labs": split_list(g("Laboratoires")),
            "teams": split_list(g("Equipes de recherche")),
            "teamAcronyms": split_list(g("Acronymes équipes")),
            "anr": split_list(g("Projets ANR")),
            "european": split_list(g("Projets Européens")),
            "cities": split_list(g("Villes")) or split_list(g("Ville")),
            "countries": codes or names,
            "countryNames": names,
            "domains": domains,
            "keywords": split_list(g("Mots-clés")),
            "inria": g("Inria").strip().lower() == "inria",
        })
    return [r for r in out if r["halId"]]


def records_raw(df):
    """Export AureHAL brut : une ligne par publication x auteur x entité."""
    structures, relations = {}, {}
    for _, row in df.iterrows():
        ids = [i for i in re.findall(r"\d+", txt(row.get("id_Aurehal")))]
        for sid in ids:
            structures[sid] = {
                "type": txt(row.get("type")).lower(),
                "name": txt(row.get("name")),
                "acronym": txt(row.get("acronym")),
                "country": txt(row.get("country")),
            }
            relations[sid] = re.findall(r"\d+", txt(row.get("relations")))

    def with_parents(ids):
        seen, stack = [], list(ids)
        while stack:
            sid = stack.pop(0)
            if sid in seen:
                continue
            seen.append(sid)
            stack.extend(relations.get(sid, []))
        return seen

    out = []
    for hal_id, g in df.groupby("halID", sort=False):
        year = next((v for v in g["year"] if txt(v)), "")
        doc = next((v for v in g["DocType"] if txt(v)), "UNDEFINED")

        authors = []
        for a in g["author"]:
            if txt(a) and a.strip() not in authors:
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

        direct = []
        for v in g["id_Aurehal"]:
            for sid in re.findall(r"\d+", txt(v)):
                if sid not in direct:
                    direct.append(sid)

        institutions, labs, teams, acronyms = [], [], [], []
        cities, countries = [], []
        for sid in with_parents(direct):
            st = structures.get(sid)
            if not st:
                continue
            kind = st["type"]
            if kind in STRUCT_TYPES_INST and st["name"] and st["name"] not in institutions:
                institutions.append(st["name"])
            elif kind in STRUCT_TYPES_LAB and st["name"] and st["name"] not in labs:
                labs.append(st["name"])
            elif kind == "researchteam":
                if st["name"] and st["name"] not in teams:
                    teams.append(st["name"])
                if st["acronym"] and st["acronym"] not in acronyms:
                    acronyms.append(st["acronym"])
            if st["country"] and st["country"] not in countries:
                countries.append(st["country"])

        for _, row in g.iterrows():
            city = parse_city(row.get("address"))
            if city and city not in cities:
                cities.append(city)

        inria = bool((g["Inria"].astype(str).str.lower() == "oui").any())
        if not inria:
            inria = any(sid in INRIA_CENTRES for sid in with_parents(direct))

        out.append({
            "halId": hal_id,
            "year": year,
            "docType": doc,
            "authors": authors,
            "institutions": institutions,
            "labs": labs,
            "teams": teams,
            "teamAcronyms": acronyms,
            "anr": [],
            "european": [],
            "cities": cities,
            "countries": countries,
            "countryNames": [],
            "domains": domains,
            "keywords": keywords,
            "inria": inria,
        })
    return out


def main():
    if len(sys.argv) < 3:
        raise SystemExit(__doc__)
    src, dst = sys.argv[1], sys.argv[2]

    df = pd.read_excel(src, sheet_name=0, dtype=str).fillna("")
    schema = detect_schema(df)
    out = records_aggregated(df) if schema == "aggregated" else records_raw(df)

    with open(dst, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, separators=(",", ":"))

    import datetime
    dash = os.path.join(os.path.dirname(os.path.abspath(dst)), "..", "dashboard.json")
    with open(dash, "w", encoding="utf-8") as f:
        json.dump({"extracted": datetime.date.today().isoformat()}, f, ensure_ascii=False, indent=2)
        f.write("\n")

    def nz(key):
        return sum(1 for r in out if r.get(key))

    print(f"schema : {schema}")
    print(f"{len(out)} publications ecrites dans {dst}")
    for key in ("authors", "institutions", "labs", "teams", "cities", "countries", "anr"):
        print(f"  {key:14} : {nz(key):4} publications renseignees")
    print(f"  Inria          : {sum(1 for r in out if r.get('inria'))}")
    print(f"date d'extraction ecrite dans {dash}")


if __name__ == "__main__":
    main()
