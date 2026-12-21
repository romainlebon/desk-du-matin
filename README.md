# Desk du matin

Site d'entraînement personnel sur l'investissement immobilier : fonds (SCPI, OPCI, OPPCI), taux, valorisation, dette, baux, transactions, ESG.

- **Encyclopédie** : 13 fiches façon Wikipedia, une par semaine du programme, avec exemples chiffrés, pièges, sources et quiz.
- **Séances** : les séances quotidiennes de 30 minutes (taux, actualité, lecture, concept et exercice, quiz).
- **Glossaire**, **taux et repères de marché** datés et sourcés, **révision** des erreurs, **parcours**.

## Principes

1. Aucun appel à une IA ni à un serveur depuis la page : les quiz sont corrigés localement avec des réponses écrites à l'avance.
2. Aucune saisie n'est envoyée ailleurs : la progression est stockée dans le navigateur (`localStorage`), avec export et import en fichier.
3. Contenu issu uniquement de sources publiques, citées sur chaque page. Aucune donnée interne d'entreprise.
4. Aucune ressource externe chargée (polices système, pas de script tiers). Une politique de sécurité (CSP) bloque toute connexion sortante.

## Structure

```
index.html, assets/        le site (HTML, CSS, JS sans dépendance)
data/bundle.js             le contenu assemblé (généré, ne pas modifier à la main)
content/plan.json          programme des 13 semaines
content/fiches/*.md        fiches de l'encyclopédie (en-tête + Markdown simplifié)
content/quiz/*.json        quiz de chaque fiche
content/days/*.json        séances quotidiennes
content/glossary.json      glossaire
content/rates.json         taux (séries datées, avec source)
content/markets.json       repères de marché (avec source et date de publication)
tools/build.py             assemble content/ dans data/bundle.js et vérifie les liens et les quiz
```

## Mettre à jour

```
python3 tools/build.py
```

puis commit et push : GitHub Pages republie le site en une minute environ. Le format de chaque fichier est décrit dans `CLAUDE.md`.

## Consulter hors ligne

Le site fonctionne aussi en ouvrant `index.html` directement depuis un dossier téléchargé (bouton « Code » puis « Download ZIP » sur GitHub).
