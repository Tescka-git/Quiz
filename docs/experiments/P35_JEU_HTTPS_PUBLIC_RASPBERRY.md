# P35 — Jeu complet accessible sur Internet

29 novembre 2026. Déploiement explicitement demandé par l’utilisateur après P34. Le jeu remplace la sonde sur **https://jeu.ddns.net** ; aucun nouveau port public ni nouvelle autorité de confiance.

## Montage et séparation

Livebox TCP 443 → Quizcotte 192.168.1.34:8444. Certificat public Let’s Encrypt existant conservé ; HTTP-01 sur 8081 et règle publique 80 inchangés. Même dossier distant privé que P34, avec une base distincte data/public-game.sqlite. Aucune base PC, Pixel ou ancienne Raspberry copiée. Moteurs quiz et buzzer identiques aux artefacts validés, empreintes vérifiées sur la Raspberry.

Le PC peut animer sur /animateur ; un téléphone peut participer sur /joueur par Internet mobile ou Wi-Fi. Ce parcours ne dépend plus d’une installation de certificat de laboratoire. Il ne démontre pas le mode local sans Internet ni la distribution depuis Android.

## Profil public d’essai

**Plafond de salles corrigé après essais répétés :** douze salles conservées constatées sur la Raspberry lors de l’échec de création signalé par l’utilisateur. Le plafond initial de douze était atteint, sans panne du serveur. Option publicRoomLimit ajoutée (défaut douze, entier de 1 à 1 000), configurée à cent sur cette installation ; aucune salle ou archive supprimée. Limite de création rapprochée conservée séparément. Réponses distinctes : 409 room-limit pour le plafond, 429 create-rate-limit pour le délai ; interface web35 avec message explicite. « Créer une nouvelle partie » conserve désormais l’ancien accès jusqu’à l’obtention du nouveau. Tests ciblés du quota, de la conservation des salles, de l’erreur navigateur et de l’accès conservé positifs ; migration vers web35 positive. Configuration et douze salles préservées vérifiées après déploiement.

**Évolution autorisée le 29 novembre : collecte des journaux sur Internet.** À la demande de l’utilisateur pour les essais terrain, configuration distante allowPublicCollection=true et web31 déployés. Le refus global de collecte décrit dans le jalon initial ci-dessous est remplacé, sur cette installation d’essai uniquement, par une autorisation de configuration ; le profil public par défaut conserve son refus.

Chaque salle doit être activée par son animateur depuis Diagnostic → Journal / exporter → « Activer la collecte des journaux pour cette salle ». La demande reste manuelle, les participants connectés répondent automatiquement ; pas de collecte continue. Les droits d’activation, demande, lecture et export sont vérifiés côté serveur. Les limites existantes restent appliquées : quatre salles de collecte actives, trente joueurs par collecte, trois cents événements et 128 Kio au plus par journal participant ; contenu filtré. L’export groupé comprend animateur, participants, contexte d’essai et journal serveur ; participants absents et transferts incomplets restent identifiés.

Valider avec les appareils physiques avant les essais terrain : mettre à jour les interfaces, activer avant le quiz, remplir la fiche d’essai, collecter en salle d’attente/pause ou après question, vérifier les réceptions puis télécharger le JSON groupé. Garder les onglets participants disponibles au premier plan pendant la collecte. Exporter avant arrêt/redémarrage de la Raspberry ou désactivation : les collectes sont en mémoire et une nouvelle demande remplace la précédente. Export individuel disponible en secours. Aucun effacement des réponses SQLite.

Validation : 80 tests réussis, dont nouveau scénario public d’activation, transfert confirmé et refus des actions du joueur ; profil public sans option toujours refusé. Migration navigateur vers web31/cache v31 positive avec accès conservés. Recette physique publique de collecte restante.

Le paramètre publicOrigin de l’adaptateur Node impose le Host canonique et l’origine des commandes HTTP et WebSocket. Les salles publiques reçoivent un code numérique aléatoire à six chiffres ; le formulaire accepte désormais quatre, six ou huit caractères selon le montage. Les jetons animateur/joueur restent distincts et leurs empreintes sont conservées en SQLite.

