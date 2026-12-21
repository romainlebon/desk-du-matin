---
key: taux
n: 5
title: Les taux de marché
summary: €STR, Euribor, swaps, OAT, Bund, écart OAT-Bund, courbe des taux : lire les taux de marché et en déduire le coût de la dette d'un investisseur immobilier.
essentiel: Coût de la dette = taux de référence (Euribor ou swap) + marge de la banque. Le taux sans risque de l'immobilier français, c'est l'OAT 10 ans.
updated: 2026-12-21
related: monetaire, dette, rendements, euribor, oat, ecart-oat-bund, point-de-base
sources:
- BCE, €STR (euro short-term rate) | https://www.ecb.europa.eu/stats/financial_markets_and_interest_rates/euro_short-term_rate/html/index.en.html
- EMMI, administrateur de l'Euribor | https://www.emmi-benchmarks.eu/
- Agence France Trésor, les OAT | https://www.aft.gouv.fr/
- Banque de France, taux de marché | https://www.banque-france.fr/fr/statistiques
---
## Le point de base

Les taux se comparent en **points de base** (voir [[point-de-base]]) : 1 pb = 0,01 %. Passer de 3,10 % à 3,35 %, c'est +25 pb, un « quart de point ».

## Les taux courts

- **€STR** (euro short-term rate) : le taux moyen auquel les banques de la zone euro empruntent au jour le jour, sans garantie. Publié chaque jour par la BCE, il colle au [[taux-de-depot-bce]].
- **[[euribor]]** : le taux auquel des banques de la zone euro se prêtent sur une durée donnée (1 semaine, 1, 3, 6 ou 12 mois). Administré par l'EMMI. L'**Euribor 3 mois** est la référence de la plupart des prêts immobiliers à taux variable.

Comme l'Euribor reflète les taux attendus sur sa durée, il bouge souvent **avant** une décision de la BCE.

## Les swaps de taux

Un **swap** est un contrat où deux parties échangent un taux fixe contre un taux variable sur une durée donnée. Le « taux swap 5 ans » est le taux fixe qu'on accepte de payer pendant cinq ans en échange de l'Euribor. C'est le taux de référence pour un prêt à taux fixe : la banque prend le swap de la durée du prêt et ajoute sa marge.

## Les taux longs d'État

- **[[oat]]** (obligation assimilable du Trésor) : la dette de l'État français. L'OAT 10 ans sert de **taux sans risque** pour l'immobilier français : c'est la base à laquelle on compare le rendement d'un immeuble.
- **Bund** : la dette de l'État allemand, référence de la zone euro.
- **[[ecart-oat-bund]]** : la différence entre les deux, en pb. Il mesure le supplément de risque que le marché attribue à la France. Quand il s'élargit, le coût de financement français monte même si la BCE ne bouge pas.

Les valeurs du moment, avec leur date et leur source, sont sur la page [Taux et repères](#/taux).

## La courbe des taux

En plaçant les taux du plus court au plus long, on obtient la **courbe des taux**.

- **Pentue** (les taux longs au-dessus des courts) : la situation normale, le marché demande une prime pour prêter longtemps.
- **Plate** ou **inversée** (les courts au-dessus des longs) : le marché anticipe des baisses de taux, souvent parce qu'il craint un ralentissement.

Pour un investisseur immobilier, la forme de la courbe dit s'il vaut mieux s'endetter à taux variable (moins cher si la courbe est pentue) ou à taux fixe.

## Du taux de marché au coût de la dette

:::exemple Chiffres d'illustration
Un investisseur emprunte sur cinq ans pour acheter un immeuble de bureaux.

- À taux variable : Euribor 3 mois (disons 2,90 %) + marge de 180 pb = **4,70 %** la première année, révisé chaque trimestre.
- À taux fixe : swap 5 ans (disons 2,70 %) + marge de 180 pb = **4,50 %** sur cinq ans.

S'il emprunte 30 M€ à 4,50 %, il paie 30 × 4,50 % = 1,35 M€ d'intérêts par an.
:::

La **marge** dépend du risque de l'opération : qualité de l'immeuble, des locataires, niveau de [[ltv]], réputation de l'emprunteur. Elle est négociée ; le taux de référence, lui, est imposé par le marché.

:::piege
Ne comparez pas un rendement immobilier à l'Euribor. Un immeuble se détient dix ans : le bon comparatif est un taux long, l'OAT 10 ans ou le swap 10 ans. L'Euribor sert à calculer le coût d'une dette variable, pas la prime de risque.
:::

:::retenir
Taux courts : €STR et Euribor, pilotés par la BCE. Taux longs : swaps et OAT, fixés par le marché. Le coût de la dette, c'est référence + marge ; la prime de risque de l'immobilier se mesure contre l'OAT 10 ans.
:::
