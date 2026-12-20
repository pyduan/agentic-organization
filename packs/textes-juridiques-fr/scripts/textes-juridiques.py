#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["duckdb"]
# ///
"""
textes-juridiques.py — texte d'un acte EUR-Lex ou d'un article de Légifrance, sans navigateur.

Les deux sites bloquent curl : EUR-Lex répond 202 vide (contrôle anti-robot AWS),
Légifrance 403 (Cloudflare). D'où trois sources ouvertes, vérifiées en décembre 2026.

**EUR-Lex → CELLAR**, la base de l'Office des publications, qui sert le même texte
par négociation de contenu, sans compte : `publications.europa.eu/resource/celex/<CELEX>`
avec `Accept: application/xhtml+xml` et `Accept-Language: fra`. Les versions
consolidées (`0<année>R<num>-<AAAAMMJJ>`) se listent par le SPARQL public.

**Légifrance, sans clé → jeu LEGI de la DINUM** (data.gouv.fr, hébergé sur Hugging Face
sous `AgentPublic/legi`), un parquet par code. DuckDB n'en lit que les lignes utiles
par requêtes HTTP partielles : un article en quelques secondes, avec toutes ses
versions. **Limite : instantané, pas le direct** (dernière mise à jour lue à chaque appel).

**Légifrance, avec clé → API PISTE de la DILA**, le texte du jour. Les identifiants
OAuth de l'application PISTE (pas son « API Key ») se lisent dans l'environnement,
`PISTE_CLIENT_ID` et `PISTE_CLIENT_SECRET`, ou à défaut au Trousseau macOS sous
`piste-legifrance-client-id` et `piste-legifrance-client-secret`. Jamais affichés.

Usage :
    textes-juridiques.py eurlex 32016R0679 --article 5
    textes-juridiques.py eurlex 32016R0679 --consolide          # dernière consolidation
    textes-juridiques.py eurlex-versions 32016R0679
    textes-juridiques.py legi "Code civil" 1240 [--historique]
    textes-juridiques.py legifrance "Code civil" 1240           # PISTE, texte du jour
    textes-juridiques.py legifrance-id LEGIARTI000032041571

Sortie : texte brut sur stdout, la provenance (source, version, date) en tête.
"""
import argparse
import html
import json
import os
import re
import subprocess
import sys
import unicodedata
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from html.parser import HTMLParser

UA = {"User-Agent": "textes-juridiques/1.0"}
SPARQL = "https://publications.europa.eu/webapi/rdf/sparql"
HF = "https://huggingface.co/datasets/AgentPublic/legi"
PISTE_TOKEN = "https://oauth.piste.gouv.fr/api/oauth/token"
PISTE_API = "https://api.piste.gouv.fr/dila/legifrance/lf-engine-app"


def get(url, headers=None, data=None, timeout=60):
    req = urllib.request.Request(url, data=data, headers={**UA, **(headers or {})})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read().decode("utf-8")


# ---------- EUR-Lex (CELLAR) ----------

class _Texte(HTMLParser):
    BLOCS = {"p", "div", "tr", "li", "h1", "h2", "h3", "h4", "br", "table"}

    def __init__(self):
        super().__init__()
        self.out, self.skip = [], 0

    def handle_starttag(self, tag, attrs):
        if tag in ("script", "style", "head"):
            self.skip += 1
        if tag in self.BLOCS:
            self.out.append("\n")
        if tag == "td":
            self.out.append(" ")

    def handle_endtag(self, tag):
        if tag in ("script", "style", "head"):
            self.skip -= 1
        if tag in self.BLOCS:
            self.out.append("\n")

    def handle_data(self, d):
        if not self.skip:
            self.out.append(d)


def xhtml_en_texte(x):
    p = _Texte()
    p.feed(x)
    t = html.unescape("".join(p.out)).replace("\xa0", " ")
    lignes = [re.sub(r"[ \t]+", " ", l).strip() for l in t.split("\n")]
    return re.sub(r"\n{3,}", "\n\n", "\n".join(lignes)).strip()


def sparql(q):
    r = get(SPARQL, {"Accept": "application/sparql-results+json"},
            urllib.parse.urlencode({"query": q}).encode())
    return [{k: v["value"] for k, v in b.items()} for b in json.loads(r)["results"]["bindings"]]


def versions_consolidees(celex):
    q = f"""PREFIX cdm: <http://publications.europa.eu/ontology/cdm#>
SELECT DISTINCT ?celex WHERE {{
  ?c cdm:act_consolidated_consolidates_resource_legal ?b .
  ?b cdm:resource_legal_id_celex "{celex}"^^<http://www.w3.org/2001/XMLSchema#string> .
  ?c cdm:resource_legal_id_celex ?celex }} ORDER BY DESC(?celex)"""
    return [r["celex"] for r in sparql(q)]


