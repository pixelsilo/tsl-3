"""Spike importer: read a published 3DVista tour and rebuild what the native street view needs.

  python -I import_tour.py <tour base url> <out dir> <start panorama label> [--depth 1]

Writes street.json (panoramas, links between them, plot hotspots, start directions) and copies the
cube tiles as flat JPG files (st_<pano>_<face>_<level>_<row>_<col>.jpg) so a plain static server can
serve them from the same origin as the site.
"""
import json, re, sys, os, io, urllib.request, concurrent.futures as cf
from PIL import Image

base, out, start_label = sys.argv[1].rstrip("/") + "/", sys.argv[2], sys.argv[3]
import_all = "--all" in sys.argv
depth = int(sys.argv[sys.argv.index("--depth") + 1]) if "--depth" in sys.argv else 1
os.makedirs(out, exist_ok=True)

def get(url, tries=6):
    import time
    for n in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "tsl3-import"}), timeout=60) as r:
                return r.read()
        except Exception:
            if n == tries - 1: raise
            time.sleep(1.5 * (n + 1))   # the host drops connections under load: back off and retry

src = get(base + "script_general.js").decode("utf-8")
i = src.index('"definitions": ') + len('"definitions": ')
body = re.sub(r"trans\('([^']*)'(?:,[^)]*)?\)", lambda m: json.dumps("T:" + m.group(1)), src[i:])
defs, _ = json.JSONDecoder().raw_decode(body)
by = {d["id"]: d for d in defs if "id" in d}
ref = lambda s: by.get(str(s).replace("this.", ""))
panos = {d["id"]: d for d in defs if d["class"] == "Panorama"}
by_label = {p["data"]["label"]: p for p in panos.values()}

# start: the given label, or "first" for the tour's own first viewpoint
if start_label == "first":
    first = next(d for d in defs if d.get("id") == "mainPlayList")["items"][0]
    first = ref(first) if isinstance(first, str) else first
    start = panos[first["media"].replace("this.", "")]
else:
    start = by_label[start_label]
# walk out from the start panorama through its links
keep, frontier = {start["id"]}, [start["id"]]
for _ in range(depth):
    nxt = []
    for pid in frontier:
        for a in panos[pid].get("adjacentPanoramas", []):
            t = a["panorama"].replace("this.", "")
            if t in panos and t not in keep:
                keep.add(t); nxt.append(t)
    frontier = nxt
if import_all: keep = set(panos)

# stable short ids from 3D Vista's own ids, so a re-import always lines up with earlier files
short = {pid: pid.split("_")[1].lower() for pid in keep}
assert len(set(short.values())) == len(short), "short ids collide"
result, jobs = [], []
for pid in keep:
    p = panos[pid]
    levels = p["frames"][0]["cube"]["levels"]                    # largest first
    lv = [{"size": l["height"], "tile": l["height"] // l["rowCount"], "z": z, "url": l["url"]} for z, l in enumerate(levels)]
    cam = by.get(pid + "_camera", {}).get("initialPosition", {})
    links, plots = [], []
    for a in p.get("adjacentPanoramas", []):
        t = a["panorama"].replace("this.", "")
        if t not in keep: continue
        ov = by.get(a.get("data", {}).get("overlayID", ""), {})
        it = ov.get("items", [{}])[0]
        links.append({"to": short[t], "yaw": a["yaw"], "pitch": it.get("pitch", -10) if isinstance(it, dict) else -10})
    for o in p.get("overlays", []):
        ov = ref(o)
        if not ov: continue
        for ar in ov.get("areas", []):
            area = ref(ar) or {}
            m = re.search(r"/plot/(\d+)", area.get("click", ""))
            it = ov.get("items", [None])[0]
            if m and isinstance(it, dict):
                plots.append({"no": int(m.group(1)), "yaw": it["yaw"], "pitch": it["pitch"]})
    result.append({"id": short[pid], "label": p["data"]["label"], "yaw": cam.get("yaw", 0), "pitch": cam.get("pitch", 0),
                   "levels": [{"size": l["size"], "tile": l["tile"]} for l in lv], "links": links, "plots": plots})
    for l in lv:
        n = l["size"] // l["tile"]
        for face in "fblrud":
            for r in range(n):
                for c in range(n):
                    # 3DVista stores each level as a strip of six faces: {face}/{z}/{row}_{column}
                    jobs.append((base + l["url"].replace("{face}", face).replace("{row}", str(r)).replace("{column}", str(c)),
                                 os.path.join(out, f"st_{short[pid]}_{face}_{l['z']}_{r}_{c}.jpg")))

def fetch(job):
    url, dest = job
    if os.path.exists(dest): return 0
    Image.open(io.BytesIO(get(url))).convert("RGB").save(dest, "JPEG", quality=86, optimize=True)
    return 1

with cf.ThreadPoolExecutor(6) as ex:
    done = sum(ex.map(fetch, jobs))
json.dump({"start": short[start["id"]], "panos": sorted(result, key=lambda x: x["id"])}, open(os.path.join(out, "street.json"), "w"), indent=1)
print(f"{len(result)} panoramas, {len(jobs)} tiles ({done} downloaded)")
for r in sorted(result, key=lambda x: x["id"]):
    print(r["id"], r["label"], "links", [l["to"] for l in r["links"]], "plots", [x["no"] for x in r["plots"]])
