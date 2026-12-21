/* Desk du matin : site statique, sans serveur et sans IA.
   Le contenu vient de data/bundle.js (window.DESK), généré par tools/build.py.
   La progression est gardée dans le navigateur (localStorage) et n'est envoyée nulle part. */
"use strict";
(function () {
  const D = window.DESK || { plan: {}, fiches: [], glossary: [], days: [], rates: [], markets: [] };
  const $ = (id) => document.getElementById(id);
  const KEY = "desk-du-matin-v1";

  /* ---------- utilitaires ---------- */
  function el(tag, props, ...kids) {
    const n = document.createElement(tag);
    if (props) for (const k in props) {
      const v = props[k];
      if (v == null || v === false) continue;
      if (k === "class") n.className = v;
      else if (k === "text") n.textContent = v;
      else if (k === "html") n.innerHTML = v; /* uniquement pour le HTML produit par tools/build.py */
      else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
      else if (k === "style") n.style.cssText = v;
      else n.setAttribute(k, v === true ? "" : v);
    }
    for (const c of kids.flat(9)) { if (c == null || c === false) continue; n.append(c.nodeType ? c : document.createTextNode(String(c))); }
    return n;
  }
  function svg(tag, attrs) { const n = document.createElementNS("http://www.w3.org/2000/svg", tag); for (const k in attrs || {}) n.setAttribute(k, attrs[k]); return n; }
  const str = (v) => (v == null ? "" : String(v));
  const arr = (v) => (Array.isArray(v) ? v : []);
  const pad = (n) => String(n).padStart(2, "0");
  const iso = (d) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const parse = (s) => { const [y, m, d] = String(s).split("-").map(Number); return new Date(y, (m || 1) - 1, d || 1); };
  const TODAY = iso(new Date());
  function frDate(s, opt) { try { return parse(s).toLocaleDateString("fr-FR", opt || { weekday: "long", day: "numeric", month: "long", year: "numeric" }); } catch (e) { return str(s); } }
  const cap = (s) => s.replace(/^./, (c) => c.toUpperCase());
  const shortDate = (s) => frDate(s, { day: "2-digit", month: "2-digit" });
  function fmt(v, unit) { if (typeof v !== "number" || !isFinite(v)) return "–"; return unit === "pb" ? v.toLocaleString("fr-FR", { maximumFractionDigits: 1 }) : v.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 3 }); }
  function link(url, text, cls) { return typeof url === "string" && url.startsWith("https://") ? el("a", { href: url, target: "_blank", rel: "noopener noreferrer", class: cls, text }) : el("span", { class: cls, text }); }
  const norm = (s) => str(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  /* ---------- index ---------- */
  const FICHE = {}; D.fiches.forEach((f) => (FICHE[f.key] = f));
  const GLOSS = {}; D.glossary.forEach((g) => (GLOSS[g.id] = g));
  const DAY = {}; D.days.forEach((d) => (DAY[d.date] = d));
  const DAYS = D.days.map((d) => d.date).sort();
  const WEEKS = arr(D.plan.weeks);
  const themeTitle = (k) => { const w = WEEKS.find((x) => x.key === k); return w ? w.title : FICHE[k] ? FICHE[k].title : k || "Autre"; };

  /* toutes les questions, avec un identifiant stable */
  const QUESTIONS = [];
  D.fiches.forEach((f) => arr(f.quiz).forEach((q, i) => QUESTIONS.push({ id: "f:" + f.key + ":" + i, q, theme: q.theme || f.key, from: "Fiche : " + f.title, href: "#/fiche/" + f.key })));
  D.days.forEach((d) => arr(d.quiz).forEach((q, i) => QUESTIONS.push({ id: "d:" + d.date + ":" + i, q, theme: q.theme || (d.theme && d.theme.key) || "autre", from: "Séance du " + frDate(d.date, { day: "numeric", month: "long" }), href: "#/seance/" + d.date })));
  const QBYID = {}; QUESTIONS.forEach((x) => (QBYID[x.id] = x));

  /* ---------- progression locale ---------- */
  let P;
  function blank() { return { v: 1, days: {}, fiches: {}, answers: {}, review: {}, created: new Date().toISOString() }; }
  function loadP() { try { const x = JSON.parse(localStorage.getItem(KEY)); P = x && x.v === 1 ? Object.assign(blank(), x) : blank(); } catch (e) { P = blank(); } }
  let saveFail = false;
  function saveP() { try { localStorage.setItem(KEY, JSON.stringify(P)); saveFail = false; } catch (e) { saveFail = true; } }
  loadP();
  addEventListener("storage", (e) => { if (e.key === KEY) { loadP(); render(); } });

  function dayP(date) { return Object.assign({ steps: {}, newsRead: [], notes: "", exAnswer: "", exSelf: "", caseAnswers: {}, pitchNotes: "" }, P.days[date] || {}); }
  function setDay(date, mut) { const c = dayP(date); mut(c); c.updatedAt = new Date().toISOString(); P.days[date] = c; const d = DAY[date]; if (d && complete(d, c) && !c.completedAt) c.completedAt = c.updatedAt; saveP(); render(true); }

  /* réponses aux quiz : la première réponse compte pour le score, les erreurs alimentent la révision */
  function answer(id, k) {
    const x = QBYID[id]; if (!x || P.answers[id] != null) return;
    P.answers[id] = k; recordReview(id, k === x.q.answer); saveP(); render(true);
  }
  function recordReview(id, ok) {
    const r = P.review[id] || { wrong: 0, streak: 0 };
    if (ok) { if (r.wrong) r.streak = (r.streak || 0) + 1; }
    else { r.wrong++; r.streak = 0; r.last = TODAY; }
    if (r.wrong) P.review[id] = r;
  }
  const openErrors = () => Object.keys(P.review).filter((id) => QBYID[id] && P.review[id].wrong && (P.review[id].streak || 0) < 2);

  const STEPS = [["rates", "Taux", 3], ["news", "Actu", 8], ["reading", "Lecture", 10], ["concept", "Concept", 5], ["quiz", "Quiz", 4]];
  function dayQuizIds(d) { return arr(d.quiz).map((_, i) => "d:" + d.date + ":" + i); }
  function stepDone(d, p, key) {
    if (key === "news") { const n = arr(d.news).length; return n ? arr(p.newsRead).length >= n : !!p.steps.news; }
    if (key === "quiz") { const ids = dayQuizIds(d); return ids.length ? ids.every((id) => P.answers[id] != null) : !!p.steps.quiz; }
    return !!p.steps[key];
  }
  const complete = (d, p) => STEPS.every((s) => stepDone(d, p, s[0]));
  const scoreOf = (ids) => ids.filter((id) => P.answers[id] != null && P.answers[id] === QBYID[id].q.answer).length;
  function points() {
    let x = 0;
    for (const date in P.days) { const d = DAY[date]; if (!d) continue; const p = dayP(date); STEPS.forEach((s) => { if (stepDone(d, p, s[0])) x += 10; }); if (complete(d, p)) x += 20; if (p.steps.case) x += 15; if (p.steps.pitch) x += 15; }
    for (const id in P.answers) if (QBYID[id] && P.answers[id] === QBYID[id].q.answer) x += 5;
    for (const k in P.fiches) if (P.fiches[k].read) x += 15;
    return x;
  }
  function streak() { let n = 0; for (const d of DAYS.slice().reverse()) { if (d > TODAY) continue; if (complete(DAY[d], dayP(d))) n++; else if (d === TODAY) continue; else break; } return n; }
  const doneCount = () => DAYS.filter((d) => complete(DAY[d], dayP(d))).length;

  /* ---------- briques communes ---------- */
  function pageHead(kick, title, lead) { return el("div", { class: "pagehead" }, kick ? el("p", { class: "kicker", text: kick }) : null, el("h1", { text: title }), lead ? el("p", { class: "lead", text: lead }) : null); }
  function quizBlock(ids, opts) {
    opts = opts || {};
    const box = el("div");
    ids.forEach((id, n) => {
      const x = QBYID[id]; if (!x) return; const q = x.q; const mine = opts.local ? opts.local[id] : P.answers[id]; const done = mine != null;
      const o = el("div", { class: "opts" });
      arr(q.options).forEach((txt, k) => {
        let cls = "opt"; if (done && k === q.answer) cls += " good"; else if (done && k === mine) cls += " bad";
        o.append(el("button", { class: cls, disabled: done, onclick: () => (opts.onAnswer ? opts.onAnswer(id, k) : answer(id, k)) }, el("span", { class: "k", text: "ABCDEF"[k] }), el("span", { text: str(txt) })));
      });
      box.append(el("div", { class: "q" },
        opts.showSource ? el("a", { class: "src", href: x.href, text: x.from + " · " + themeTitle(x.theme) }) : null,
        el("h3", { text: (n + 1) + ". " + str(q.q) }), o,
        done ? el("p", { class: "expl" }, el("b", { class: mine === q.answer ? "g" : "b", text: mine === q.answer ? "Exact. " : "Pas tout à fait. " }), str(q.explain), mine !== q.answer && !opts.local ? el("span", { class: "small", style: "display:block;margin-top:6px", text: "Notée dans « Révision » : vous la retrouverez jusqu'à deux bonnes réponses de suite." }) : null) : null));
    });
    return box;
  }
  function scoreLine(ids, local) {
    const ans = ids.filter((id) => (local ? local[id] : P.answers[id]) != null);
    if (!ans.length) return null;
    const ok = ans.filter((id) => (local ? local[id] : P.answers[id]) === QBYID[id].q.answer).length;
    return el("p", { class: "scorebar" }, ok + " bonne" + (ok > 1 ? "s" : "") + " réponse" + (ok > 1 ? "s" : "") + " sur " + ans.length + (ans.length < ids.length ? " (" + (ids.length - ans.length) + " restantes)" : ""));
  }
  function wikify(root) {
    root.querySelectorAll("a.wl").forEach((a) => {
      const id = a.dataset.wl;
      if (FICHE[id]) { a.href = "#/fiche/" + id; a.title = FICHE[id].title; }
      else if (GLOSS[id]) { a.href = "#/glossaire/" + id; a.title = str(GLOSS[id].definition).slice(0, 180); }
      else a.classList.add("missing");
    });
    return root;
  }
  function series(r) { const p = r && r.points && typeof r.points === "object" ? r.points : {}; return Object.keys(p).filter((d) => typeof p[d] === "number").sort().map((d) => ({ d, v: p[d] })); }
  function pbChip(r, a, b, label) {
    if (!a || !b) return null; const d = r.unit === "pb" ? a.v - b.v : (a.v - b.v) * 100; const x = Math.round(d * 10) / 10 || 0;
    return el("span", { class: "d " + (x > 0 ? "up" : x < 0 ? "down" : "") }, (x > 0 ? "▲ +" : x < 0 ? "▼ " : "= ") + x.toLocaleString("fr-FR") + " pb" + (label ? " " + label : ""));
  }
  function spark(s) {
    const w = 260, h = 60; const g = svg("svg", { viewBox: `0 0 ${w} ${h}`, preserveAspectRatio: "none", "aria-hidden": "true" });
    if (s.length < 2) return g; const vs = s.map((p) => p.v), mn = Math.min(...vs), mx = Math.max(...vs), sp = mx - mn || 1;
    const X = (i) => 2 + (i * (w - 4)) / (s.length - 1), Y = (v) => h - 4 - ((v - mn) / sp) * (h - 8);
    const pts = s.map((p, i) => X(i).toFixed(1) + "," + Y(p.v).toFixed(1)).join(" ");
    g.append(svg("polyline", { points: pts, fill: "none", stroke: "currentColor", "stroke-width": "2", "vector-effect": "non-scaling-stroke", "stroke-linejoin": "round" }));
    g.style.color = "var(--teal)"; return g;
  }
  function bdaysSince(d) { let n = 0; const x = parse(d), t = parse(TODAY); x.setDate(x.getDate() + 1); while (x < t) { const w = x.getDay(); if (w && w < 6) n++; x.setDate(x.getDate() + 1); } return n; }

  /* ---------- vues ---------- */
  function latestDay() { const past = DAYS.filter((d) => d <= TODAY); return past.length ? past[past.length - 1] : DAYS[DAYS.length - 1]; }
  function curWeek() { const s = D.plan.start ? parse(D.plan.start) : null; return s ? Math.floor((parse(TODAY) - s) / 6048e5) + 1 : 0; }

  function viewHome() {
    const out = [];
    const ld = latestDay(); const d = ld ? DAY[ld] : null; const cw = curWeek(); const wk = WEEKS.find((w) => w.n === cw);
    const left = el("div", { class: "card teal" },
      el("p", { class: "kicker", style: "color:inherit;opacity:.85", text: d ? (ld === TODAY ? "La séance du jour" : "Dernière séance · " + frDate(ld, { weekday: "long", day: "numeric", month: "long" })) : "Séances" }),
      el("h2", { style: "color:inherit", text: d ? str(d.headline) : "Pas encore de séance" }),
      d && d.brief ? el("p", { text: str(d.brief) }) : null,
      d ? el("div", { class: "row" }, el("a", { class: "btn", href: "#/seance/" + ld, text: complete(d, dayP(ld)) ? "Revoir la séance" : "Commencer (30 min)" }), el("a", { class: "btn", href: "#/seances", text: "Toutes les séances" })) : null);
    const right = el("div", { class: "card" },
      el("p", { class: "kicker", text: wk ? "Semaine " + wk.n + " du programme" : "Le programme" }),
      el("h2", { text: wk ? wk.title : "13 semaines, un thème par semaine" }),
      wk ? el("p", { text: wk.goal }) : el("p", { text: str(D.plan.intro) }),
      el("div", { class: "row" }, wk && FICHE[wk.key] ? el("a", { class: "btn pri", href: "#/fiche/" + wk.key, text: "Lire la fiche" }) : null, el("a", { class: "btn", href: "#/revision", text: "Réviser (" + openErrors().length + " erreurs)" })));
    out.push(el("div", { class: "hero" }, left, right));

    if (D.rates.length) {
      const s = el("div", { class: "strip" });
      D.rates.slice(0, 8).forEach((r) => { const se = series(r), last = se[se.length - 1], prev = se[se.length - 2]; s.append(el("div", { class: "c" }, el("span", { class: "l", text: str(r.label) }), el("span", { class: "v" }, last ? fmt(last.v, r.unit) : "–", el("small", { text: r.unit === "pb" ? "pb" : "%" })), pbChip(r, last, prev), el("span", { class: "small", text: last ? shortDate(last.d) : "" }))); });
      out.push(el("section", { class: "sec" }, el("h2", null, "Les taux", el("a", { class: "small", href: "#/taux", text: "Tous les taux, sources et dates" })), el("p", { class: "small", text: "Valeurs figées à la date indiquée, mises à jour quand le site est régénéré. Vérifiez la source avant de citer un chiffre." }), s));
    }
    const g = el("div", { class: "grid" });
    D.fiches.forEach((f) => g.append(el("a", { class: "tile" + (P.fiches[f.key] && P.fiches[f.key].read ? " read" : ""), href: "#/fiche/" + f.key }, el("span", { class: "n", text: f.n || "" }), el("b", { text: f.title }), el("span", { class: "small", text: str(f.summary).slice(0, 140) + (str(f.summary).length > 140 ? "…" : "") }))));
    out.push(el("section", { class: "sec" }, el("h2", null, "L'encyclopédie", el("a", { class: "small", href: "#/fiches", text: D.fiches.length + " fiches" })), g));
    return out;
  }

  function viewSeances() {
    const out = [pageHead("Archives", "Les séances", "Chaque séance dure 30 minutes : taux, actualité, lecture, concept avec exercice, quiz. Les plus récentes en premier.")];
    if (!DAYS.length) { out.push(el("p", { class: "note", text: "Aucune séance pour l'instant." })); return out; }
    const ul = el("ul", { class: "list" });
    DAYS.slice().reverse().forEach((date) => { const d = DAY[date], p = dayP(date); const n = STEPS.filter((s) => stepDone(d, p, s[0])).length;
      ul.append(el("li", null, el("span", { class: "dt", text: frDate(date, { weekday: "short", day: "numeric", month: "short" }) }), el("div", null, el("a", { class: "t", href: "#/seance/" + date, text: str(d.headline) }), d.theme && d.theme.title ? el("p", { class: "small", style: "margin:2px 0 0", text: str(d.theme.title) + (d.concept && d.concept.term ? " · concept : " + d.concept.term : "") }) : null), el("span", { class: complete(d, p) ? "tag" : n ? "tag ghost" : "small", text: complete(d, p) ? "terminée" : n ? n + "/5" : "à faire" }))); });
    out.push(ul); return out;
  }

  /* minuteur de séance */
  const T = { left: 1800, on: false, id: 0 };
  const clockTxt = () => pad(Math.floor(Math.max(0, T.left) / 60)) + ":" + pad(Math.max(0, T.left) % 60);
  function toggleTimer() { T.on = !T.on; clearInterval(T.id); if (T.on) T.id = setInterval(() => { T.left--; const c = $("tclock"); if (c) c.textContent = clockTxt(); if (T.left <= 0) { clearInterval(T.id); T.on = false; render(true); } }, 1000); render(true); }
  const shown = {};
  function doneBtn(date, key, done, label) { return el("div", { class: "row" }, el("button", { class: "btn " + (done ? "ok" : "pri"), onclick: () => setDay(date, (c) => { c.steps = Object.assign({}, c.steps); c.steps[key] = !c.steps[key]; }), text: done ? "✓ " + label : label })); }
  function toggle(k) { shown[k] = !shown[k]; render(true); }
  function textArea(id, value, ph, onchange, onInput) { const t = el("textarea", { id, placeholder: ph }); t.value = str(value); t.addEventListener("change", () => onchange(t.value.slice(0, 4000))); if (onInput) t.addEventListener("input", () => onInput(t.value)); return t; }

  function viewSeance(date) {
    const d = DAY[date]; if (!d) return [pageHead("Séance", "Séance introuvable", null), el("p", null, el("a", { href: "#/seances", text: "Voir toutes les séances" }))];
    const p = dayP(date); const main = el("div");
    const i = DAYS.indexOf(date);
    main.append(el("p", { class: "kicker", text: cap(frDate(date)) + (d.theme && d.theme.title ? " · " + d.theme.title : "") }), el("h1", { text: str(d.headline) }), d.brief ? el("p", { class: "lead", text: str(d.brief) }) : null);
    if (date !== TODAY && date < TODAY) main.append(el("p", { class: "note", text: "Séance du " + frDate(date, { day: "numeric", month: "long" }) + ". Les chiffres de marché sont ceux de ce jour-là." }));
    if (saveFail) main.append(el("p", { class: "note", text: "Le navigateur refuse d'enregistrer la progression (navigation privée ou stockage plein). Le site reste utilisable, mais rien ne sera gardé." }));
    const sec = (id, title, min, done) => el("section", { class: "sec", id: "s-" + id }, el("h2", null, title, done ? el("span", { class: "tag", text: "fait" }) : null, min ? el("span", { class: "small", text: min + " min" }) : null));

    /* 1 taux */
    const s1 = sec("rates", "Les taux du jour", 3, stepDone(d, p, "rates"));
    if (d.ratesComment) s1.append(el("p", { class: "quote" }, el("span", { text: "La lecture du desk" }), str(d.ratesComment)));
    s1.append(el("p", { class: "small", style: "margin-top:12px" }, "Les niveaux et leurs sources : ", el("a", { href: "#/taux", text: "page Taux et repères" }), ". 1 pb (point de base) = 0,01 %."));
    if (arr(d.agenda).length) s1.append(el("h3", { style: "margin-top:20px", text: "L'agenda des banques centrales" }), el("ul", { class: "news" }, arr(d.agenda).map((a) => el("li", null, el("div", { class: "meta" }, a.date ? el("span", { class: "tag", text: frDate(a.date, { weekday: "short", day: "numeric", month: "short" }) }) : null, el("span", { text: str(a.bank) })), el("p", { style: "font-weight:700;margin:4px 0" }, link(a.url, str(a.event))), a.why ? el("p", { class: "why" }, el("b", { text: "À surveiller" }), str(a.why)) : null))));
    s1.append(doneBtn(date, "rates", stepDone(d, p, "rates"), "J'ai lu les taux")); main.append(s1);

    /* 2 actu */
    const s2 = sec("news", "L'actualité qui compte", 8, stepDone(d, p, "news"));
    const ul = el("ul", { class: "news" });
    arr(d.news).forEach((n, k) => { const read = arr(p.newsRead).includes(k);
      ul.append(el("li", null, el("div", { class: "meta" }, n.tag ? el("span", { class: "tag", text: str(n.tag) }) : null, el("span", { text: str(n.source) }), n.published ? el("span", { text: shortDate(n.published) }) : null, el("button", { class: "btn sm" + (read ? " ok" : ""), style: "margin-left:auto", "aria-pressed": read ? "true" : "false", onclick: () => setDay(date, (c) => { const s = new Set(arr(c.newsRead)); s.has(k) ? s.delete(k) : s.add(k); c.newsRead = [...s].sort(); }), text: read ? "✓ Lu" : "Marquer lu" })),
        el("h3", null, link(n.url, str(n.title))), n.summary ? el("p", { text: str(n.summary) }) : null, n.why ? el("p", { class: "why" }, el("b", { text: "Pourquoi ça compte" }), str(n.why)) : null)); });
    s2.append(arr(d.news).length ? ul : doneBtn(date, "news", stepDone(d, p, "news"), "Étape passée")); main.append(s2);

    /* pitch */
    const pt = d.pitch;
    if (pt && pt.deal) { const k = date + "pitch"; const sp = sec("pitch", "Le pitch de 2 minutes", pt.minutes || 5, !!p.steps.pitch);
      const can = str(p.pitchNotes).trim() || shown[k];
      sp.append(el("div", { class: "card" }, el("p", { class: "small", text: str(pt.source) }), el("h3", null, link(pt.url, str(pt.deal))), pt.brief ? el("p", { text: str(pt.brief) }) : null,
        arr(pt.facts).length ? el("div", { class: "vars" }, arr(pt.facts).map((f) => el("span", null, str(f.label), el("b", { text: str(f.value) })))) : null,
        arr(pt.plan).length ? el("ol", null, arr(pt.plan).map((x) => el("li", { text: str(x) }))) : null,
        el("label", { class: "f", for: "pn", text: "Mes notes" }), textArea("pn", p.pitchNotes, "Vos notes ou votre pitch écrit.", (v) => setDay(date, (c) => { c.pitchNotes = v; })),
        el("div", { class: "row" }, el("button", { class: "btn sm", disabled: !can, onclick: () => toggle(k), text: (shown[k] ? "Masquer" : "Voir") + " le pitch du senior" })),
        shown[k] && pt.model ? el("div", { class: "reveal" }, el("b", { text: "Le pitch du senior : " }), str(pt.model)) : null,
        doneBtn(date, "pitch", !!p.steps.pitch, "Pitch fait")));
      main.append(sp); }

    /* 3 lecture */
    const rd = d.reading || {}; const s3 = sec("reading", "La lecture", 10, stepDone(d, p, "reading"));
    s3.append(el("div", { class: "card" }, el("p", { class: "small", text: [rd.source, rd.minutes ? rd.minutes + " min de lecture" : null].filter(Boolean).join(" · ") }), el("h3", null, link(rd.url, str(rd.title || "Lecture du jour"))), rd.section ? el("p", null, el("b", { text: "À lire : " }), str(rd.section)) : null, rd.why ? el("p", { text: str(rd.why) }) : null,
      arr(rd.questions).length ? [el("p", { style: "font-weight:700;margin-bottom:4px", text: "En lisant, cherchez la réponse à :" }), el("ol", null, arr(rd.questions).map((q) => el("li", { text: str(q) })))] : null,
      el("label", { class: "f", for: "notes", text: "Mes notes (gardées dans ce navigateur)" }), textArea("notes", p.notes, "Trois lignes maximum : ce que vous retenez.", (v) => setDay(date, (c) => { c.notes = v; })),
      doneBtn(date, "reading", stepDone(d, p, "reading"), "Lecture faite")));
    main.append(s3);

    /* 4 concept */
    const c = d.concept || {}, ex = d.exercise || {}; const s4 = sec("concept", "Le concept du jour", 5, stepDone(d, p, "concept"));
    s4.append(el("div", { class: "concept" }, el("div", { class: "def" }, el("p", { class: "term", text: str(c.term) }), el("p", { text: str(c.definition) })), el("div", { class: "ex" }, el("dl", { class: "kv" }, c.example ? [el("dt", { text: "Exemple" }), el("dd", { text: str(c.example) })] : null, c.pitfall ? [el("dt", { text: "Piège" }), el("dd", { text: str(c.pitfall) })] : null))));
    if (ex.prompt) { const sk = date + "sol", hk = date + "hint"; const has = str(p.exAnswer).trim().length > 0;
      const solBtn = el("button", { class: "btn sm", disabled: !has && !shown[sk], onclick: () => toggle(sk), text: (shown[sk] ? "Masquer" : "Voir") + " la solution" });
      const box = el("div", { class: "card", style: "margin-top:16px" }, el("p", { class: "kicker", text: "Exercice" }), el("p", { text: str(ex.prompt) }),
        el("label", { class: "f", for: "exa", text: "Ma réponse" }), textArea("exa", p.exAnswer, "Posez le calcul et donnez votre résultat, même approximatif.", (v) => setDay(date, (cu) => { cu.exAnswer = v; }), (v) => { if (!shown[sk]) solBtn.disabled = !v.trim(); }),
        el("div", { class: "row" }, ex.hint ? el("button", { class: "btn sm", onclick: () => toggle(hk), text: (shown[hk] ? "Masquer" : "Voir") + " l'indice" }) : null, solBtn),
        !has && !shown[sk] ? el("p", { class: "small", style: "margin:8px 0 0", text: "Écrivez votre réponse pour débloquer la solution. Se tromper d'abord, c'est ce qui fait retenir." }) : null,
        shown[hk] ? el("div", { class: "reveal" }, el("b", { text: "Indice : " }), str(ex.hint)) : null,
        shown[sk] ? [el("div", { class: "reveal" }, el("b", { text: "Solution : " }), str(ex.solution)), el("div", { class: "row" }, [["ok", "J'avais juste"], ["half", "À moitié"], ["ko", "Raté"]].map(([k, l]) => el("button", { class: "btn sm" + (p.exSelf === k ? " pri" : ""), onclick: () => setDay(date, (cu) => { cu.exSelf = cu.exSelf === k ? "" : k; }), text: l })))] : null);
      s4.append(box); }
    s4.append(doneBtn(date, "concept", stepDone(d, p, "concept"), "C'est compris")); main.append(s4);

    /* cas pratique */
    const cs = d.case;
    if (cs && arr(cs.steps).length) { const sc = sec("case", "Le cas pratique", cs.minutes || 10, !!p.steps.case); const card = el("div", { class: "card" }, el("p", { class: "small", text: str(cs.source) }), el("h3", null, link(cs.url, str(cs.title))), cs.context ? el("p", { text: str(cs.context) }) : null, arr(cs.facts).length ? el("div", { class: "vars" }, arr(cs.facts).map((f) => el("span", null, str(f.label), el("b", { text: str(f.value) })))) : null);
      arr(cs.steps).forEach((st, k) => { const key = date + "case" + k; const has = str((p.caseAnswers || {})[k]).trim(); card.append(el("label", { class: "f", for: "case" + k, text: "Étape " + (k + 1) + ". " + str(st.q) }), textArea("case" + k, (p.caseAnswers || {})[k], "Votre calcul et votre résultat", (v) => setDay(date, (cu) => { cu.caseAnswers = Object.assign({}, cu.caseAnswers, { [k]: v }); })), el("div", { class: "row" }, el("button", { class: "btn sm", disabled: !has && !shown[key], onclick: () => toggle(key), text: (shown[key] ? "Masquer" : "Voir") + " la réponse" })), shown[key] ? el("div", { class: "reveal" }, el("b", { text: "Réponse : " }), str(st.answer)) : null); });
      if (cs.conclusion && arr(cs.steps).every((_, k) => shown[date + "case" + k])) card.append(el("p", { class: "quote" }, el("span", { text: "Ce qu'un senior en conclurait" }), str(cs.conclusion)));
      card.append(doneBtn(date, "case", !!p.steps.case, "Cas terminé")); sc.append(card); main.append(sc); }

    /* 5 quiz */
    const ids = dayQuizIds(d); const s5 = sec("quiz", d.test ? "Le test de positionnement" : "Le quiz", d.test ? d.testMinutes || 12 : 4, stepDone(d, p, "quiz"));
    s5.append(scoreLine(ids) || "", ids.length ? quizBlock(ids) : doneBtn(date, "quiz", stepDone(d, p, "quiz"), "Étape passée")); main.append(s5);

    if (complete(d, p)) main.append(el("div", { class: "finish" }, el("h2", { text: "Séance terminée" }), ids.length ? el("p", { text: "Quiz : " + scoreOf(ids) + " sur " + ids.length + "." }) : null, d.takeaway ? el("p", { class: "quote", style: "font-style:normal" }, el("b", { text: "À retenir. " }), str(d.takeaway)) : null));
    main.append(el("div", { class: "row", style: "margin-top:30px" }, i > 0 ? el("a", { class: "btn", href: "#/seance/" + DAYS[i - 1], text: "← Séance précédente" }) : null, i < DAYS.length - 1 ? el("a", { class: "btn", href: "#/seance/" + DAYS[i + 1], text: "Séance suivante →" }) : null));

    const doneN = STEPS.filter((s) => stepDone(d, p, s[0])).length;
    const rail = el("aside", { class: "rail", "aria-label": "Ma séance" }, el("h3", { text: "Ma séance, " + doneN + " sur 5" }),
      el("ol", { class: "steps" }, STEPS.map((s) => el("li", null, el("a", { href: "#/seance/" + date + "/" + s[0], class: stepDone(d, p, s[0]) ? "done" : "" }, el("span", { class: "dot", text: "✓" }), el("span", { text: s[1] + " · " + s[2] + " min" }))))),
      el("b", { id: "tclock", class: "clock" + (T.on ? " run" : ""), text: clockTxt() }),
      el("div", { class: "row", style: "margin-top:0" }, el("button", { class: "btn sm" + (T.on ? "" : " pri"), onclick: toggleTimer, text: T.on ? "Pause" : T.left < 1800 ? "Reprendre" : "Lancer les 30 min" }), T.left < 1800 ? el("button", { class: "btn sm", onclick: () => { clearInterval(T.id); T.left = 1800; T.on = false; render(true); }, text: "Remettre à 30:00" }) : null));
    return [el("div", { class: "day" }, main, rail)];
  }

  function viewFiches() {
    const out = [pageHead("L'encyclopédie", "Les fiches du programme", str(D.plan.intro))];
    if (arr(D.plan.rhythm).length) out.push(el("div", { class: "vars" }, arr(D.plan.rhythm).map((r) => el("span", null, str(r.day), el("b", { style: "font-size:14px;font-weight:500", text: str(r.focus) })))));
    const cw = curWeek(); const ul = el("ul", { class: "list" });
    WEEKS.forEach((w) => { const f = FICHE[w.key]; const st = P.fiches[w.key] || {}; const qids = f ? arr(f.quiz).map((_, i) => "f:" + f.key + ":" + i) : [];
      ul.append(el("li", null, el("span", { class: "dt", text: "Semaine " + w.n }), el("div", null, f ? el("a", { class: "t", href: "#/fiche/" + w.key, text: w.title }) : el("span", { class: "t", text: w.title }), el("p", { class: "small", style: "margin:2px 0 0", text: w.goal })), el("span", null, w.n === cw ? el("span", { class: "tag cl", text: "en cours" }) : null, " ", st.read ? el("span", { class: "tag", text: "lue" }) : null, qids.length && scoreOf(qids) ? el("span", { class: "small", text: " quiz " + scoreOf(qids) + "/" + qids.length }) : null))); });
    out.push(el("section", { class: "sec" }, el("h2", { text: WEEKS.length + " semaines, un thème par semaine" }), ul));
    return out;
  }

  function viewFiche(key) {
    const f = FICHE[key]; if (!f) return [pageHead("Encyclopédie", "Fiche introuvable", null), el("a", { href: "#/fiches", text: "Toutes les fiches" })];
    const st = P.fiches[key] || {}; const qids = arr(f.quiz).map((_, i) => "f:" + key + ":" + i);
    const toc = el("nav", { class: "toc", "aria-label": "Sommaire" }, el("p", { text: "Sommaire" }), el("ol", null, arr(f.toc).map((t) => el("li", null, el("a", { href: "#/fiche/" + key + "/" + t.id, text: t.t }))), qids.length ? el("li", null, el("a", { href: "#/fiche/" + key + "/quiz", text: "Quiz (" + qids.length + ")" })) : null, el("li", null, el("a", { href: "#/fiche/" + key + "/sources", text: "Sources" }))));
    const body = wikify(el("div", { html: f.html }));
    const idx = D.fiches.indexOf(f);
    const art = el("article", { class: "art" },
      el("p", { class: "kicker", text: (f.n ? "Semaine " + f.n + " · " : "") + "Encyclopédie" }), el("h1", { text: f.title }),
      f.summary ? el("p", { class: "summary", text: f.summary }) : null, body,
      qids.length ? el("section", { id: "quiz" }, el("h2", { text: "Quiz de la fiche" }), el("p", { class: "small", text: "Corrigé immédiatement, sans connexion. La première réponse compte ; les erreurs reviennent dans l'onglet Révision." }), scoreLine(qids) || "", quizBlock(qids), qids.some((id) => P.answers[id] != null) ? el("div", { class: "row" }, el("button", { class: "btn sm", onclick: () => { qids.forEach((id) => delete P.answers[id]); saveP(); render(true); }, text: "Refaire le quiz" })) : null) : null,
      el("section", { id: "sources" }, el("h2", { text: "Sources" }), el("ul", { class: "srcs" }, arr(f.sources).map((s) => el("li", null, link(s.url, s.title)))), f.updated ? el("p", { class: "small", text: "Fiche mise à jour le " + frDate(f.updated, { day: "numeric", month: "long", year: "numeric" }) + "." }) : null),
      el("div", { class: "row" }, el("button", { class: "btn " + (st.read ? "ok" : "pri"), onclick: () => { P.fiches[key] = Object.assign({}, st, { read: !st.read, readAt: new Date().toISOString() }); saveP(); render(true); }, text: st.read ? "✓ Fiche lue" : "J'ai lu la fiche" }),
        idx > 0 ? el("a", { class: "btn", href: "#/fiche/" + D.fiches[idx - 1].key, text: "← " + D.fiches[idx - 1].title }) : null,
        idx < D.fiches.length - 1 ? el("a", { class: "btn", href: "#/fiche/" + D.fiches[idx + 1].key, text: D.fiches[idx + 1].title + " →" }) : null));
    const rel = arr(f.related).map((id) => FICHE[id] ? el("li", null, el("a", { href: "#/fiche/" + id, text: FICHE[id].title })) : GLOSS[id] ? el("li", null, el("a", { href: "#/glossaire/" + id, text: GLOSS[id].term })) : null);
    const terms = D.glossary.filter((g) => g.theme === key);
    const days = DAYS.filter((dd) => DAY[dd].theme && DAY[dd].theme.key === key);
    const info = el("aside", { class: "infobox" }, el("h3", { text: "En bref" }), el("dl", null,
      f.essentiel ? [el("dt", { text: "L'essentiel" }), el("dd", { text: f.essentiel })] : null,
      rel.length ? [el("dt", { text: "Voir aussi" }), el("dd", null, el("ul", null, rel))] : null,
      terms.length ? [el("dt", { text: "Termes du glossaire" }), el("dd", null, el("ul", null, terms.map((g) => el("li", null, el("a", { href: "#/glossaire/" + g.id, text: g.term })))))] : null,
      days.length ? [el("dt", { text: "Séances sur ce thème" }), el("dd", null, el("ul", null, days.map((dd) => el("li", null, el("a", { href: "#/seance/" + dd, text: frDate(dd, { day: "numeric", month: "short" }) + " · " + str(DAY[dd].concept && DAY[dd].concept.term) })))))] : null,
      el("dt", { text: "Ma progression" }), el("dd", { text: (st.read ? "Lue" : "Pas encore lue") + (qids.length ? " · quiz " + scoreOf(qids) + "/" + qids.length : "") })));
    return [el("div", { class: "wiki" }, toc, art, info)];
  }

  function viewGloss(focus) {
    const items = D.glossary.slice().sort((a, b) => str(a.term).localeCompare(str(b.term), "fr"));
    const out = [pageHead(items.length + " termes", "Le glossaire", "Chaque terme est défini avec un exemple. Les liens en pointillés dans les fiches renvoient ici.")];
    const letters = [...new Set(items.map((g) => norm(g.term)[0].toUpperCase()))];
    out.push(el("div", { class: "letters" }, letters.map((l) => el("a", { href: "#/glossaire/@" + l, text: l }))));
    const list = el("div", { class: "glist" }); let cur = "";
    items.forEach((g) => { const L = norm(g.term)[0].toUpperCase(); const first = L !== cur; cur = L;
      list.append(el("div", { class: "g", id: "g-" + g.id, "data-l": first ? L : null }, el("h3", { text: str(g.term) }), el("p", { text: str(g.definition) }), g.example ? el("p", { class: "eg", text: "Exemple : " + str(g.example) }) : null, el("p", { class: "small" }, g.theme && FICHE[g.theme] ? el("a", { href: "#/fiche/" + g.theme, text: "Fiche : " + FICHE[g.theme].title }) : null, g.date && DAY[g.date] ? [g.theme && FICHE[g.theme] ? " · " : "", el("a", { href: "#/seance/" + g.date, text: "vu le " + shortDate(g.date) })] : null))); });
    out.push(list);
    if (focus) setTimeout(() => { const t = focus[0] === "@" ? list.querySelector('[data-l="' + focus.slice(1) + '"]') : $("g-" + focus); if (t) { t.scrollIntoView({ block: "start" }); if (focus[0] !== "@") { t.style.background = "var(--soft)"; } } }, 30);
    return out;
  }

  function viewRates() {
    const out = [pageHead("Les repères à connaître", "Taux et repères de marché", "Chaque valeur porte sa date et sa source. Ce sont des relevés figés au moment de la mise à jour du site : vérifiez la source avant de citer un chiffre en réunion.")];
    const box = el("div", { class: "rates" });
    D.rates.forEach((r) => { const s = series(r), last = s[s.length - 1], prev = s[s.length - 2];
      const old = last && r.freq !== "decision" && (r.freq === "month" ? (parse(TODAY) - parse(last.d)) / 864e5 > 75 : bdaysSince(last.d) >= 3);
      box.append(el("div", { class: "rate" }, el("span", { class: "l", text: str(r.label) }), el("span", { class: "v" }, last ? fmt(last.v, r.unit) : "–", el("small", { text: r.unit === "pb" ? "pb" : "%" })),
        pbChip(r, last, prev, r.freq === "decision" ? "à la dernière décision" : r.freq === "month" ? "sur un mois" : "sur une séance"),
        s.length > 2 ? spark(s.slice(-60)) : null,
        el("p", { class: "small", text: last ? (r.freq === "month" ? "Mois de " + frDate(last.d, { month: "long", year: "numeric" }) : (r.freq === "decision" ? "Décision du " : "Valeur du ") + frDate(last.d, { day: "numeric", month: "long", year: "numeric" })) : "" }),
        old ? el("p", { class: "stale", text: "Relevé ancien : vérifiez la valeur actuelle à la source." }) : null,
        r.what ? el("p", { text: str(r.what) }) : null, el("p", { class: "small" }, "Source : ", link(r.url, str(r.source))))); });
    out.push(el("section", { class: "sec" }, el("h2", { text: "Taux" }), box));
    if (D.markets.length) { const m = el("div", { class: "rates" });
      D.markets.forEach((x) => m.append(el("div", { class: "rate" }, el("span", { class: "l", text: str(x.label) }), el("span", { class: "v", text: str(x.value) }), el("p", { class: "small", text: str(x.period) }), x.what ? el("p", { text: str(x.what) }) : null, el("p", { class: "small" }, "Source : ", link(x.url, str(x.source)), x.published ? ", publié " + (String(x.published).length > 7 ? "le " + frDate(x.published, { day: "numeric", month: "long", year: "numeric" }) : "en " + frDate(x.published + "-01", { month: "long", year: "numeric" })) : ""))));
      out.push(el("section", { class: "sec" }, el("h2", { text: "Repères du marché immobilier" }), m)); }
    return out;
  }

  /* révision : session locale de questions */
  let R = null;
  function startRev(mode, theme) {
    let pool;
    if (mode === "errors") pool = openErrors();
    else pool = QUESTIONS.filter((x) => !theme || x.theme === theme).map((x) => x.id);
    R = { mode, theme, ids: shuffle(pool).slice(0, 10), local: {} }; render();
  }
  function viewRevision() {
    const out = [pageHead("Révision", "Réviser avec les quiz", "Toutes les questions des fiches et des séances, corrigées sur place. Vos erreurs reviennent jusqu'à ce que vous ayez répondu juste deux fois de suite.")];
    const errs = openErrors(); const themes = [...new Set(QUESTIONS.map((x) => x.theme))];
    const sel = el("select", { id: "rtheme", class: "btn sm", "aria-label": "Thème" }, el("option", { value: "", text: "Tous les thèmes" }), themes.map((t) => el("option", { value: t, text: themeTitle(t) })));
    if (R && R.theme) sel.value = R.theme;
    out.push(el("div", { class: "row" }, el("button", { class: "btn pri", disabled: !errs.length, onclick: () => startRev("errors"), text: "Mes erreurs (" + errs.length + ")" }), el("span", { class: "small", text: "ou" }), sel, el("button", { class: "btn", onclick: () => startRev("mix", sel.value), text: "10 questions au hasard" })));
    out.push(el("p", { class: "small", style: "margin-top:10px", text: QUESTIONS.length + " questions au total." }));
    if (R) {
      const onAnswer = (id, k) => { if (R.local[id] != null) return; R.local[id] = k; recordReview(id, k === QBYID[id].q.answer); if (P.answers[id] == null) P.answers[id] = k; saveP(); render(true); };
      out.push(el("section", { class: "sec" }, el("h2", { text: R.mode === "errors" ? "Vos erreurs" : "Série" + (R.theme ? " : " + themeTitle(R.theme) : "") }), R.ids.length ? [scoreLine(R.ids, R.local) || "", quizBlock(R.ids, { local: R.local, onAnswer, showSource: true })] : el("p", { class: "note", text: "Rien à réviser ici pour l'instant." }),
        R.ids.length && R.ids.every((id) => R.local[id] != null) ? el("div", { class: "row" }, el("button", { class: "btn pri", onclick: () => startRev(R.mode, R.theme), text: "Nouvelle série" })) : null));
    }
    return out;
  }

  function themeRows() {
    const m = {};
    for (const id in P.answers) { const x = QBYID[id]; if (!x) continue; const t = x.theme; m[t] = m[t] || { n: 0, ok: 0 }; m[t].n++; if (P.answers[id] === x.q.answer) m[t].ok++; }
    const list = Object.keys(m).map((t) => ({ t, ...m[t] })).sort((a, b) => a.ok / a.n - b.ok / b.n);
    if (!list.length) return el("p", { class: "note", text: "Pas encore de réponse enregistrée." });
    return el("div", { class: "trows" }, list.map((x) => { const pc = Math.round((100 * x.ok) / x.n); return el("div", { class: "trow" }, el("span", { text: themeTitle(x.t) }), el("span", { class: "tb" }, el("u", { class: pc < 60 ? "low" : "", style: "width:" + pc + "%" })), el("b", { title: x.ok + " sur " + x.n, text: pc + " %" })); }));
  }
  function viewParcours() {
    const nA = Object.keys(P.answers).filter((id) => QBYID[id]).length, nOk = Object.keys(P.answers).filter((id) => QBYID[id] && P.answers[id] === QBYID[id].q.answer).length;
    const out = [pageHead("Votre régularité", "Le parcours", null)];
    out.push(el("div", { class: "stats" }, el("div", null, el("b", { text: String(streak()) }), el("span", { text: "jours de série" })), el("div", null, el("b", { text: doneCount() + "/" + DAYS.length }), el("span", { text: "séances terminées" })), el("div", null, el("b", { text: Object.keys(P.fiches).filter((k) => P.fiches[k].read).length + "/" + D.fiches.length }), el("span", { text: "fiches lues" })), el("div", null, el("b", { text: nA ? Math.round((100 * nOk) / nA) + " %" : "–" }), el("span", { text: "de bonnes réponses (" + nOk + " sur " + nA + ")" })), el("div", null, el("b", { text: String(points()) }), el("span", { text: "points" }))));
    out.push(el("section", { class: "sec" }, el("h2", { text: "La réussite par thème" }), el("p", { class: "small", text: "Du plus fragile au plus solide. En bordeaux : sous 60 %." }), themeRows()));
    const file = el("input", { type: "file", accept: "application/json,.json", style: "display:none", onchange: (e) => { const f = e.target.files[0]; if (!f) return; const rd = new FileReader(); rd.onload = () => { try { const x = JSON.parse(rd.result); if (!x || x.v !== 1) throw 0; P = Object.assign(blank(), x); saveP(); msg = "Progression restaurée."; } catch (err) { msg = "Ce fichier n'est pas une sauvegarde du Desk du matin."; } render(); }; rd.readAsText(f); } });
    out.push(el("section", { class: "sec" }, el("h2", { text: "Sauvegarder ma progression" }),
      el("p", { text: "Tout est gardé dans ce navigateur, sur cet ordinateur. Si vous videz le cache ou changez de poste, la progression repart de zéro. Téléchargez une sauvegarde de temps en temps : c'est un petit fichier que vous pourrez recharger ailleurs." }),
      msg ? el("p", { class: "note", text: msg }) : null,
      el("div", { class: "row" }, el("button", { class: "btn pri", onclick: () => { const b = new Blob([JSON.stringify(P, null, 1)], { type: "application/json" }); const a = el("a", { href: URL.createObjectURL(b), download: "desk-du-matin-progression-" + TODAY + ".json" }); document.body.append(a); a.click(); a.remove(); }, text: "Télécharger une sauvegarde" }), el("button", { class: "btn", onclick: () => file.click(), text: "Restaurer depuis un fichier" }), file,
        el("button", { class: "btn", onclick: () => { if (resetArm) { P = blank(); saveP(); resetArm = false; msg = "Progression effacée."; } else { resetArm = true; msg = "Cliquez une seconde fois sur « Tout effacer » pour confirmer."; } render(); }, text: "Tout effacer" }))));
    return out;
  }
  let msg = "", resetArm = false;

  /* recherche plein texte */
  const IDX = [];
  D.fiches.forEach((f) => IDX.push({ kind: "Fiche", title: f.title, href: "#/fiche/" + f.key, body: f.summary + " " + f.text, w: 3 }));
  D.glossary.forEach((g) => IDX.push({ kind: "Glossaire", title: g.term, href: "#/glossaire/" + g.id, body: str(g.definition) + " " + str(g.example), w: 4 }));
  D.days.forEach((d) => IDX.push({ kind: "Séance du " + frDate(d.date, { day: "numeric", month: "short" }), title: str(d.headline), href: "#/seance/" + d.date, body: [d.brief, d.concept && d.concept.term, d.concept && d.concept.definition, d.exercise && d.exercise.prompt, ...arr(d.news).map((n) => n.title + " " + n.summary)].join(" "), w: 1 }));
  IDX.forEach((x) => { x.nt = norm(x.title); x.nb = norm(x.body); });
  function search(q) {
    const terms = norm(q).split(/[^a-z0-9%€]+/).filter((t) => t.length > 1); if (!terms.length) return [];
    return IDX.map((x) => { let s = 0; for (const t of terms) { const inT = x.nt.includes(t), c = x.nb.split(t).length - 1; if (!inT && !c) return null; s += (inT ? 10 : 0) + Math.min(c, 8); } if (x.nt === norm(q)) s += 30; return { x, s: s * x.w }; }).filter(Boolean).sort((a, b) => b.s - a.s).map((r) => r.x);
  }
  function snippet(body, q) {
    const t = norm(q).split(/\s+/).filter((w) => w.length > 1)[0] || ""; const nb = norm(body); const i = Math.max(0, nb.indexOf(t) - 80); const raw = body.slice(i, i + 240);
    const p = el("p"); if (!t) { p.textContent = raw; return p; }
    const nr = norm(raw); let pos = 0, j; p.append(i > 0 ? "…" : "");
    while ((j = nr.indexOf(t, pos)) !== -1) { p.append(raw.slice(pos, j), el("mark", { text: raw.slice(j, j + t.length) })); pos = j + t.length; }
    p.append(raw.slice(pos), "…"); return p;
  }
  function viewSearch(q) {
    const res = search(q); const out = [pageHead("Recherche", "« " + q + " »", res.length + " résultat" + (res.length > 1 ? "s" : ""))];
    if (!res.length) out.push(el("p", { class: "note", text: "Rien trouvé. Essayez un mot plus court ou sans accent (ex. « ltv », « reconstitution », « euribor »)." }));
    out.push(el("ul", { class: "res" }, res.slice(0, 40).map((x) => el("li", null, el("span", { class: "tag ghost", text: x.kind }), " ", el("a", { class: "t", href: x.href, text: x.title }), snippet(x.body, q)))));
    return out;
  }

  /* ---------- routeur ---------- */
  let lastRoute = "";
  function render(keepScroll) {
    const h = decodeURIComponent(location.hash.replace(/^#\/?/, "")); const [a, b, c] = h.split("/");
    let v, tab = a || "accueil";
    if (!a) v = viewHome();
    else if (a === "seances") v = viewSeances();
    else if (a === "seance") { v = viewSeance(b); tab = "seances"; }
    else if (a === "fiches") v = viewFiches();
    else if (a === "fiche") { v = viewFiche(b); tab = "fiches"; }
    else if (a === "w") { location.replace(FICHE[b] ? "#/fiche/" + b : "#/glossaire/" + b); return; }
    else if (a === "glossaire") v = viewGloss(b);
    else if (a === "taux") v = viewRates();
    else if (a === "revision") v = viewRevision();
    else if (a === "parcours") v = viewParcours();
    else if (a === "recherche") { v = viewSearch(h.slice(10)); tab = ""; }
    else v = viewHome();
    const active = document.activeElement; const activeId = active && active.id; const sel = active && active.selectionStart;
    $("view").replaceChildren(...[v].flat(9).filter((n) => n && n.nodeType));
    document.querySelectorAll("#tabs a").forEach((x) => (x.dataset.t === tab ? x.setAttribute("aria-current", "page") : x.removeAttribute("aria-current")));
    $("hStreak").textContent = streak(); $("hDone").textContent = doneCount(); $("hXp").textContent = points(); $("hRead").textContent = Object.keys(P.fiches).filter((k) => P.fiches[k].read).length;
    const route = a + "/" + b;
    if (keepScroll && activeId && $(activeId)) { const n = $(activeId); n.focus({ preventScroll: true }); if (sel != null && n.setSelectionRange) try { n.setSelectionRange(sel, sel); } catch (e) {} }
    if (!keepScroll) {
      const anchor = a === "fiche" && c ? (c === "quiz" || c === "sources" ? c : c) : a === "seance" && c ? "s-" + c : null;
      if (anchor && $(anchor)) $(anchor).scrollIntoView({ block: "start" });
      else if (route !== lastRoute) window.scrollTo(0, 0);
    }
    lastRoute = route;
    document.title = (a === "fiche" && FICHE[b] ? FICHE[b].title + " · " : a === "seance" && DAY[b] ? "Séance du " + shortDate(b) + " · " : "") + "Desk du matin";
  }
  addEventListener("hashchange", () => render());
  $("sform").addEventListener("submit", (e) => { e.preventDefault(); const q = $("sq").value.trim(); if (q) location.hash = "#/recherche/" + encodeURIComponent(q); });
  $("mDate").textContent = cap(frDate(TODAY));
  render();
})();
