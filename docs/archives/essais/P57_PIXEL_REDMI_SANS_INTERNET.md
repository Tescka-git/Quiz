# P57 — Pixel/Redmi sans Internet et collecte

2 décembre 2026 — hôte et interfaces 0.44/web54. Archive centrale privée `collection-ef85d9cc5aa76d8cc398b003.json`, enregistrée à 21:16:23 heure de Paris ; source `android-upload`.

## Conditions et déroulement

Le Pixel ouvre l’animation à `http://10.186.21.94:8080`, adresse de son point d’accès. Le Redmi rejoint ce réseau et la salle ; le réseau déclaré est renseigné comme `hotspot` sur les deux appareils. L’utilisateur confirme ensuite la coupure du Wi-Fi habituel et des données mobiles du Pixel, ainsi que des données mobiles du Redmi, en gardant le point d’accès et le serveur actifs.

Le quiz classique est joué jusqu’à la fin. L’utilisateur indique 1 000 points, avec des mauvaises réponses volontaires, sans alerte. Collecte et export local déclarés réussis avant retour d’Internet. Les données mobiles du Pixel sont ensuite réactivées, sans refaire la collecte, pour l’enregistrer sur la Raspberry.

La lecture de l’archive confirme Android 17/Kuikuiz 0.44, autorité WebSocket `10.186.21.94:8788`, journal du joueur reçu, trois confirmations serveur et trois confirmations client sur les trois questions distinctes. Pas de doublon, erreur, reconnexion ou troncature observés dans ces traces. Le score et les coupures réseau proviennent du compte rendu utilisateur ; les journaux ne constituent pas une capture indépendante des interfaces réseau ni une nouvelle inspection de SQLite après panne.

## Mesures Redmi

Groupes déclarés `hotspot` uniquement : les groupes initiaux `unknown`, antérieurs à la saisie du réseau, ne sont pas mélangés.

| Mesure | Réussies / tentées | Médiane | Maximum |
|---|---:|---:|---:|
| Sonde avant le jeu | 20 / 20 | 70,65 ms | 196,2 ms |
| Sonde pendant le jeu | 3 / 3 | 48,5 ms | 1 233 ms |
| Envoi de réponse → confirmation | 3 / 3 | 168,1 ms | 876,2 ms |

Les sondes avant jeu peuvent chevaucher la préparation et la coupure des accès amont ; elles ne sont pas toutes identifiées comme postérieures à la coupure. Les mesures pendant le jeu correspondent au parcours déclaré isolé. Trois échantillons ne permettent pas d’établir une distribution stable ou de diagnostiquer la cause des maxima. Aucun objectif chiffré ni garantie d’équité fixé.

Le parcours Pixel hôte/Redmi joueur est positif dans ces conditions déclarées, avec distribution locale, réponses, collecte locale puis archivage après retour d’Internet. Ce résultat ne valide pas les autres navigateurs ou l’hébergement iOS.

## Lenteur de l’export local

L’utilisateur trouve « Enregistrer la collecte localement » nettement plus lent que l’enregistrement sur le serveur. Dans `collection.js`, l’export local lit chaque événement serveur puis joueur par RPC séquentiel, avec une pause de 70 ms avant chacun. L’archive contient 37 événements serveur et 40 joueur : plancher de pauses d’environ 5 390 ms, auquel s’ajoutent les échanges réseau et le traitement. Le journal animateur est déjà disponible localement.

L’archivage Android récupère directement les journaux assemblés dans l’hôte, puis effectue l’envoi HTTP au récepteur central. Les deux chemins ne réalisent donc pas le même travail. La durée exacte de l’export local n’est pas présente dans la copie animateur figée avant export ; ne pas présenter le plancher calculé comme une mesure de sa durée totale.

Amélioration identifiée : lecture par petits lots bornés, tout en conservant droits animateur, corrélation de collecte, limites de volume et progression. Ne pas supprimer simplement la pause : elle protège le quota existant de messages par connexion. Cette optimisation n’est pas implémentée dans P57.
