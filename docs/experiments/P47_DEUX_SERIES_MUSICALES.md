# P47 — Deux quiz musicaux pour deux runs

30 novembre 2026. Version regroupée 0.38/web49 : le déploiement du rinçage global accepté en réponse à P46 est regroupé avec l’ajout demandé d’un second jeu de questions.

## Contenu

- Musique 1 — tous les âges : les cinq questions existantes, conservées.
- Musique 2 — encore un tour : cinq nouvelles questions autour de la guitare, de la pop, de Stromae, du classique et de la chanson française. Questions distinctes de la première série, quatre choix, 30 secondes et 1 000 points par question.
- Le choix se fait à la création de chaque nouvelle salle ; anciennes salles et scores inchangés. Le quiz technique reste disponible. Catalogues privés sur les hôtes Node/Android ; aucun JSON de corrections ajouté aux routes publiques.

## Copie de collecte et rinçage

La copie du journal animateur est désormais figée à la demande de collecte, associée à son identifiant et conservée séparément du journal vivant. Elle reste utilisée dans les exports locaux et les envois au serveur après un rinçage. Une copie est conservée dans sessionStorage si disponible, pour survivre à la recharge de l’onglet ; ce n’est pas un remplacement de l’export ou de l’archive durable. Les copies participant et serveur étaient déjà figées sur l’hôte.

Test navigateur : collecter, rincer globalement, recharger puis exporter conserve les traces animateur et joueur recueillies avant le rinçage. Les nouveaux événements restent journalisés après celui-ci. Les copies collectées sont volontairement distinctes des journaux que l’on vide.

## Validation et déploiement

92 tests automatisés réussis, avec contrôle des deux séries privées et absence de doublons de questions. Deuxième série jouée avec trois clients Chrome simulés : 5 000 points, reprise et collecte positives. Cache v49 vérifié ; APK 0.38 compilé après régénération des deux catalogues Android.

Version 0.38 déployée sur la Raspberry avec sauvegarde sources/configuration/SQLite dans work/family38-backup et redémarrage du service pour aligner le manifeste. Données de jeu et empreintes des archives inchangées au contrôle. Vérification publique finale positive : nettoyage global avec copie conservée, deuxième série à trois joueurs à 5 000 points, reprise et collecte exportée en 57 secondes dans cette mesure. Les sondes libèrent ensuite uniquement le mode laboratoire de leurs salles synthétiques, sans supprimer les salles ni les résultats.

Installation Pixel en attente de disponibilité ; Safari HTTP local et Samsung Internet restent à observer sur les appareils réels. Aucun changement de clé ou certificat.
