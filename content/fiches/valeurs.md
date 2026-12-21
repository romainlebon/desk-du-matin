---
key: valeurs
n: 2
title: Les valeurs d'un fonds immobilier
summary: Valeur comptable, valeur d'expertise, valeur de réalisation, valeur de reconstitution, prix de souscription, prix de retrait : comment passer de l'une à l'autre et pourquoi la bande des 10 % fait bouger les prix de parts.
essentiel: Valeur de réalisation = ce que vaut le fonds si on vend tout. Valeur de reconstitution = ce qu'il faudrait payer pour le racheter. Le prix de part doit rester à plus ou moins 10 % de la seconde.
updated: 2026-12-21
related: vehicules, liquidite, rendements, valeur-de-realisation, valeur-de-reconstitution
sources:
- Légifrance, Code monétaire et financier, article L214-109 (valeurs comptable, de réalisation et de reconstitution) | https://www.legifrance.gouv.fr/codes/texte_lc/LEGITEXT000006072026/
- Légifrance, Code monétaire et financier, article L214-94 (écart de 10 % entre prix de souscription et valeur de reconstitution) | https://www.legifrance.gouv.fr/codes/texte_lc/LEGITEXT000006072026/
- AMF, guide sur les SCPI | https://www.amf-france.org/fr/espace-epargnants/comprendre-les-produits-financiers/placements-collectifs/scpi-opci
- ASPIM, définitions et statistiques | https://www.aspim.fr/
---
## Une même SCPI, plusieurs valeurs

Une SCPI publie chaque année plusieurs valeurs, chacune répond à une question différente. Les confondre est l'erreur la plus fréquente des débutants, y compris dans la presse.

| Valeur | Question à laquelle elle répond | Comment on la calcule |
|---|---|---|
| Valeur comptable | Combien le fonds a-t-il payé ? | Coût historique des immeubles et autres actifs, moins les dettes |
| Valeur d'expertise | Combien valent les immeubles aujourd'hui ? | Estimée par un expert indépendant, hors droits |
| [[valeur-de-realisation]] | Combien toucherait-on en vendant tout ? | Expertise des immeubles + autres actifs − dettes |
| [[valeur-de-reconstitution]] | Combien coûterait de racheter le même patrimoine ? | Valeur de réalisation + droits de mutation + commission de souscription |
| Prix de souscription | Combien paie un nouvel associé ? | Fixé par la société de gestion, encadré par la loi |
| Prix de retrait | Combien touche un associé qui sort ? | Prix de souscription − commission de souscription |

## L'expertise

Chaque immeuble est évalué par un **expert immobilier indépendant**, nommé pour cinq ans après acceptation de l'AMF. Il fait une expertise complète la première année, puis des actualisations les années suivantes. L'expert donne une valeur **hors droits**, c'est-à-dire le prix que toucherait le vendeur, sans les droits de mutation que paierait l'acheteur (voir [[acte-en-main]]).

Les méthodes principales sont la capitalisation du revenu (loyer ÷ taux de rendement), l'actualisation des flux ([[dcf]]) et la comparaison avec des ventes récentes. Quand les taux montent, les taux de rendement exigés montent aussi et les expertises baissent : c'est ce qui a fait chuter les valeurs de nombreuses SCPI depuis 2023.

## De la réalisation à la reconstitution

:::exemple
Une SCPI détient des immeubles expertisés 480 M€ hors droits, plus 20 M€ de trésorerie nette de dettes. Elle compte 2 500 000 parts.

1. Valeur de réalisation : 480 + 20 = **500 M€**, soit 200,00 € par part.
2. On ajoute les droits que coûterait le rachat des immeubles, ici environ 7 % de 480 M€ = 33,6 M€. Total : 533,6 M€.
3. On ajoute la commission de souscription (10 %) : 533,6 × 10 % = 53,4 M€.
4. Valeur de reconstitution : 533,6 + 53,4 = **587,0 M€**, soit 234,80 € par part.
:::

L'écart entre les deux valeurs (environ 17 % ici) correspond aux frais. C'est pour cela qu'une SCPI fraîchement souscrite « vaut » moins en réalisation que ce que l'associé a payé.

## La bande des 10 %

Le Code monétaire et financier impose que le **prix de souscription** reste à plus ou moins 10 % de la valeur de reconstitution par part. Au-delà, la société de gestion doit se justifier auprès de l'AMF, et en pratique elle ajuste son prix.

:::calcul Reprise de l'exemple
Valeur de reconstitution : 234,80 €. Bande autorisée : de 234,80 × 0,90 = 211,32 € à 234,80 × 1,10 = 258,28 €.

Si le prix de souscription est de 250 €, la surcote est de 250 ÷ 234,80 − 1 = **+6,5 %**. Si les expertises baissent de 5 %, la reconstitution tombe vers 223 € et la surcote atteint 12 % : la SCPI doit baisser son prix.
:::

:::piege
Pour savoir si le prix sort de la bande, **divisez** le prix par 1,10, ne multipliez pas par 0,90. Avec un prix de 187 €, le seuil de valeur de reconstitution est 187 ÷ 1,10 = 170,00 €, pas 187 × 0,90 = 168,30 €. La base du calcul est la valeur de reconstitution, pas le prix.
:::

## Ce qu'en tire un analyste

- Une SCPI dont le prix est proche du haut de la bande est **exposée** : une nouvelle baisse d'expertise l'obligera à baisser son prix, ce qui accélère souvent les demandes de retrait (voir [[liquidite]]).
- Une SCPI qui vend un immeuble au-dessus de sa valeur d'expertise envoie un signal positif : ses expertises sont crédibles.
- Pour un OPCI, l'équivalent est la **valeur liquidative**, calculée au moins deux fois par mois, qui intègre aussi la poche financière.

:::retenir
Réalisation = vendre tout. Reconstitution = tout racheter, frais compris. Le prix de part vit dans une bande de 10 % autour de la reconstitution, et c'est la baisse des expertises qui fait sortir les prix de la bande.
:::
