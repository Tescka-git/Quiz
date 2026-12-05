# P50 — Choisir Serveur ou Local à la création

30 novembre 2026 — version préparée 0.40, interface web51 et cache v51. Cette évolution évite de confondre le point d’accès réseau et l’hôte qui traite les réponses, distinction mise en évidence dans [P49](P49_ESSAIS_FAMILLE_5_TELEPHONES.md).

## Parcours

La création web présente Mode de la partie, Mode de fonctionnement, puis Choix du quiz.

- **Serveur Internet** : création sur le serveur de la page actuelle, sans déplacement du moteur.
- **Local** depuis la page distante : aucune salle distante créée ; ouverture de l’application Android installée par `kuikuiz://host`.
- L’application propose également « Animer une partie · Serveur ou Local » depuis son écran principal.
- En local, activer le point d’accès dans Android, actualiser les adresses et sélectionner celle du réseau des joueurs si plusieurs adresses sont disponibles. L’application ne choisit pas silencieusement le Wi-Fi amont. Loopback et interfaces mobiles usuelles sont exclus du sélecteur.
- L’application démarre l’hôte HTTP 8080/ws 8788 et attend son démarrage avant d’ouvrir l’animateur à cette adresse. Le quiz et les informations facultatives de laboratoire sont présélectionnés. Le dernier bouton « Créer une partie » crée alors la salle locale.
- Le QR et le lien joueurs reprennent cette origine locale et le code de la salle. Garder Internet actif ne transforme pas cette salle en salle Raspberry.

Le serveur HTTPS de laboratoire déjà actif doit être arrêté explicitement avant ce parcours HTTP. Aucune partie existante n’est migrée et aucun réglage réseau Android n’est modifié automatiquement.

## Séparation des adaptateurs

`apps/web/mock/hosting.js` assure le choix et le transfert navigateur ; `HostingActivity.java` gère les permissions, les adresses LAN, le lancement du service et l’ouverture du navigateur. Les règles du moteur, le protocole métier et SQLite restent inchangés. Le schéma applicatif n’accepte pas de destination arbitraire ni de jeton. L’activité exige une action utilisateur avant démarrage du service.

Les quiz embarqués restent disponibles sans téléchargement préalable. Le paquet hôte éventuellement déjà préparé conserve son comportement antérieur ; cette évolution n’ajoute pas de téléchargement automatique d’un quiz distant. Les préférences et accès navigateur restent séparés entre les origines Internet et locale.

## Vérifications

- 92 tests automatisés positifs : moteur, réseau, stockage, collecte et charge simulée à 30 joueurs.
- `node tooling/test-hosting-choice.mjs` positif : aucun POST de création distante au choix Local, création Serveur conservée, transfert du quiz et du laboratoire, QR reprenant l’origine locale simulée. Les métadonnées Android sont simulées dans ce test ; il ne valide pas le service Android.
- Parcours navigateur complet positif : trois questions, deux joueurs, pause/reprise, 3 000 points, recharge et nouvelle salle.
- Migration ancien cache v20 vers v51 positive, accès conservé.
- APK compilé avec succès, signature de développement existante conservée. Empreinte du moteur inchangée.

## Recette Pixel du 2 décembre

Version installée 0.40 vérifiée par ADB. L’ouverture du lien applicatif `kuikuiz://host?quiz=music2` affiche le lanceur natif avec Musique 2 présélectionné. Le bouton Continuer démarre le serveur et ouvre le navigateur par défaut, Firefox, à `http://192.168.1.21:8080/animateur`, sur le Wi-Fi habituel.

Création au toucher automatisé positive : salle Musique — encore un tour, état connecté et prêt à accueillir, lien joueur `http://192.168.1.21:8080/joueur?code=1256` et QR visibles. `connection.json` confirme Android 0.40 et préparation `local-http`. Ce résultat valide le passage lanceur natif → service Android → navigateur → salle locale ; l’invocation du lien depuis un bouton dans une page web reste distincte de son ouverture directe par Android.

Point d’accès ensuite activé par l’utilisateur, Wi-Fi habituel et données mobiles conservés. Le lanceur propose séparément `192.168.1.21 · wlan0` et `10.186.21.94 · wlan2`, avec sélection explicite requise. Choix de la seconde adresse, ouverture Firefox puis création de la salle locale 1257 positifs : lien joueur `http://10.186.21.94:8080/joueur?code=1257`, QR et état prêt à accueillir visibles. Internet n’a donc pas déplacé l’hébergement vers la Raspberry.

L’utilisateur confirme également l’affichage du quiz et l’état prêt à accueillir lors du premier parcours. Les 20 ressources effectivement servies par Android sur le Wi-Fi habituel ont été relues depuis le PC et leurs tailles/empreintes vérifiées.

Après connexion du Wi-Fi du PC au point d’accès, `connection.json` est accessible à `10.186.21.94:8080` et annonce Android 0.40. Un joueur Chrome PC rejoint et prépare ses ressources. La première tentative sur Musique 2 échoue dans le script de recette, qui cherche à tort un choix « Guitare » au lieu de « Six » ; elle ne constitue pas un échec du logiciel. Nouvelle salle 1258 sur le quiz classique : préparation du joueur, lancement par Firefox Pixel, question Mars, réponse et confirmation enregistrée positifs, aucune erreur JavaScript côté joueur. Les accès Internet sont restés actifs : cette recette prouve le chemin PC → point d’accès → serveur Android, pas l’isolement Internet.

## Publication autorisée du 2 décembre

L’utilisateur autorise explicitement la publication de la 0.40. Sauvegarde des sources et de SQLite dans le répertoire privé `work/hosting40-backup`, redémarrage contrôlé et contrôles positifs : version 0.40, nombres de lignes conservés et empreintes des archives inchangées. Vérification publique HTTPS positive pour `connection.json`, `hosting.js`, le formulaire de création et la révision web51.

Après mise à jour explicite de l’interface dans Firefox Pixel, formulaire public `https://jeu.ddns.net/animateur?new=1` vérifié : Serveur Internet par défaut, choix Local, puis bouton « Ouvrir l’hébergement Android ». Un toucher ouvre effectivement `fr.kuikuiz.probe/.HostingActivity`, avec les champs du lanceur natif attendus. Le lien applicatif n’est donc plus seulement testé par ADB ; son invocation depuis le navigateur public est positive sur Firefox Pixel. Les autres navigateurs animateur restent à recetter pour cette invocation.

Recette isolée à compléter. Le parcours Safari/Samsung Internet HTTP isolé reste distinct des essais publics P49. Le service local est laissé actif ; aucun accès amont n’a été coupé pour cette séance.
