---
key: dette
n: 8
title: La dette immobilière
summary: LTV, ICR, DSCR, covenants, marge, couverture de taux, effet de levier positif ou négatif : comment se lit et se négocie un financement immobilier.
essentiel: LTV = dette ÷ valeur. ICR = loyer net ÷ intérêts. Le levier est positif tant que la dette coûte moins que ce que rapporte l'immeuble.
updated: 2026-12-21
related: taux, dcf, structuration, ltv, euribor
sources:
- Banque de France, financement de l'immobilier commercial (Revue de stabilité financière) | https://www.banque-france.fr/fr/publications-et-statistiques/publications
- BCE, Financial Stability Review (immobilier commercial) | https://www.ecb.europa.eu/pub/financial-stability/fsr/html/index.en.html
---
## Pourquoi s'endetter

Un investisseur emprunte pour deux raisons : mettre moins de fonds propres dans chaque opération, et augmenter le rendement de ces fonds propres quand la dette est bon marché. C'est l'**effet de levier**. Il joue dans les deux sens.

## Les ratios de base

| Ratio | Formule | Ce qu'il mesure |
|---|---|---|
| [[ltv]] (*loan to value*) | Dette ÷ valeur de l'immeuble | La part de l'immeuble financée par la banque |
| ICR (*interest cover ratio*) | Loyer net ÷ intérêts | Combien de fois les loyers couvrent les intérêts |
| DSCR (*debt service cover ratio*) | Loyer net ÷ (intérêts + amortissement) | Combien de fois les loyers couvrent toutes les échéances |
| Debt yield | Loyer net ÷ dette | Le rendement de la banque si elle saisissait l'immeuble |

:::exemple
Immeuble valant 100 M€, loyer net de 5 M€. Dette de 50 M€ à 4,20 %, amortie de 1 % par an.

- LTV = 50 ÷ 100 = **50 %**
- Intérêts = 50 × 4,20 % = 2,1 M€ ; ICR = 5 ÷ 2,1 = **2,38x**
- Amortissement = 0,5 M€ ; DSCR = 5 ÷ (2,1 + 0,5) = **1,92x**
- Debt yield = 5 ÷ 50 = **10 %**
:::

## Les covenants

Les **covenants** sont des seuils inscrits dans le contrat de prêt. Si l'emprunteur les franchit, il est en défaut technique : il doit en général rembourser une partie de la dette (*cash sweep* ou remboursement anticipé) ou remettre des fonds propres (*equity cure*).

:::calcul Marge de sécurité
Reprise de l'exemple, avec un covenant de LTV maximale à 60 %. La valeur peut baisser jusqu'à 50 ÷ 60 % = 83,3 M€, soit **−16,7 %**, avant le défaut. Avec un covenant d'ICR minimum à 1,75x, les intérêts peuvent monter jusqu'à 5 ÷ 1,75 = 2,86 M€, ou les loyers baisser jusqu'à 2,1 × 1,75 = 3,68 M€ (−26 %).
:::

C'est exactement ce qui s'est passé en 2023 et 2024 : les valeurs ont baissé, les LTV ont mécaniquement monté, et de nombreux emprunteurs ont dû renégocier.

## Le taux : référence, marge, couverture

Le taux d'un prêt = **taux de référence** (Euribor 3 mois ou swap, voir [[taux]]) + **marge** négociée. Pour ne pas subir une hausse de l'Euribor, l'emprunteur à taux variable se **couvre** :

- **Swap** : il échange l'Euribor contre un taux fixe. Il est protégé, mais ne profite pas d'une baisse.
- **Cap** : il achète une option qui plafonne l'Euribor (par exemple à 3 %). Il paie une prime au départ et profite des baisses.

Les banques exigent souvent qu'une large part de la dette soit couverte.

## L'effet de levier

> Rendement des fonds propres = (loyer net − intérêts) ÷ fonds propres

:::exemple Positif ou négatif
Immeuble de 100 M€ rapportant 5 M€ (5 %), financé à 50 %.

- Dette à 4,20 % : (5 − 2,1) ÷ 50 = **5,8 %** sur les fonds propres. Mieux que 5 % : levier positif.
- Dette à 6,00 % : (5 − 3,0) ÷ 50 = **4,0 %**. Moins que 5 % : levier négatif.
:::

:::piege
Le levier amplifie aussi les variations de valeur. Si l'immeuble perd 20 % (de 100 à 80 M€) avec 50 M€ de dette, les fonds propres passent de 50 à 30 M€ : **−40 %**. Avec 70 % de LTV, ils passent de 30 à 10 M€ : −67 %.
:::

## Qui prête

Les banques françaises et européennes restent les principaux prêteurs, en général jusqu'à 50-60 % de LTV. Au-delà, ou pour des actifs plus risqués, interviennent les **fonds de dette** (dette senior plus chère, dette mezzanine, *whole loan*). Pour les grandes foncières, il existe aussi le marché obligataire.

:::retenir
LTV, ICR, DSCR : la banque regarde la valeur et la capacité à payer. Les covenants transforment une baisse de valeur en problème de financement. Le levier n'enrichit que si la dette coûte moins que le rendement de l'immeuble.
:::
