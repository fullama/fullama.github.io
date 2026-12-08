"""Regenerate assets/data/atlas.json (SPIRE sampling sites) and _includes/world-land.svg."""

import csv
import io
import json
import math
import urllib.request
from collections import Counter, defaultdict
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
API = "https://spire.embl.de/api/v1/samples?has_coordinates=true&format=tsv&limit=10000&offset={}"
LAND = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_land.geojson"
TYPES = ["HumanSample", "AnimalSample", "EnvironmentalSample", "OceanSample"]
W = 1000
A1, A2, A3, A4 = 1.340264, -0.081106, 0.000893, 0.003796
M = math.sqrt(3) / 2
XMAX, YMAX = 2.70663, 1.31731
H = round(W * YMAX / XMAX)


def project(lon, lat):
    lam, phi = math.radians(lon), math.radians(lat)
    t = math.asin(M * math.sin(phi))
    t2, t6 = t * t, t ** 6
    x = lam * math.cos(t) / (M * (A1 + 3 * A2 * t2 + t6 * (7 * A3 + 9 * A4 * t2)))
    y = t * (A1 + A2 * t2 + t6 * (A3 + A4 * t2))
    return (x / XMAX + 1) * W / 2, (1 - y / YMAX) * H / 2


def get(url):
    with urllib.request.urlopen(url, timeout=180) as r:
        return r.read().decode()


def samples():
    offset = 0
    while True:
        rows = list(csv.DictReader(io.StringIO(get(API.format(offset))), delimiter="\t"))
        yield from rows
        if len(rows) < 10000:
            return
        offset += 10000


def atlas():
    sites = defaultdict(lambda: {"types": Counter(), "data": Counter(), "studies": Counter(), "country": "", "year": 9999})
    total = Counter()
    studies = set()
    for r in samples():
        studies.add(r["study"])
        site = sites[(round(float(r["latitude"]), 3), round(float(r["longitude"]), 3))]
        site["types"][r["sample_type"]] += 1
        site["studies"][r["study"]] += 1
        site["country"] = r["country"]
        if r["collection_year"]:
            site["year"] = min(site["year"], int(float(r["collection_year"])))
        flags = set(r["data"].split(","))
        for d in ("mags", "viruses", "eukaryotes"):
            if d in flags:
                site["data"][d] += 1
                total[d] += 1
        total["samples"] += 1
    rows = []
    for (lat, lon), s in sites.items():
        x, y = project(lon, lat)
        top, _ = s["studies"].most_common(1)[0]
        rows.append([round(x, 1), round(y, 1), *[s["types"][t] for t in TYPES],
                     s["data"]["mags"], s["data"]["viruses"], s["data"]["eukaryotes"],
                     len(s["studies"]), top, s["country"], s["year"] if s["year"] < 9999 else None])
    rows.sort(key=lambda r: -sum(r[2:6]))
    total["sites"] = len(rows)
    total["studies"] = len(studies)
    return rows, total


def land_path():
    geo = json.loads(get(LAND))
    parts = []
    for f in geo["features"]:
        g = f["geometry"]
        polys = g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]]
        for poly in polys:
            for ring in poly:
                pts = [project(lon, max(lat, -89.9)) for lon, lat in ring]
                parts.append("M" + "L".join(f"{x:.1f} {y:.1f}" for x, y in pts) + "Z")
    return "".join(parts)


def main():
    rows, total = atlas()
    out = {
        "width": W,
        "height": H,
        "as_of": date.today().isoformat(),
        "types": TYPES,
        "columns": ["x", "y", *TYPES, "mags", "viruses", "eukaryotes", "n_studies", "top_study", "country", "first_year"],
        "totals": {"samples": total["samples"], "sites": total["sites"], "studies": total["studies"], "mags": total["mags"],
                   "viruses": total["viruses"], "eukaryotes": total["eukaryotes"]},
        "sites": rows,
    }
    (ROOT / "assets" / "data").mkdir(parents=True, exist_ok=True)
    (ROOT / "assets" / "data" / "atlas.json").write_text(json.dumps(out, separators=(",", ":"), ensure_ascii=False))
    (ROOT / "_includes" / "world-land.svg").write_text(
        f'<svg class="land" viewBox="0 0 {W} {H}" aria-hidden="true"><path d="{land_path()}"/></svg>\n')
    (ROOT / "_data" / "atlas.json").write_text(json.dumps({"as_of": out["as_of"], **{k: f"{v:,}" for k, v in out["totals"].items()}}, indent=2) + "\n")
    print(f"{total['samples']} samples at {total['sites']} sites")


if __name__ == "__main__":
    main()
