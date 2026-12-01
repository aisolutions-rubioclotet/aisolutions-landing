#!/usr/bin/env python3
"""Copia partials/footer.html en todas las páginas index.html del sitio.

Cada página debe tener los marcadores:
    <!-- SITE-FOOTER:START -->
    <!-- SITE-FOOTER:END -->
Uso: python3 scripts/sync-footer.py
"""
import pathlib, re, sys

root = pathlib.Path(__file__).resolve().parent.parent
partial = (root / "partials" / "footer.html").read_text()
pattern = re.compile(r"<!-- SITE-FOOTER:START -->.*?<!-- SITE-FOOTER:END -->", re.S)
missing = []
for page in sorted(root.rglob("index.html")):
    if "partials" in page.parts:
        continue
    html = page.read_text()
    if not pattern.search(html):
        missing.append(str(page.relative_to(root)))
        continue
    new = pattern.sub(lambda m: "<!-- SITE-FOOTER:START -->\n" + partial + "<!-- SITE-FOOTER:END -->", html)
    if new != html:
        page.write_text(new)
        print("actualizado:", page.relative_to(root))
if missing:
    print("SIN MARCADORES (no actualizado):", ", ".join(missing))
    sys.exit(1)