Bornes défensives de cet essai : douze salles conservées au total dans cette base, création espacée de deux secondes, trente inscriptions par salle, soixante-quatre WebSockets et quatre-vingts connexions HTTP. Ces bornes ne sont ni des mesures de capacité ni des objectifs de performance. Pas de purge automatique des réponses ; un essai qui atteint le quota exige une intervention explicite plutôt qu’une suppression de données. Codes et salles ne constituent pas des comptes ni une protection complète contre un abus Internet. Ne pas diffuser largement ce prototype avant de compléter admission, quotas et exploitation.

La collecte groupée laboratoire est refusée côté serveur, y compris si un client demande son activation. Le journal local reste disponible. Pas d’exposition des bases, clés privées, paquets hôte réservés ou répertoires du dépôt.

## Code et exploitation

- apps/server-node/mock-server.mjs et mock-rooms.mjs : profil public optionnel, sans modifier les règles métier.
- tooling/serve-public-game.mjs : TLS public, base privée, recharge SIGHUP, arrêt propre.
- experiments/public-https/start-probe.sh et reload-probe.sh : sélection contrôlée de l’entrée par https-entry.path ; HTTP-01 continue d’utiliser la sonde ACME.
- tooling/test-live-quiz.mjs : KUIKUIZ_PUBLIC_TLS=1 utilise les autorités TLS standard et le format public de code ; aucun contournement TLS.

Cron P34 réutilisé pour le démarrage et le renouvellement. Hook de recharge testé après bascule : « Certificat rechargé ». Le redémarrage réel de la Raspberry avec cette nouvelle entrée reste à recetter, contrairement à la reprise de la sonde déjà validée.

Retour à la sonde : prendre le verrou start.lock, vérifier PID/commande/dossier du serveur jeu et l’arrêter, restaurer https-config-p34.backup.json en https-config.json et sélectionner tooling/public-https-probe.mjs dans https-entry.path ; relâcher le verrou puis lancer start-probe.sh. Ne pas effacer la base. Les sauvegardes privées des anciens scripts sont aussi conservées. Pour supprimer toute exposition, suivre l’arrêt durable P34 (bloc cron et règles NAT/PAT).

## Validations

- Suite automatisée : 79 tests réussis, dont profil public et 90 réponses confirmées pour trente joueurs simulés.
- Le délai de deux secondes du harnais de charge expirait avant la fin du fan-out/traitement disque ; budget d’attente porté à quinze secondes uniquement pour ce scénario. Assertions de score, confirmations et nombre de lignes SQLite conservées. Ce changement ne fixe ni seuil produit ni garantie de latence ; coût et optimisation du fan-out restent à étudier.
- Parcours navigateur local : trois questions, deux joueurs, pause/reprise, recharge, nouvelle partie positifs.
- Précontrôle privé sur 8445 avec certificat public et nom vérifié, puis bascule sur 8444. Processus de précontrôle arrêté.
- Quiz automatisé via https://jeu.ddns.net avec TLS standard : droits, masquage des corrections avant clôture, confirmations, doublons, reconnexion et score de 3 000 points positifs. Rapport ignoré artifacts/mock-preview/live-public-rpi.json. Confirmations observées environ 84, 92 et 249 ms sur un essai PC ; aucune garantie.
- Test spécifique du profil public : Host incorrect refusé, origine incorrecte refusée, code à six chiffres, limitation de création et collecte laboratoire refusée.
- Parcours Chrome automatisé sur l’adresse publique, vérifications TLS normales : trois questions, deux joueurs, 3 000 points, pause/reprise, podium, recharge, nouvelle salle et export individuel du journal positifs. Rapport artifacts/mock-preview/browser-report.json. Le scénario de collecte laboratoire a été remplacé, dans ce profil uniquement, par la vérification de son refus ; la première exécution s’arrêtait sur ce contrôle volontairement indisponible.

## Recette manuelle multi-appareils — 29 novembre 2026

### Accueil et accès sauvegardés

Ajustement suivant web34 : l’instruction joueur « Vous êtes inscrit… » est masquée tant que la préparation des ressources n’est pas prête, y compris en mode Buzzer. Les libellés prêts des deux rôles sont agrandis (22 à 28 px selon l’écran), avec retour à la taille normale pendant le chargement. Vérifications ajoutées au parcours navigateur : instruction masquée pendant une préparation échouée, visible une fois prêt et libellé prêt agrandi. Parcours complet et migration de cache positifs ; web34/cache v34 déployés avec sauvegarde des ressources et conservation des archives privées.

