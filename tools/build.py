#!/usr/bin/env python3
"""Assemble le contenu du site dans data/bundle.js.

Sans dépendance externe. À lancer depuis la racine du dépôt :
    python3 tools/build.py

Entrées (dossier content/) :
  plan.json                 programme des 13 semaines
  fiches/<cle>.md           fiches façon Wikipedia (en-tête + Markdown simplifié)
  quiz/<cle>.json           questions corrigées de chaque fiche
  days/<AAAA-MM-JJ>.json    séances quotidiennes
  glossary.json             glossaire
  rates.json, markets.json  taux et repères de marché (avec source et date)

Le script vérifie les liens internes [[...]] et la forme des quiz, et s'arrête
avec un message clair si quelque chose cloche.
"""
import html
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
C = os.path.join(ROOT, "content")
errors = []


def load(path):
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def slug(s):
    s = s.lower()
    for a, b in (("àâä", "a"), ("éèêë", "e"), ("îï", "i"), ("ôö", "o"), ("ùûü", "u"), ("ç", "c")):
        for ch in a:
            s = s.replace(ch, b)
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")


# ---------- Markdown simplifié ----------
def inline(text, ctx):
    out = html.escape(text, quote=False)

    def wiki(m):
        target, label = m.group(1), m.group(2) or None
        ctx["links"].append(target)
        return '<a class="wl" data-wl="%s" href="#/w/%s">%s</a>' % (target, target, label or target)

    out = re.sub(r"\[\[([a-z0-9-]+)(?:\|([^\]]+))?\]\]", wiki, out)
    out = re.sub(r"\[([^\]]+)\]\((https://[^)\s]+)\)", r'<a href="\2" target="_blank" rel="noopener noreferrer">\1</a>', out)
    out = re.sub(r"\[([^\]]+)\]\((#/[^)\s]*)\)", r'<a href="\2">\1</a>', out)
    out = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", out)
    out = re.sub(r"(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])", r"<em>\1</em>", out)
    out = re.sub(r"`([^`]+)`", r"<code>\1</code>", out)
    return out


def markdown(src, ctx):
    lines = src.split("\n")
    out, i, toc = [], 0, []
    para = []

    def flush():
        if para:
            out.append("<p>%s</p>" % inline(" ".join(para), ctx))
            para.clear()

    while i < len(lines):
        ln = lines[i].rstrip()
        if not ln.strip():
            flush(); i += 1; continue
        m = re.match(r"^(#{2,3}) (.+)$", ln)
        if m:
            flush()
            lvl, title = len(m.group(1)), m.group(2)
            hid = slug(title)
            if lvl == 2:
                toc.append({"id": hid, "t": title})
            out.append('<h%d id="%s">%s</h%d>' % (lvl, hid, inline(title, ctx), lvl))
            i += 1; continue
        m = re.match(r"^:::(exemple|piege|retenir|calcul)\s*(.*)$", ln)
        if m:
            flush()
            kind, title = m.group(1), m.group(2).strip()
            body = []
            i += 1
            while i < len(lines) and lines[i].strip() != ":::":
                body.append(lines[i]); i += 1
            i += 1
            default = {"exemple": "Exemple chiffré", "piege": "Piège", "retenir": "À retenir", "calcul": "Calcul"}[kind]
            inner = markdown("\n".join(body), ctx)[0]
            out.append('<div class="box %s"><p class="boxt">%s</p>%s</div>' % (kind, html.escape(title or default), inner))
            continue
        if ln.startswith("|"):
            flush()
            rows = []
            while i < len(lines) and lines[i].startswith("|"):
                cells = [c.strip() for c in lines[i].strip().strip("|").split("|")]
                if not all(re.match(r"^:?-+:?$", c) for c in cells):
                    rows.append(cells)
                i += 1
            t = ['<div class="tw"><table>']
            for k, r in enumerate(rows):
                tag = "th" if k == 0 else "td"
                t.append("<tr>" + "".join("<%s>%s</%s>" % (tag, inline(c, ctx), tag) for c in r) + "</tr>")
            t.append("</table></div>")
            out.append("".join(t))
            continue
        m = re.match(r"^(\s*)([-*]|\d+\.) (.+)$", ln)
        if m:
            flush()
            ordered = m.group(2)[0].isdigit()
            items = []
            while i < len(lines):
                mm = re.match(r"^\s*([-*]|\d+\.) (.+)$", lines[i])
                if not mm:
                    if lines[i].startswith("  ") and lines[i].strip() and items:
                        items[-1] += " " + lines[i].strip(); i += 1; continue
                    break
                items.append(mm.group(2)); i += 1
            tag = "ol" if ordered else "ul"
            out.append("<%s>%s</%s>" % (tag, "".join("<li>%s</li>" % inline(x, ctx) for x in items), tag))
            continue
        if ln.startswith("> "):
            flush()
            q = []
            while i < len(lines) and lines[i].startswith("> "):
                q.append(lines[i][2:]); i += 1
            out.append("<blockquote>%s</blockquote>" % inline(" ".join(q), ctx))
            continue
        para.append(ln.strip()); i += 1
    flush()
    return "\n".join(out), toc


