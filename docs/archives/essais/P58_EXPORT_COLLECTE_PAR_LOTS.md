# P58 — Export local de collecte par lots

2 décembre 2026 — Kuikuiz 0.45, interface web55, cache v55.

## Problème et modification

[P57](P57_PIXEL_REDMI_SANS_INTERNET.md) relève une lenteur de l’export local : une lecture réseau et une pause de 70 ms par événement. Pour ses 37 événements serveur et 40 événements joueur, les seules pauses imposaient 5,39 s ; la durée réelle totale n’a pas été mesurée.

Les lectures `logs-server-read` et `logs-read` acceptent désormais un `count` optionnel de 1 à 20. Le résumé annonce `readBatchSize: 20` ; sans cette capacité, le navigateur conserve la lecture unitaire historique. Les anciens clients restent utilisables sur le nouvel hôte. Aucun changement de format du fichier exporté.

Le protocole pur partagé contrôle les droits animateur, l’identité de collecte, les index et la taille du lot. Les lectures serveur restent sur la photographie figée ; un journal participant reste inaccessible avant réception complète. L’interface corrèle chaque réponse à sa collecte, son index et son participant, vérifie le nombre d’événements et leur salle, et interrompt l’export en cas de réponse incomplète. Une seule lecture en vol ; pause conservée entre lots pour respecter le quota de messages ; progression par nombre d’événements lus.

Pour la collecte de P57, quatre lectures remplacent 77 lectures, soit 280 ms de pauses plutôt que 5 390 ms. Il s’agit du coût calculé des pauses, pas d’une mesure comparative de durée totale. L’envoi des journaux des participants vers l’hôte n’est pas modifié ; les confirmations métier et le moteur ne changent pas.

## Vérifications

- 98 tests automatisés positifs : bornes, lots complets et dernier lot partiel, ordre sans perte ni doublon, collecte périmée, droits, refus des journaux incomplets et compatibilité unitaire ; règles métier et persistance également vérifiées.
- Parcours navigateur Node local : 46 événements lus en quatre requêtes, export téléchargé en 482 ms. Événements serveur, journaux animateur/participants et mesures identiques à l’archive serveur de la même collecte.
- Parcours navigateur sur la Raspberry publiée : 46 événements, quatre lectures, 555 ms.
- Parcours navigateur sur le Pixel hôte Android : 47 événements, quatre lectures, 1 061 ms ; sonde avant/pendant, réponse confirmée, collecte et téléchargement positifs.
- Migration explicite d’un ancien cache v20 vers v55 positive, accès à la partie conservé.
- Préparation des ressources et compilation Android positives ; moteur commun inchangé, empreinte `0bf772f90d20bb846f8b00981a52a5817bb477ffa08fe08a3de84758b3390f10`.

Durées relevées entre clic d’export et lecture du téléchargement par Playwright, avec deux clients Chrome PC. Les trois parcours ont leurs propres collectes : ces chiffres ne constituent pas une comparaison de performance entre plateformes. L’essai Android d’optimisation conserve le réseau habituel ; il ne remplace pas l’essai manuel isolé de P57. La latence physique de Safari, Redmi et du point d’accès n’est pas mesurée par ces clients PC.

## Installation et déploiement

APK 0.45 installé sur le Pixel sans effacer les données. Raspberry mise à jour sous l’autorisation permanente du laboratoire : sauvegarde `work/export45-backup`, contrôle après redémarrage, nombres de lignes et empreintes des archives préexistantes inchangés avant/après déploiement. Aucun secret ou réglage réseau modifié. Les parcours automatisés ultérieurs créent leurs propres salles de test.

La mesure manuelle de l’export sur le navigateur du téléphone, en isolement complet, reste à faire lors d’un prochain essai utile. Les pics de latence de P57 restent à reproduire ; cette optimisation des journaux ne prétend pas les corriger.
