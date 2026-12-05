# P56 — Mesures sur Pixel et Redmi réels

2 décembre 2026. Collecte `collection-13de12c5aed9a3991dc6af66.json`, enregistrée à 20:55:10 heure de Paris. Les pseudonymes et journaux bruts restent dans les archives privées.

## Montage et portée

L’utilisateur déclare un Redmi connecté au point d’accès du Pixel. Le journal serveur confirme Android 17, Kuikuiz 0.43 ; les deux interfaces sont en 0.43/web53. Les mesures indiquent `ws://192.168.1.21:8788`, adresse du Pixel sur son Wi-Fi habituel, et non l’adresse du point d’accès. Les champs de réseau déclaré sont restés `unknown`.

L’utilisateur confirme que des accès Internet sont restés actifs. Le quiz est donc hébergé par le Pixel, et non par la Raspberry, mais cet essai ne valide pas l’isolement sans Internet. Le réseau des joueurs est déclaré par l’utilisateur, pas déduit des seuls journaux. Pour le prochain essai isolé, utiliser l’adresse effectivement associée au point d’accès, vérifier les réseaux déclarés et couper les accès amont après préparation.

## Résultats

Le quiz classique va jusqu’à la clôture de la troisième question. Les trois confirmations serveur correspondent aux trois confirmations client, avec trois identifiants de question distincts. Aucune erreur ni troncature signalée ; pas de doublon observé dans ces traces. Il ne s’agit pas d’une nouvelle inspection indépendante de SQLite ni d’un test de redémarrage.

| Mesure Redmi | Effectif réussi | Médiane | Maximum |
|---|---:|---:|---:|
| Sonde avant le jeu | 4 / 4 | 20,9 ms | 27,9 ms |
| Sonde pendant le jeu | 7 / 7 | 31,5 ms | 211,3 ms |
| Envoi de réponse → confirmation | 3 / 3 | 96,3 ms | 99,7 ms |

Sur l’animateur Pixel : 20 sondes avant le jeu, médiane 20 ms, maximum 76 ms ; sept pendant, médiane 13 ms, maximum 19 ms. Aucun échec/refus de mesure. Une reconnexion du joueur d’environ 417 ms est enregistrée en phase clôturée, avec accès retrouvé.

Les effectifs sont petits, particulièrement pour les réponses et le p95 ; aucun seuil de qualité, comparaison LTE/Wi-Fi ou garantie d’équité n’en découle. Le pic à 211,3 ms est conservé comme observation, sans cause réseau ou appareil établie.

La 0.44 a été installée après cet essai pour actualiser le guide : ne pas attribuer ces résultats à cette version. Suite proposée : nouvel essai depuis l’adresse du point d’accès avec ressources prêtes, accès amont coupés et export de la collecte avant arrêt de l’hôte.