def text_of(h):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", h))).strip()


def parse_fiche(path):
    raw = open(path, encoding="utf-8").read()
    if not raw.startswith("---\n"):
        errors.append("%s : en-tête --- manquant" % path); return None
    head, body = raw[4:].split("\n---\n", 1)
    meta = {"sources": [], "related": []}
    for ln in head.split("\n"):
        if not ln.strip():
            continue
        if ln.startswith("- "):
            t, _, u = ln[2:].partition("|")
            meta["sources"].append({"title": t.strip(), "url": u.strip()})
            continue
        k, _, v = ln.partition(":")
        k, v = k.strip(), v.strip()
        if k == "related":
            meta["related"] = [x.strip() for x in v.split(",") if x.strip()]
        elif k == "n":
            meta["n"] = int(v)
        elif k != "sources":
            meta[k] = v
    ctx = {"links": []}
    meta["html"], meta["toc"] = markdown(body, ctx)
    meta["text"] = text_of(meta["html"])
    meta["links"] = ctx["links"]
    return meta


def check_quiz(qs, where):
    for k, q in enumerate(qs):
        ok = isinstance(q.get("q"), str) and isinstance(q.get("options"), list) and len(q["options"]) >= 2 \
            and isinstance(q.get("answer"), int) and 0 <= q["answer"] < len(q["options"]) and q.get("explain")
        if not ok:
            errors.append("%s : question %d mal formée" % (where, k + 1))


def main():
    plan = load(os.path.join(C, "plan.json"))
    glossary = load(os.path.join(C, "glossary.json"))
    for g in glossary:
        g.setdefault("id", slug(g["term"]))
    gids = {g["id"] for g in glossary}

    fiches = []
    fdir = os.path.join(C, "fiches")
    for name in sorted(os.listdir(fdir)):
        if name.endswith(".md"):
            f = parse_fiche(os.path.join(fdir, name))
            if f:
                f.setdefault("key", name[:-3])
                qpath = os.path.join(C, "quiz", f["key"] + ".json")
                f["quiz"] = load(qpath) if os.path.exists(qpath) else []
                check_quiz(f["quiz"], qpath)
                fiches.append(f)
    fiches.sort(key=lambda f: f.get("n", 99))
    fids = {f["key"] for f in fiches}
    for f in fiches:
        for t in f["links"] + f["related"]:
            if t not in fids and t not in gids:
                errors.append("fiche %s : lien [[%s]] vers une page inexistante" % (f["key"], t))
        del f["links"]

    days = []
    ddir = os.path.join(C, "days")
    for name in sorted(os.listdir(ddir)):
        if name.endswith(".json"):
            d = load(os.path.join(ddir, name))
            d["date"] = d.get("date") or name[:-5]
            check_quiz(d.get("quiz") or [], "days/" + name)
            days.append(d)

    rates = sorted(load(os.path.join(C, "rates.json")), key=lambda r: r.get("order", 0))
    markets = sorted(load(os.path.join(C, "markets.json")), key=lambda r: r.get("order", 0))

    if errors:
        print("Erreurs :\n  " + "\n  ".join(errors))
        sys.exit(1)

    bundle = {"plan": plan, "fiches": fiches, "glossary": glossary, "days": days, "rates": rates, "markets": markets}
    js = "window.DESK=" + json.dumps(bundle, ensure_ascii=False, separators=(",", ":")) + ";\n"
    with open(os.path.join(ROOT, "data", "bundle.js"), "w", encoding="utf-8") as f:
        f.write(js)
    nq = sum(len(f["quiz"]) for f in fiches) + sum(len(d.get("quiz") or []) for d in days)
    print("OK : %d fiches, %d séances, %d termes, %d questions, %d taux, %d repères" % (
        len(fiches), len(days), len(glossary), nq, len(rates), len(markets)))


if __name__ == "__main__":
    main()
