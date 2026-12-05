# P51 — Choisir le fonctionnement dans l’application Android

2 décembre 2026 — version 0.41, interface web52 et cache v52.

## Besoin et comportement

L’application doit porter le choix Serveur/Local, sans exiger d’ouvrir d’abord la maquette web ou de passer par l’écran de sondes.

- L’icône Kuikuiz ouvre directement `HostingActivity` : type de partie, mode Serveur/Local, puis quiz.
- Premier accès en mode Serveur Internet ; dernier mode utilisé mémorisé après ouverture du navigateur ou démarrage du service. Le lien applicatif historique ouvre explicitement le parcours Local.
- Serveur Internet : pas de sélecteur d’adresse ni de consigne de point d’accès ; ouverture du navigateur sur le serveur public, avec type de partie et quiz présélectionnés.
- Local : affichage des réglages réseau, démarrage du service Android puis ouverture de l’animation à son adresse locale. Aucun basculement automatique vers Internet.
- Les sondes, boutons HTTPS de laboratoire et préparation technique restent accessibles via « Diagnostic Android ».
- La maquette web ne contient plus le choix du fonctionnement ; elle crée la salle sur l’hôte de l’adresse ouverte. Le QR reprend cette origine.

Le choix du réseau local reste manuel si plusieurs adresses sont présentes : détection automatique du point d’accès et libellés grand public sont une évolution distincte. Aucune API Android supplémentaire ni solution iOS n’est introduite ici.

## Fichiers et limites

Le manifeste déplace l’entrée MAIN/LAUNCHER vers `HostingActivity`. `MainActivity` reste accessible pour les sondes et leurs scripts. Pendant le démarrage, les sélecteurs sont bloqués pour éviter qu’un changement de mode modifie la destination en cours. Aucun accès de partie n’est transféré entre origines.

`hosting.js` est réduit à la lecture des métadonnées de l’hôte et des paramètres non secrets. Une erreur de vérification garde la création désactivée. Le moteur, le protocole métier et SQLite ne changent pas.

## Validation

- 92 tests automatisés positifs ; moteur inchangé.
- Tests ciblés de contexte hôte positifs : absence de sélecteur web, paramètres natifs conservés, QR de l’origine ouverte et création bloquée si la vérification d’hôte échoue.
- Migration ancien cache v20 vers v52 positive, accès conservés.
- Parcours navigateur complet positif : trois questions, deux joueurs, pause/reprise, 3 000 points, recharge et nouvelle salle.
- APK compilé et installé sur Pixel 7 sans effacer les données. Résolution MAIN/LAUNCHER vers `HostingActivity` vérifiée.
- Écran initial Serveur Internet observé, sans adresses réseau ; bouton ouvrant l’animation Internet vérifié. Le serveur public est encore en 0.40 pendant cette recette.
- Passage à Local, sélection de `192.168.1.21` et démarrage positifs : Firefox ouvre le formulaire local sans second choix Serveur/Local ; `connection.json` confirme Android 0.41. Retour au lanceur : dernier mode Local retrouvé.

Le bouton Diagnostic ouvre également l’ancien écran de sondes, sans en démarrer une ; retour au lanceur vérifié.

## Publication autorisée

Accord explicite de l’utilisateur le 2 décembre. Sauvegarde privée `work/launcher41-backup`, déploiement 0.41 et redémarrage contrôlé positifs. Nombres de lignes des parties/joueurs/sessions/réponses et empreintes des archives conservés. Contrôle HTTPS public positif : version 0.41, formulaire sans `hosting-mode`, module de contexte sans transfert applicatif. Mise à jour de l’interface publique demandée sur le Pixel pour remplacer l’ancien cache.

Choix automatique du point d’accès, nouveau test entièrement sans Internet et adaptation iOS non réalisés par cette évolution.
