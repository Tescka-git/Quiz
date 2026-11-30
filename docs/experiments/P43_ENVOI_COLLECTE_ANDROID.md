# P43 — Envoi de la collecte Android vers le serveur

29 novembre 2026. Fonction demandée après P42 : conserver la collecte locale et profiter d’Internet pour l’archiver sur la Raspberry.

## Chemin retenu

```mermaid
sequenceDiagram
  participant A as Animateur navigateur
  participant P as Pixel hôte
  participant R as Raspberry HTTPS
  A->>P: Demander la collecte (ws local)
  Note over P: Journaux participants reçus en mémoire
  A->>P: Enregistrer sur le serveur (accès animateur)
  P->>P: Vérifier origine, droits, salle et collecte ; figer et filtrer
  P->>R: HTTPS POST /api/collections/import, clé dédiée
  R->>R: Authentifier, filtrer, borner et synchroniser l’archive privée
  R-->>P: Confirmation et nom généré
  P-->>A: Enregistrement confirmé
```

La clé ne passe jamais par le navigateur ni par le moteur. L’interface garde l’export local existant ; le bouton serveur est annoncé uniquement si l’application possède sa configuration privée. Le destinataire de cet essai est fixé à https://jeu.ddns.net. L’envoi est explicite, sans transfert continu ni nouvel essai automatique.

## Protection et limites

- Route Android : origine locale exacte, accès animateur valide pour la salle, collecte active et identifiant concordant. Requête limitée à 160 Kio. Le Pixel construit les journaux participants et serveur depuis son état, sans faire confiance à ceux fournis par le navigateur. Le réseau distant est exécuté hors du worker du moteur/SQLite.
- Configuration Android : files/collection-upload.json dans le stockage privé, clé dédiée de 32 octets hexadécimaux ; aucune clé dans les sources, assets, connection.json ou journaux. Les sauvegardes Android sont déjà désactivées pour l’application. Ce provisionnement d’essai n’est pas un mécanisme d’enrôlement de production.
- Route Node désactivée par défaut. Activation par collectionImportKeyHash (SHA-256 de la clé) et archiveDirectory ; authentification à comparaison constante, requêtes avec Origin refusées, aucune ouverture CORS.
- JSON schéma 2, une salle, trente participants au maximum, 300 événements et 128 Kio par journal après filtrage, requête au plus 5 Mio. Réutilisation du filtre commun de diagnostic ; champs non autorisés retirés. La clé autorise le dépôt de diagnostics, pas le pilotage des parties ; ces diagnostics ne constituent pas une preuve authentifiée des actions métier.
- Réutilisation de l’archivage privé existant : noms générés, 100 fichiers/64 Mio, 5 Mio par fichier, synchronisation avant accusé et dédoublonnage par contenu. Aucun écrasement ni suppression automatique.
- HTTPS utilise la confiance système et refuse les redirections. Délais de connexion et lecture bornés. Un échec distant ne confirme rien et conserve la collecte sur l’hôte. Après retour d’Internet, l’animateur peut relancer l’envoi tant que la collecte et le service sont toujours actifs ; aucune file durable après arrêt Android n’est ajoutée. Exporter localement reste recommandé avant arrêt.

## Validation et activation

86 tests Node réussis, dont accès absent/incorrect, origine navigateur refusée, volumes, filtrage et dédoublonnage de l’import. Migration cache v42 positive. APK 0.32 de la dernière révision compilé avec succès et installé par adb install -r sans désinstallation ; versionCode 32 confirmé. Clé ensuite provisionnée et récepteur activé avec accord explicite ; recette en ligne positive ci-dessous.

Activation autorisée explicitement par l’utilisateur, y compris clé, installation privée et redémarrage. Procédure appliquée conformément à AGENTS.md : sauvegarder les fichiers/configuration existants, déployer uniquement le serveur d’import et son raccordement, ajouter l’empreinte de clé à la configuration HTTPS existante puis redémarrer proprement son processus. Aucun changement de certificat, DNS, Livebox, règles métier ou base de réponses prévu. Provisionner la clé dans le stockage privé du Pixel par ADB sans l’afficher.

Recette attendue après activation : envoi Android en ligne et vérification du fichier privé, nouvel envoi identique sans doublon, collecte avec données mobiles et Wi-Fi habituel du Pixel coupés, échec distant explicite, export local positif, retour Internet et envoi de la même collecte. Le PC peut conserver son Ethernet pour l’assistance ; les états du téléphone et la route locale doivent être consignés séparément.

## Activation et recette en ligne réalisées