def extraire_article(xhtml, num):
    # CELLAR balise normalement chaque article. Les limites de ce bloc
    # excluent les annexes, notes finales et titres du chapitre suivant.
    try:
        racine = ET.fromstring(xhtml)
    except ET.ParseError:
        racine = None
    if racine is not None:
        blocs = [e for e in racine.iter() if e.get("id") == f"art_{num}"
                 and "eli-subdivision" in e.get("class", "").split()]
        if len(blocs) > 1:
            sys.exit(f"Article {num} ambigu dans le texte.")
        if blocs:
            bloc = blocs[0]
            bloc.tail = None
            for element in bloc.iter():
                element.tag = element.tag.split("}")[-1]
            return xhtml_en_texte(ET.tostring(bloc, encoding="unicode", method="html"))

    # Anciennes éditions sans identifiants structurés.
    lignes = xhtml_en_texte(xhtml).splitlines()
    cible = re.compile(rf"Article {re.escape(str(num))}", re.I)
    limite = re.compile(
        r"Article (?:1er|\d+[a-z]*(?: (?:bis|ter|quater))?)|"
        r"(?:ANNEXES?|ANNEX(?:ES)?|CHAPITRE|CHAPTER|SECTION|TITRE|TITLE|PARTIE|PART)"
        r"(?: [IVXLCDM0-9A-Z]+)?(?: [—–:-] .*)?", re.I)
    positions = [i for i, ligne in enumerate(lignes) if cible.fullmatch(ligne)]
    if len(positions) != 1:
        sys.exit(f"Article {num} introuvable ou ambigu dans le texte.")
    debut = positions[0]
    fin = next((i for i in range(debut + 1, len(lignes))
                if limite.fullmatch(lignes[i])), len(lignes))
    return "\n".join(lignes[debut:fin]).strip()


def cmd_eurlex(a):
    celex = a.celex
    if a.consolide:
        v = versions_consolidees(celex)
        if not v:
            sys.exit(f"Aucune version consolidée pour {celex}.")
        celex = v[0]
    x = get(f"https://publications.europa.eu/resource/celex/{celex}",
            {"Accept": "application/xhtml+xml", "Accept-Language": a.langue}, timeout=120)
    t = extraire_article(x, a.article) if a.article else xhtml_en_texte(x)
    print(f"# Source : CELLAR, CELEX {celex}, langue {a.langue}\n# https://eur-lex.europa.eu/legal-content/FR/TXT/?uri=CELEX:{celex}\n")
    print(t)


def cmd_eurlex_versions(a):
    v = versions_consolidees(a.celex)
    print("\n".join(v) if v else f"Aucune version consolidée pour {a.celex}.")


# ---------- Légifrance, jeu LEGI (Hugging Face, sans clé) ----------

def slug_code(nom):
    s = unicodedata.normalize("NFKD", nom).encode("ascii", "ignore").decode().lower()
    return "legi_" + re.sub(r"[^a-z0-9]+", "_", s).strip("_")


def cmd_legi(a):
    import duckdb
    slug = slug_code(a.code)
    arbre = json.loads(get(f"https://huggingface.co/api/datasets/AgentPublic/legi/tree/main/data/legi-latest/{slug}"))
    fichiers = [f"{HF}/resolve/main/{f['path']}" for f in arbre if f["path"].endswith(".parquet")]
    if not fichiers:
        sys.exit(f"Pas de dossier {slug} dans le jeu LEGI.")
    maj = json.loads(get("https://huggingface.co/api/datasets/AgentPublic/legi"))["lastModified"][:10]
    con = duckdb.connect()
    con.execute("INSTALL httpfs; LOAD httpfs;")
    filtre = "" if a.historique else "and status = 'VIGUEUR'"
    rows = con.execute(
        f"""select doc_id, status, start_date, end_date, chunk_index, text
            from read_parquet(?) where number = ? {filtre}
            order by start_date desc, doc_id, chunk_index""", [fichiers, a.article]).fetchall()
    if not rows:
        sys.exit(f"{a.article} introuvable dans {a.code} (jeu LEGI du {maj}). Vérifier la graphie, ou --historique pour un article abrogé.")
    print(f"# Source : jeu LEGI de la DINUM (AgentPublic/legi), mis à jour le {maj} : pas le texte du jour\n")
    vu = None
    for doc, statut, debut, fin, idx, txt in rows:
        if doc != vu:
            fin_aff = "" if fin.startswith("2999") else f" au {fin}"
            print(f"\n## {a.code}, article {a.article} : {statut}, du {debut}{fin_aff} ({doc})\n")
            vu, dernier = doc, ""
        # Les morceaux se recouvrent : on ne réimprime pas le recouvrement.
        txt = txt.strip()
        k = next((n for n in range(min(len(dernier), len(txt)), 20, -1) if dernier.endswith(txt[:n])), 0)
        print(txt[k:])
        dernier = txt


