#!/usr/bin/env python3
"""Build-time import of product mass tables from official Intralox Belt Finder.

Never infer a weight from a sibling style. A failed or ambiguous product remains
manual-entry only. Source URL remains in the selectable belt index.
"""
from concurrent.futures import ThreadPoolExecutor, as_completed
from html.parser import HTMLParser
from urllib.request import Request, urlopen
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
APP = (ROOT / "src/App.tsx").read_text(encoding="utf-8")
OUT = ROOT / "src/catalog/intraloxMassAuto.json"
BELTS = re.findall(r"\{id:'([^']+)',name:'[^']+',pitch:[^,}]+,url:catalogUrl\((\d+),'([^']+)'\)\}", APP)

class TableParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.tables, self.current, self.row, self.cell = [], None, None, None

    def handle_starttag(self, tag, attrs):
        if tag == "table":
            self.current = []
        elif self.current is not None and tag == "tr":
            self.row = []
        elif self.row is not None and tag in ("td", "th"):
            self.cell = []
        elif self.cell is not None and tag in ("br",):
            self.cell.append(" ")

    def handle_data(self, data):
        if self.cell is not None:
            self.cell.append(data)

    def handle_endtag(self, tag):
        if tag in ("td", "th") and self.cell is not None:
            self.row.append(" ".join("".join(self.cell).split()))
            self.cell = None
        elif tag == "tr" and self.current is not None and self.row is not None:
            self.current.append(self.row)
            self.row = None
        elif tag == "table" and self.current is not None:
            self.tables.append(self.current)
            self.current = None

def number(value):
    value = re.sub(r"\[[^]]*\]|[†*¹²³⁴]", "", value).strip().replace(",", "")
    return float(value) if re.fullmatch(r"\d+(?:\.\d+)?", value) else None

def parse_weight_table(html):
    p = TableParser()
    p.feed(html)
    found = []
    for table in p.tables:
        joined = " ".join(" ".join(row) for row in table[:10]).lower()
        if "belt mass" not in joined and "masa de la banda" not in joined:
            continue
        units_linear = "kg/m" in joined and "kg/m²" not in joined and "kg/m2" not in joined
        for row in table:
            if len(row) < 5 or row[0].strip().lower() in ("belt material", "base belt material", "material de la banda"):
                continue
            temp_indices = [i for i, c in enumerate(row) if re.search(r"(-?\d+)\s+(to|a|–)\s+(-?\d+)", c, re.I)]
            if len(temp_indices) < 2:
                continue
            nums = []
            for i in range(temp_indices[-1] + 1, len(row)):
                value = number(row[i])
                if value is not None:
                    nums.append(value)
                elif nums:
                    break
            if len(nums) < 2:
                continue
            mass = nums[1]
            if not 0 < mass < 200:
                continue
            molded = len(row)>3 and number(row[0]) is not None and number(row[1]) is not None
            if molded:
                width = number(row[1])
                if width is None or width <= 0 or not units_linear:
                    continue
                material, rod = row[2], row[3]
                label = material + " " + str(round(width)) + " mm"
                value = mass / (width / 1000)
                entry = {"name":label+" — varilla "+rod, "mass":round(value,6), "widthM":round(width/1000,6)}
            else:
                material = row[0]
                # Friction Top tables have an additional base/surface color column.
                friction = "friction top" in joined or "base/friction top" in joined
                if friction and len(row) > 3:
                    label = material + " — cubierta " + row[1]
                    rod = row[2]
                else:
                    label, rod = material, row[1]
                entry = {"name":label+" — varilla "+rod, "mass":mass}
            if len(entry["name"]) > 110 or any(k in entry["name"].lower() for k in ("belt material", "default rod")):
                continue
            if entry not in found:
                found.append(entry)
    return found

def fetch_one(item):
    key, series, slug = item
    url = "https://www.intralox.com/belt-finder/modular-plastic-belting/series-"+series+"/"+slug
    try:
        req = Request(url, headers={"User-Agent":"Mozilla/5.0 (compatible; ConveyorDriveCatalog/1.0; engineering-reference)"})
        with urlopen(req, timeout=5) as response:
            html = response.read().decode("utf-8", errors="replace")
        found = parse_weight_table(html)
        if found:
            return key, found, ""
        return key, [], "no mass data parsed"
    except Exception as exc:
        return key, [], str(exc)[:100]

def main():
    if not BELTS:
        raise SystemExit("No belts found in App.tsx")
    available, missing = {}, []
    with ThreadPoolExecutor(max_workers=12) as pool:
        futures = [pool.submit(fetch_one, item) for item in BELTS]
        for future in as_completed(futures):
            key, found, err = future.result()
            if found: available[key] = found
            else: missing.append((key,err))
    # Keep a last successfully generated JSON if source website unavailable.
    previous = {}
    if OUT.exists():
        try: previous = json.loads(OUT.read_text(encoding="utf-8"))
        except (ValueError, OSError): pass
    for key, data in previous.items():
        if key not in available and isinstance(data,list):
            available[key] = data
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(dict(sorted(available.items())),ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print("Intralox pages:",len(BELTS),"product styles with mass:",len(available),
          "material/rod/width choices:",sum(len(x) for x in available.values()),
          "pages without new data:",len(missing))
    for key,err in sorted(missing)[:25]:
        print("MISSING",key,err)
    if not available:
        print("WARNING: No official entries retrieved; built-in verified data remains available.")

if __name__ == "__main__":
    main()