Ajustement web33 demandé : la reprise utilise désormais la même carte de navigation entière que les deux autres actions d’accueil. Structure dans un template de index.html, remplissage et vérification serveur dans app.js ; plus de lien imbriqué dans un bloc non cliquable. Toute la carte devient un lien natif après validation, utilisable au clic et au clavier ; attente/échec sans destination active. Les styles partagent entry-card. Tests ciblés de reprise animateur par clic sur le titre, joueur au clavier, nouvelle partie distincte, panne réseau et migration de cache positifs ; déployé avec sauvegarde. Archives privées conservées lors du redémarrage du processus.

Réorganisation suivante demandée, préparée localement en web30 sans redémarrer la Raspberry pendant la recette de coupure : Diagnostic présente versions, boutons mise à jour/cache/journal, puis disponibilité hors ligne, provenance du quiz, préparation technique et état de l’hôte. Salle d’attente simplifiée : indicateur de chargement puis « Prêt à accueillir les joueurs » ou « Prêt à jouer », sans illustration de préparation ; compteur de joueurs prêts, code et emplacement QR conservés côté animateur. Nouvelle tentative de chargement disponible seulement en cas d’échec. Parcours navigateur complet positif avec vérification des deux libellés et de l’absence d’illustration ; migration depuis v20 vers v30 positive. Après confirmation de la fin de la recette réseau, web30/cache v30 déployés avec sauvegarde des ressources précédentes ; données conservées. Recette physique des nouveaux libellés restante.

À la demande de l’utilisateur, v29 supprime le deuxième clic de confirmation : ouvrir /mise-a-jour lance immédiatement l’installation puis revient automatiquement à l’accueil après vérification de la version active. Le clic initial dans Diagnostic reste l’action explicite. En cas d’échec, rester sur la page avec message et bouton de nouvelle tentative ; aucun effacement des accès. Test navigateur depuis cache v20 et depuis le bouton Diagnostic positif, retour automatique et accès conservé. Déployé avec sauvegarde ; interface web29/cache v29.

Recette physique v27 confirmée positive par l’utilisateur. Ajustements suivants v28 demandés et déployés : « Mettre à jour l’interface » devient un bouton de Diagnostic, identique aux autres actions ; suppression du titre extérieur redondant de reprise, carte intitulée « Retrouver une partie » côté joueur et « Retrouver votre partie » côté animateur. Tests de migration, navigation du bouton et reprise des deux rôles positifs. Cache et interface web28 ; données conservées.

Cause établie du faux indicateur de version : index.html affichait en dur « Interface 0.29-experiment · cache v20 », indépendamment des octets chargés et du worker actif. Les précédentes conclusions de cache obsolète fondées uniquement sur ce texte ne sont pas démontrées. Le succès de la mise à jour était compatible avec cet ancien libellé ; le diagnostic initial était incomplet.

Correction v27 : version d’interface tirée des métadonnées du module diagnostic chargé, version du cache demandée au worker qui contrôle la page par MessageChannel. Absence de worker et absence de réponse sont affichées explicitement, sans prétendre connaître une version. Lien permanent « Mettre à jour l’interface » dans Diagnostic vers /mise-a-jour. Recette de migration depuis v20 positive avec contrôle des deux libellés visibles, lien permanent et accès local conservé ; ressources déployées avec sauvegarde. Version attendue : 0.29-experiment-web27, cache actif kuikuiz-mock-shell-v27.

Blocage de mise à jour signalé sur les deux téléphones : ancienne interface 0.29-experiment/cache v20 malgré fermeture/réouverture. Cause exacte sur appareils non établie. Sur navigateur PC neuf, installation du cache v25 positive après une attente plus longue que les quelques secondes initialement conseillées ; cela n’explique pas à lui seul les appareils restés sur v20.