# ---------- Légifrance, API PISTE (clé au Trousseau) ----------

def trousseau(service):
    env = os.environ.get({"piste-legifrance-client-id": "PISTE_CLIENT_ID",
                          "piste-legifrance-client-secret": "PISTE_CLIENT_SECRET"}[service])
    if env:
        return env
    try:
        r = subprocess.run(["security", "find-generic-password", "-s", service, "-w"],
                           capture_output=True, text=True)
    except FileNotFoundError:
        r = None
    if not r or r.returncode:
        sys.exit(f"Secret {service} introuvable. Exporter PISTE_CLIENT_ID et PISTE_CLIENT_SECRET,\n"
                 f"ou sur macOS : security add-generic-password -s {service} -a \"$USER\" -w")
    return r.stdout.strip()


def piste(route, corps):
    tok = json.loads(get(PISTE_TOKEN, {"Content-Type": "application/x-www-form-urlencoded"},
                         urllib.parse.urlencode({
                             "grant_type": "client_credentials", "scope": "openid",
                             "client_id": trousseau("piste-legifrance-client-id"),
                             "client_secret": trousseau("piste-legifrance-client-secret")}).encode()))["access_token"]
    return json.loads(get(f"{PISTE_API}{route}", {"Authorization": f"Bearer {tok}",
                          "Content-Type": "application/json", "Accept": "application/json"},
                          json.dumps(corps).encode()))


def afficher_article(art):
    if not art:
        sys.exit("Article introuvable.")
    print(f"# Source : API Légifrance (PISTE), {art.get('id')}, état {art.get('etat')}\n"
          f"# https://www.legifrance.gouv.fr/codes/article_lc/{art.get('id')}\n")
    print(xhtml_en_texte(art.get("texteHtml") or art.get("texte") or ""))


def cmd_legifrance(a):
    codes = piste("/list/code", {"pageSize": 300, "pageNumber": 1, "states": ["VIGUEUR"]})["results"]
    nom = unicodedata.normalize("NFC", a.code).lower()
    code = next((c for c in codes if unicodedata.normalize("NFC", c["titre"]).lower() == nom), None)
    if not code:
        sys.exit(f"Code « {a.code} » introuvable dans la liste PISTE.")
    r = piste("/consult/getArticleWithIdAndNum", {"id": code["id"], "num": a.article})
    afficher_article(r.get("article"))


def cmd_legifrance_id(a):
    afficher_article(piste("/consult/getArticle", {"id": a.id}).get("article"))


def main():
    p = argparse.ArgumentParser(description=__doc__.split("\n")[1])
    s = p.add_subparsers(dest="cmd", required=True)
    e = s.add_parser("eurlex", help="texte d'un acte UE par CELLAR")
    e.add_argument("celex")
    e.add_argument("--langue", default="fra", help="code ISO 639-2 : fra, eng, deu…")
    e.add_argument("--consolide", action="store_true", help="dernière version consolidée")
    e.add_argument("--article", help="numéro d'article seul (2, 10a…)")
    e.set_defaults(f=cmd_eurlex)
    v = s.add_parser("eurlex-versions", help="versions consolidées d'un acte")
    v.add_argument("celex")
    v.set_defaults(f=cmd_eurlex_versions)
    l = s.add_parser("legi", help="article d'un code par le jeu LEGI, sans clé")
    l.add_argument("code")
    l.add_argument("article")
    l.add_argument("--historique", action="store_true", help="toutes les versions, abrogées comprises")
    l.set_defaults(f=cmd_legi)
    f = s.add_parser("legifrance", help="article d'un code par l'API PISTE, texte du jour")
    f.add_argument("code")
    f.add_argument("article")
    f.set_defaults(f=cmd_legifrance)
    i = s.add_parser("legifrance-id", help="article par identifiant LEGIARTI, API PISTE")
    i.add_argument("id")
    i.set_defaults(f=cmd_legifrance_id)
    a = p.parse_args()
    a.f(a)


if __name__ == "__main__":
    main()