- Sauvegarde privée before-collection-import-p43.tar sur la Raspberry ; trois fichiers du récepteur/raccordement déployés. Service HTTPS redémarré après contrôle de son identité, sans modification des certificats, du DNS ou de la Livebox. Nombres de salles, joueurs, sessions et réponses strictement conservés au contrôle.
- Une clé dédiée est conservée sous .tools/collection-upload (ignoré par Git) et dans le stockage privé du Pixel ; seule son empreinte est configurée sur le serveur. Provisionnement vérifié sans affichage de la clé. Aucun secret dans les journaux ou connection.json.
- Le 29 novembre à 20:36 UTC, sonde Chrome PC visant http://192.168.1.21:8080 : quiz complet, reprise à 3 000 points, collecte, export local, puis deux appels à « Enregistrer la collecte sur le serveur » positifs. Le second renvoie le même nom et duplicate=true.
- Fichier reçu vérifié directement par SSH dans le répertoire privé : schéma 2, source android-upload, permissions 600, deux événements serveur, 45 événements animateur et 43 événements du participant reçu. Champs secrets testés absents. Le navigateur ne connaît ni la clé de dépôt ni les accès SSH.
- Ceci est une recette en ligne via le Wi-Fi habituel du Pixel. La collecte isolée et le transfert après retour d’Internet restent à effectuer au toucher.

## Recette isolée et lisibilité du résultat

L’utilisateur confirme la collecte du Redmi et le téléchargement local après coupure demandée du Wi-Fi habituel et des données mobiles du Pixel, point d’accès conservé. Lors de l’envoi distant, aucune réussite n’est annoncée, mais le message observé est trop fugace pour identifier l’erreur. Ne pas considérer cette observation comme une validation de l’affichage d’échec ni comme un relevé HTTP de refus.

Correction préparée pour 0.33/web43 : accusé d’envoi dans une zone dédiée sous le bouton serveur, persistante jusqu’à une nouvelle action d’envoi ou un changement de salle/collecte, mise en vue après résultat et présentation distincte de l’export local. Échec explicite « Envoi non confirmé », collecte conservée et indication de vérifier Internet puis réessayer. Aucun délai d’effacement automatique.

La sonde tooling/test-collection-notice.mjs injecte un HTTP 503 sur écran 390×844 : message d’erreur entièrement dans la vue, texte conservé après plusieurs publications d’état et après fermeture/réouverture du journal. Ce test ne reproduit pas exactement le navigateur physique du Pixel. La version 0.32 reste active sur le téléphone pour préserver la collecte ; avant installation de la correction, vérifier l’envoi de cette même collecte après retour d’Internet.

### Retour d’Internet et sauvegarde de la collecte courante

L’utilisateur confirme l’enregistrement sur serveur après réactivation du Wi-Fi habituel, sans nouvelle collecte demandée. Vérification SSH positive : nouvelle archive source android-upload reçue le 29 novembre à 20:42:43 UTC, schéma 2, deux événements serveur, 19 événements animateur et neuf événements du participant reçu. Champs secrets testés absents. Le parcours collecte/export locaux pendant la coupure puis envoi au retour d’Internet est donc déclaré positif et corroboré par le fichier distant ; les états d’accès amont pendant la coupure restent ceux rapportés par l’utilisateur. La lisibilité de l’échec sur appareil physique demeure à recetter en 0.33.

Après cette sauvegarde vérifiée, installation adb install -r de 0.33-archive-notice-experiment réussie ; versionCode 33 confirmé, sans désinstallation. Le récepteur Raspberry reste inchangé ; cette correction concerne l’interface embarquée Android.

## Présentation simplifiée des versions

À la demande de l’utilisateur, 0.34 affiche « Kuikuiz 0.34 » dans le diagnostic et regroupe sous « Détails techniques » l’interface web44, le cache attendu v44, le cache actif interrogé et la version de l’hôte lorsqu’elle est communiquée. Les journaux conservent la révision web. L’application Android annonce sa version installée dans connection.json ; l’adaptateur Node annonce celle de son code, sans prétendre mettre à jour le déploiement Raspberry existant.

Migration d’un ancien cache v20 vers v44 positive, accès mémorisé conservé ; l’ancien worker sans réponse de version est affiché comme non identifié, distinct du cache attendu v44. Pas de nouvelle recette de jeu nécessaire pour ce libellé ; vérification de l’APK et du diagnostic HTTP à consigner après installation.

APK 0.34 compilé et installé sans désinstallation, versionCode 34/versionName 0.34 confirmés. HTTP redémarré. Vérification Chrome PC sur l’hôte Pixel : libellé « Kuikuiz 0.34 », détails repliés, hôte annoncé Android 0.34, archivage toujours disponible, cache attendu v44 et absence de worker actif en HTTP correctement distingués. Le journal serveur utilise désormais la version réelle de l’hôte au lieu de la constante historique 0.29. Aucun nouveau déploiement sur la Raspberry pour ce changement d’interface.

### Confirmation physique du message d’échec

Sur la salle déjà ouverte, l’utilisateur confirme le parcours demandé : collecte avec le Redmi, accès amont du Pixel coupés et tentative d’enregistrement sur serveur. Le message « Envoi non confirmé » reste lisible sous le bouton ; recette positive déclarée sur 0.34. Un compteur de 93 événements est observé. Ce nombre inclut les événements techniques ; aucune analyse détaillée de cette dernière collecte n’a encore été faite et aucun diagnostic de bruit excessif n’est établi.
