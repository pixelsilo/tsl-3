"""Build the site demo: data + logo (+ imported street panoramas) into the template, written to the preview folder."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
# the brainstorm preview server serves this folder (gitignored; the imported street tiles live here too)
OUT = os.path.join(HERE, "..", ".superpowers", "brainstorm", "758-1796318894", "content") + os.sep
version = sys.argv[1]
d = json.load(open(os.path.join(HERE, "oaks.json"), encoding="utf-8"))
d["blocks"] = [{"name":"Block 171-179","x":41.63,"y":51.77},{"name":"Block 15-23","x":70.46,"y":73.55}]
sj = os.path.join(OUT, "street.json")
if os.path.exists(sj):
    d["street"] = json.load(open(sj, encoding="utf-8"))
t = open(os.path.join(HERE, "site.template.html"), encoding="utf-8").read()
s = t.replace("__DATA__", json.dumps(d, separators=(",", ":"))).replace("__LOGO__", open(os.path.join(HERE, "logo.svg"), encoding="utf-8").read())
store = open(os.path.join(HERE, "store.js"), encoding="utf-8").read()
s = s.replace("__STORE__", store)
for n in [f"oaks-demo-v{version}.html", "site.html"]:
    open(OUT + n, "w", encoding="utf-8").write(s)
# admin: plots only, same shared store
a = open(os.path.join(HERE, "admin.template.html"), encoding="utf-8").read()
a = a.replace("__DATA__", json.dumps({"plots": d["plots"]}, separators=(",", ":"))).replace("__STORE__", store)
for n in [f"oaks-admin-v{version}.html", "admin.html"]:
    open(OUT + n, "w", encoding="utf-8").write(a)
print("built v" + version, "with street" if "street" in d else "")
