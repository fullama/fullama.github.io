"""Regenerate _data/publications.json from Europe PMC (PubMed-indexed papers linked to the ORCID)."""

import html
import json
import re
import urllib.parse
import urllib.request
from pathlib import Path

ORCID = "0000-0002-0884-8124"
ME = "Fullam A"
OUT = Path(__file__).resolve().parent.parent / "_data" / "publications.json"

CO_FIRST = {
    "10.1186/s13059-021-02393-0": ["Orakov A", "Fullam A"],
    "10.1093/nar/gkad943": ["Schmidt TSB", "Fullam A"],
    "10.1093/nar/gkaf1225": ["Nishijima S", "Fullam A", "Schmidt TSB"],
}
SKIP_TYPES = {"Published Erratum", "correction", "Preprint"}
NAME_FIX = {"Prasoodanan Pk V": "Prasoodanan PKV"}
TITLE_FIX = {
    "10.1093/nar/gkag1163": ("proMGE2-a ", "proMGE2: a "),
    "10.1126/science.aaa6806": ("Tumor evolution. ", ""),
    "10.1126/science.1251343": ("Mobile DNA in cancer. ", ""),
}


def fetch():
    query = f'AUTHORID:"{ORCID}" AND SRC:MED'
    url = "https://www.ebi.ac.uk/europepmc/webservices/rest/search?" + urllib.parse.urlencode(
        {"query": query, "format": "json", "pageSize": 1000, "resultType": "core"}
    )
    with urllib.request.urlopen(url, timeout=60) as r:
        return json.load(r)["resultList"]["result"]


def short_authors(names):
    people = [n for n in names if re.fullmatch(r"\S.* [A-Z][A-Za-z]{0,3}", n)]
    if len(people) <= 8:
        return people
    shown = people[:3]
    if ME in people[3:-1]:
        shown += ["…", ME]
    return shown + ["…", people[-1]]


def entry(r):
    doi = r.get("doi", "").lower()
    names = [NAME_FIX.get(a.strip(), a.strip()) for a in r["authorString"].rstrip(".").split(",")]
    star = set(CO_FIRST.get(doi, []))
    lead = names[0] == ME or ME in star
    authors = [n + "*" if n in star else n for n in short_authors(names)]
    title = html.unescape(r["title"]).rstrip(".")
    title = re.sub(r"</i>\s*<i>", "", title)
    if doi in TITLE_FIX:
        old, new = TITLE_FIX[doi]
        title = title.replace(old, new)
        if not new:
            title = title[0].upper() + title[1:]
    types = set(r.get("pubTypeList", {}).get("pubType", []))
    journal = r.get("journalInfo", {}).get("journal", {})
    return {
        "title": title,
        "authors": ", ".join(authors),
        "journal": journal.get("isoabbreviation") or journal.get("title", ""),
        "year": int(r["pubYear"]),
        "date": r.get("journalInfo", {}).get("printPublicationDate") or r.get("firstPublicationDate", ""),
        "doi": doi,
        "lead": lead,
        "review": bool(types & {"Review", "review-article"}),
        "cited_by": r.get("citedByCount", 0),
    }


def main():
    rows = []
    for r in fetch():
        types = set(r.get("pubTypeList", {}).get("pubType", []))
        if types & SKIP_TYPES:
            continue
        rows.append(entry(r))
    rows.sort(key=lambda e: (-e["year"], not e["lead"], -e["cited_by"]))
    for e in rows:
        del e["cited_by"]
    OUT.write_text(json.dumps(rows, indent=2, ensure_ascii=False) + "\n")
    print(f"{len(rows)} papers written to {OUT}")


if __name__ == "__main__":
    main()
