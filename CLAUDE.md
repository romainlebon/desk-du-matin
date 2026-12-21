# Desk du matin : règles pour mettre à jour le contenu

Ce dépôt est un site statique publié sur GitHub Pages. Il est **public** : tout ce qui est commité est visible par tous.

## Règles absolues

- Contenu issu **uniquement de sources publiques** (ASPIM, AMF, BCE, Fed, Banque de France, Eurostat, INSEE, Légifrance, communiqués et études publiés par les brokers, presse spécialisée). Citer la source et sa date pour chaque chiffre de marché.
- **Jamais** de donnée interne d'un employeur, de document confidentiel, de nom de client ou de dossier en cours. Ne jamais citer d'employeur de l'utilisateur.
- Aucun appel réseau, script tiers, police externe ou traceur dans le site. Ne pas assouplir la CSP de `index.html`.
- Ne jamais donner un chiffre de marché de mémoire : le chercher, le dater, citer l'URL.
- Rédaction en français, directe, sans jargon inutile ; chaque terme technique défini avec un exemple chiffré.

## Ajouter une séance du jour

Créer `content/days/AAAA-MM-JJ.json` (jours ouvrés uniquement), puis lancer `python3 tools/build.py`. Champs :

```json
{
 "date": "2026-12-22",
 "theme": {"key": "vehicules", "title": "Les véhicules"},
 "headline": "Titre de la séance",
 "brief": "Deux ou trois phrases d'introduction.",
 "ratesComment": "Lecture des taux du jour en quelques phrases.",
 "agenda": [{"date": "2026-12-22", "bank": "BCE", "event": "…", "url": "https://…", "why": "…"}],
 "news": [{"tag": "Fonds", "source": "…", "published": "2026-12-21", "title": "…", "url": "https://…", "summary": "…", "why": "…"}],
 "reading": {"source": "…", "title": "…", "url": "https://…", "minutes": 10, "section": "…", "why": "…", "questions": ["…"]},
 "concept": {"term": "…", "definition": "…", "example": "… avec chiffres", "pitfall": "…"},
 "exercise": {"prompt": "…", "hint": "…", "solution": "… calcul détaillé"},
 "quiz": [{"q": "…", "options": ["…", "…", "…", "…"], "answer": 1, "explain": "…", "theme": "vehicules"}],
 "takeaway": "La phrase à retenir."
}
```

`theme.key` et `quiz[].theme` reprennent une clé de `content/plan.json` (vehicules, valeurs, liquidite, monetaire, taux, rendements, dcf, dette, baux, actifs, process, structuration, esg). `answer` est l'index (à partir de 0) de la bonne option. Champs facultatifs : `agenda`, `pitch`, `case`, `test`.

Le thème suit le programme : semaine n = `plan.weeks[n-1]`, à partir de `plan.start`. Le rythme de la semaine est dans `plan.rhythm`.

## Mettre à jour les taux et les repères

- `content/rates.json` : ajouter la valeur du jour dans `points` (`"AAAA-MM-JJ": 3.21`) de chaque taux. Garder `source` et `url` à jour. Unités : `%` ou `pb`. `freq` vaut `decision` pour les taux directeurs, `month` pour l'inflation, absent pour les taux quotidiens.
- `content/markets.json` : remplacer `value`, `period`, `published`, `source`, `url` quand une nouvelle étude publique sort.

## Glossaire

Ajouter les nouveaux termes du concept du jour dans `content/glossary.json` : `{"id": "slug-sans-accent", "term": "…", "definition": "…", "example": "…", "theme": "cle", "date": "AAAA-MM-JJ"}`. Les fiches y renvoient avec `[[slug]]`.

## Fiches

`content/fiches/<cle>.md` : en-tête entre `---` (key, n, title, summary, essentiel, updated, related, sources sous forme `- Titre | https://…`), puis Markdown simplifié : `##`, `###`, listes, tableaux `|`, `**gras**`, `*italique*`, liens `[texte](https://…)` ou `[texte](#/taux)`, liens internes `[[cle-ou-terme|texte]]`, encadrés `:::exemple`, `:::piege`, `:::calcul`, `:::retenir` fermés par `:::`. Quiz dans `content/quiz/<cle>.json`.

## Vérifier et publier

```
python3 tools/build.py      # échoue si un lien interne ou un quiz est cassé
git add -A && git commit -m "Séance du AAAA-MM-JJ" && git push
```