Récupération explicite ajoutée : /mise-a-jour et /update.js sont hors de la liste du cache des écrans et accessibles depuis l’ancien worker. Bouton d’installation : vérification réseau du worker, attente d’installation, activation immédiate uniquement sur demande explicite, puis contrôle de version par MessageChannel avant d’annoncer le succès. Aucun effacement de localStorage ni de données serveur. Les autres onglets peuvent nécessiter une recharge. En cas d’échec, accès conservés et possibilité de réessayer. Cache et diagnostic v26 synchronisés ; version 0.29-experiment-web26. Recette tooling/test-update-browser.mjs positive : ancien worker/cache v20 réellement actif, migration v26 après clic et marqueur d’accès local conservé. Déployé avec sauvegarde ; validation physique restante.

Retour utilisateur : reprise joueur visible sur iPhone ; sur Pixel, seuls les anciens libellés « J’anime la partie » / « Je participe » apparaissent, sans bloc animateur. Ancienne interface encore utilisée ou accès local absent à distinguer ; aucune perte d’accès établie. Consigne : fermer tous les onglets du site et rouvrir sans effacer les données, puis vérifier la version et l’accès direct /animateur si nécessaire. Le service worker attend volontairement la fermeture des anciens clients avant activation.

Accueil réorganisé à la demande en blocs verticaux : retrouver une partie lorsqu’un accès existe, « J’anime la partie », « Rejoindre une nouvelle partie ». Cache v25 et version de diagnostic 0.29-experiment-web25. Recette ciblée des accès animateur/joueur toujours positive ; ressources déployées avec sauvegarde, recette physique restante.

Évolution web : l’accueil recherche séparément les accès animateur et joueur sauvegardés. Pour chacun, une connexion WebSocket temporaire demande une authentification au serveur, sans nouvelle inscription ni préparation. Le lien « Reprendre ma partie » ou « Reprendre l’animation » n’est affiché qu’après un état serveur valide ; une partie terminée propose « Revoir les résultats ». Aucun jeton dans les liens.

Si le serveur ne répond pas, l’accès reste conservé et une vérification peut être relancée. Un refus explicite d’accès est distingué d’une panne réseau. Avec un accès sauvegardé, les actions de création ou de nouvelle inscription sont libellées « Créer une autre partie » / « Rejoindre une autre partie ». Le paramètre new=1 est supprimé de l’adresse après enregistrement des nouveaux accès, pour les deux rôles ; il ne supprime pas les anciens accès simplement à l’ouverture du formulaire.

Recette ciblée tooling/test-saved-game-browser.mjs positive : accueil sans accès, reprises animateur et joueur après confirmation serveur, création explicite sans suppression immédiate, panne réseau et nouvel essai, accès invalide signalé. Parcours navigateur complet positif (trois questions, deux joueurs, pause/reprise, rechargement et nouvelle partie). Cache web v24 déployé sur la Raspberry avec sauvegarde des ressources précédentes ; recette physique de cet accueil restante.

L’utilisateur crée la partie depuis le navigateur du Pixel (animateur), avec la Raspberry comme hôte technique sur l’accès public. Trois joueurs rejoignent depuis le PC, l’iPhone et le Redmi. Après la consigne de jouer les trois questions (Mars, Pacifique, Six), vérifier les 3 000 points et afficher le podium depuis le Pixel, l’utilisateur confirme : « Tout s’est bien passé ». Parcours manuel déclaré positif, sans relevé indépendant des scores ou des délais.

L’iPhone utilisé est l’iPhone 15 Pro sous iOS 26.6.2 déclaré, Safari, déjà testé en données mobiles uniquement dans P34. Le maintien de ce réseau était demandé pour le quiz mais n’a pas été reconfirmé séparément après celui-ci. Les versions des autres navigateurs ne sont pas relevées pour cette recette. Stabilité réseau de la Raspberry toujours à surveiller après les deux incidents.

### Reprise Safari après le quiz

Essai final de verrouillage iPhone déclaré positif par l’utilisateur après les autres manipulations. Durée exacte et instant du verrouillage non identifiables indépendamment dans l’archive reçue ; ne pas présenter les événements comme une mesure de suspension/reconnexion.

Anomalie signalée après saisie d’un code inconnu : message de connexion interrompue au lieu de partie inexistante. Web37 précise le refus « Cette partie n’existe pas. Vérifiez le code et réessayez. » et exclut les fermetures/erreurs de socket volontaires après refus des alertes réseau. Nouvelle tentative possible sans recharge. Test navigateur ciblé positif : message conservé après fermeture et délai, panne réseau distincte, correction du code et inscription réussie ; reprise des accès et migration de cache vérifiées avant publication.

