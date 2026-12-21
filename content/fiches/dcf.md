---
key: dcf
n: 7
title: DCF et TRI
summary: Construire un flux de trésorerie sur cinq à dix ans, choisir un taux d'actualisation et un taux de sortie, calculer une VAN et lire un TRI avec et sans dette.
essentiel: Le TRI est le taux qui annule la VAN. Il dépend énormément de la valeur de sortie, donc du taux de sortie choisi.
updated: 2026-12-21
related: rendements, dette, valeurs, taux
sources:
- RICS, Red Book (normes d'évaluation, méthode DCF) | https://www.rics.org/
- AMF, guide sur l'évaluation des actifs immobiliers des fonds | https://www.amf-france.org/
---
## L'idée du DCF

Le DCF (*discounted cash flows*, actualisation des flux) consiste à dire qu'un immeuble vaut la somme de ce qu'il va rapporter, chaque flux étant ramené à aujourd'hui. Un euro reçu dans cinq ans vaut moins qu'un euro aujourd'hui, parce qu'on aurait pu le placer entre-temps.

> Valeur actuelle d'un flux F reçu dans n années = F ÷ (1 + r)ⁿ, où r est le taux d'actualisation.

## Construire le flux

Sur un horizon de détention (souvent 5 ou 10 ans), on écrit année par année :

1. Les **loyers** attendus, avec l'indexation (voir [[baux]]), les relocations, la vacance et les franchises.
2. Moins les **charges non récupérables** et les **travaux** (capex).
3. À la dernière année, la **valeur de sortie** : le loyer de l'année suivante divisé par un **taux de sortie** (*exit yield*), moins les frais de cession.
4. À l'année 0, le **prix d'acquisition acte en main** en négatif.

## VAN et TRI

- **VAN** (valeur actuelle nette) : la somme de tous les flux actualisés à un taux donné, prix d'achat compris. Positive, l'investissement rapporte plus que le taux exigé.
- **TRI** (taux de rentabilité interne) : le taux d'actualisation pour lequel la VAN vaut exactement zéro. C'est le rendement annuel moyen de l'opération, revente comprise.

:::exemple Un DCF sur cinq ans
Prix : 20 M€ hors droits, soit 21,5 M€ acte en main. Loyer net de 1,0 M€ la première année, indexé de 2 % par an. Revente en fin d'année 5 sur la base du loyer de l'année 6 (1,104 M€) et d'un taux de sortie de 5,25 %.

| Année | 0 | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|
| Loyer net | | 1,000 | 1,020 | 1,040 | 1,061 | 1,082 |
| Revente | | | | | | 21,030 |
| Flux (M€) | −21,500 | 1,000 | 1,020 | 1,040 | 1,061 | 22,112 |

Valeur de sortie : 1,104 ÷ 5,25 % = 21,03 M€. TRI : **4,43 %**. VAN à 6 % : **−1,41 M€** : à 6 % exigés, l'opération ne passe pas.
:::

Remarquez deux effets : le rendement initial est de 1,0 ÷ 21,5 = 4,65 %, mais le TRI est plus bas, parce que les droits payés à l'entrée sont perdus et que le taux de sortie (5,25 %) est plus élevé que le rendement d'entrée. On a supposé une **décompression** de 60 pb.

## TRI avec et sans dette

Le TRI ci-dessus est **sans dette** (*unlevered*). Avec de la dette, l'investisseur met moins de fonds propres et paie des intérêts.

:::calcul Même opération avec 50 % de dette in fine
Dette de 10,75 M€ (la moitié du prix AEM), remboursée à la revente.

- À 4,00 % d'intérêt : TRI fonds propres **4,87 %**. Le coût de la dette est sous le rendement de l'immeuble : le levier est positif.
- À 6,50 % d'intérêt : TRI fonds propres **2,34 %**. La dette coûte plus que l'immeuble ne rapporte : le levier détruit de la valeur.
:::

Voir la fiche [[dette]] pour l'effet de levier.

:::piege
Le TRI est très sensible à la valeur de sortie, qui pèse souvent plus de 80 % des flux. Avant de croire un TRI, demandez toujours : quel taux de sortie, et pourquoi ? Un taux de sortie trop bas (sortie trop chère) gonfle artificiellement le TRI.
:::

## Comment choisir les taux

- **Taux d'actualisation** : le rendement exigé par l'investisseur, en général taux sans risque (OAT) + une prime liée au risque de l'actif.
- **Taux de sortie** : le rendement auquel on pense revendre. Prudence d'usage : le prendre égal ou supérieur au taux d'entrée, car l'immeuble aura vieilli.

:::retenir
VAN positive = l'opération bat le taux exigé. TRI = taux qui annule la VAN. Toujours vérifier le taux de sortie et regarder le TRI avec et sans dette.
:::