Trois essais manuels supplémentaires confirmés positifs par l’utilisateur sur le classement final :

- Rechargement Safari : même partie, 3 000 points et statut connecté, sans ressaisir code ni pseudo.
- Passage dans une autre application pendant environ trente secondes selon la consigne, sans verrouillage, puis retour dans Safari : statut connecté et 3 000 points conservés.
- Coupure des données mobiles pendant environ dix secondes selon la consigne, Wi-Fi maintenu coupé, puis réactivation et retour sans rechargement : reconnexion, 3 000 points et accès conservés.

Durées de coupure et de reconnexion non mesurées indépendamment. Ces essais portent sur une partie terminée ; coupure pendant une question ou un envoi de réponse, verrouillage/veille et préparation hors ligne sur iPhone restent à tester séparément.

### Reconnexion pendant une question en pause

Essai manuel supplémentaire de coupure après sélection de Mars : retour réseau avec réponse et 1 000 points conservés confirmé. L’utilisateur n’a pas pu déterminer s’il avait coupé avant l’envoi ou sa confirmation ; ne pas présenter cet essai comme une perte de connexion pendant un envoi. Injection de panne automatisée à prévoir pour contrôler précisément cette fenêtre.

Rendu de pause joueur confirmé satisfaisant par l’utilisateur. À sa demande, floutage étendu aux choix de l’animateur pour la projection ; question toujours lisible, floutage retiré à la reprise. Contrôle navigateur ciblé des deux rôles positif, correction déployée. Cache v23 synchronisé entre le service worker et son diagnostic (ce dernier référençait encore v20).

Fermeture/réouverture des onglets : reprise de la partie confirmée avec /animateur et /joueur sans ?new=1. Ce paramètre demande intentionnellement une nouvelle inscription. Évolution d’accueil à préparer, non implémentée ici : distinguer « Reprendre ma partie » de « Rejoindre une autre partie ». La présence d’un accès local est un indice ; existence et validité de l’accès doivent être confirmées par le serveur. En cas d’indisponibilité réseau, ne pas assimiler absence de réponse et partie inexistante ; conserver l’accès. Prévoir le cas d’une partie terminée avec consultation des résultats.

Ajustement visuel suivant demandé et déployé : pendant la pause, seuls les choix du joueur sont floutés ; la question reste lisible pour permettre la discussion. Le sablier est conservé sur une carte lisible, le fond de pause devient translucide. Contrôle navigateur ciblé positif : filtre sur les choix uniquement et coordonnées inchangées. Cache web v22, ressources précédentes sauvegardées avant déploiement ; recette visuelle Safari restante. Le floutage est une présentation, pas une protection contre l’inspection des réponses déjà reçues par le navigateur.

Nouvelle partie avec iPhone seul joueur : question ouverte puis mise en pause, coupure/retour des données mobiles selon la consigne précédente, retour sans recharge. L’utilisateur confirme le statut connecté, la même question en pause et les accès conservés. Après reprise par l’animateur et réponse Mars, clôture automatique et 1 000 points ; rechargement Safari avec réponse et score conservés confirmé. Coupure pendant un envoi non testé ; veille/verrouillage reportés car l’appareil est prêté.

Deux observations ergonomiques issues de cette recette : flash de l’accueil pendant la restauration et pause trop discrète. Correction web déployée : écran d’attente initial jusqu’à réception de l’état serveur ; grand sablier et « Jeu en pause » superposés aux choix du joueur, sans déplacement des réponses. Cache web v21 ; application Android native inchangée.

Parcours navigateur local complet positif après correction, avec visibilité de la pause et comparaison des coordonnées des choix avant/après pause. Contrôle sur le site public avec chargement du module JavaScript volontairement retardé : attente visible, accueil masqué dès le premier affichage, puis formulaire accessible sans accès sauvegardé. Ressources précédentes sauvegardées sur la Raspberry ; serveur redémarré, base conservée. Première exécution locale interrompue par une modification concurrente du manifeste pendant les vérifications ; nouvelle exécution avec ressources stables positive. Recette visuelle Safari de la correction restant à confirmer.
