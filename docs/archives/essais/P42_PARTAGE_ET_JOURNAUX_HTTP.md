# P42 — Partage de la salle et journaux en HTTP local

29 novembre 2026. Suite de P41 ; aucun changement déployé sur la Raspberry publique.

## Changements

- Schémas Mermaid dans l’architecture : Internet HTTPS/WSS, Android local HTTP/ws et séquence de préparation, lancement et confirmation durable.
- Boutons Android explicites : « Héberger en HTTP local » et « Héberger en HTTPS de test ». Pas de bascule implicite entre les transports.
- Dans la salle animateur, adresse joueur et QR généré localement à partir de l’origine ouverte, avec le code prérempli. Aucun jeton animateur dans le lien, aucun service QR distant. En local, ouvrir d’abord l’adresse du point d’accès, pas celle du Wi-Fi habituel. Le QR ne configure pas le Wi-Fi : le joueur doit rejoindre le bon réseau avant d’ouvrir le lien.
- Bibliothèque [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) 2.0.4 (MIT), copie inchangée de dist/qrcode.mjs dans qr-generator.js ; licence et procédure dans QR_LICENSE.txt. Dépendance de développement épinglée pour la provenance, utilisée par l’interface uniquement. Aucune dépendance ajoutée au moteur, aucune nouvelle infrastructure.
- Interface web41 et cache v41 ; APK 0.31-local-sharing-experiment compilé et installé sur le Pixel avec adb install -r, sans désinstallation.

## Journaux

La collecte existante utilise le même WebSocket local. Aucune réécriture du protocole ni nouveau stockage Android n’est nécessaire. L’animateur active la collecte, la demande puis choisit « Enregistrer la collecte localement ». Le JSON inclut les journaux clients reçus, les manquants, le journal serveur et la fiche d’essai. Il faut exporter avant arrêt de l’hôte ; la réception en mémoire ne vaut pas sauvegarde durable.

Le bouton d’archivage serveur reste masqué sur Android. Le transfert différé d’un export local vers la Raspberry n’est pas implémenté ; le fichier téléchargé reste récupérable manuellement.

## Vérifications

- 85 tests automatisés positifs ; empreinte moteur inchangée.
- Sonde Chrome sur IP LAN HTTP non sécurisée avec hôte Node : lien exact avec code prérempli, SVG QR présent, préparation, trois réponses, 3 000 points après recharge, puis collecte et téléchargement JSON positifs. Journaux animateur, participant et serveur non vides ; reprise du participant présente ; champs secrets testés absents ; aucune requête hors origine observée. Rapport et collecte dans artifacts/local-http, ignorés par Git.
- Migration de cache v20 vers v41 positive sur action explicite, accès mémorisé conservé.
- Compilation Android réussie. Cette compilation ne valide ni un scan caméra, ni la nouvelle collecte sur hôte Pixel, ni Safari HTTP local. La recette P41 des trois questions Pixel/Redmi reste acquise pour la version 0.30.

### Recette automatisée sur l’hôte Pixel 0.31

Le 29 novembre à 20:21 UTC, parcours positif depuis deux contextes Chrome PC vers http://192.168.1.21:8080 : lien joueur et SVG QR, préparation, trois questions, 3 000 points après recharge, activation de la collecte, journal participant reçu et export JSON groupé. Les journaux animateur, participant et serveur sont non vides ; l’événement de reprise est présent et les champs secrets testés sont absents. Aucune requête extérieure observée par la sonde. L’APK installé annonce versionCode 31 ; le service confirme HTTP 8080, ws 8788 et l’empreinte moteur inchangée.

Ce contrôle valide la collecte avec l’adaptateur Android réel, pas seulement Node. Le Wi-Fi habituel du Pixel est réactivé pour ADB : cette nouvelle recette n’est pas un essai isolé sans Internet. Scan caméra, parcours au toucher sur Redmi 0.31 et Safari restent distincts.

### Recette au toucher Pixel et Redmi

L’utilisateur confirme le scan du QR affiché sur le Pixel depuis le Redmi connecté à son point d’accès : la page joueur s’ouvre avec le code prérempli. Il confirme ensuite le parcours demandé d’inscription, activation de la collecte côté animateur, demande, statut reçu du Redmi et téléchargement du JSON groupé. Le fichier téléchargé manuellement n’a pas été transmis pour analyse de son contenu ; cette confirmation ne remplace pas la vérification automatisée du JSON ci-dessus. Les accès amont du Pixel n’ont pas été recoupés pour cette nouvelle recette : la collecte sur point d’accès entièrement isolé reste à éprouver.

## Protocole et compléments de recette sur la version 0.31

1. Version 0.31 installée et hébergement HTTP démarré ; vérifier le libellé « Héberger en HTTP local ».
2. Connecter le joueur au point d’accès ; créer une salle depuis l’adresse locale de ce réseau. Scanner le QR et vérifier adresse et code avant de rejoindre.
3. Dans Diagnostic → Journal côté animateur, activer la collecte pour cette salle. Jouer, puis demander la collecte après la partie ou en pause.
4. Attendre le statut reçu, exporter localement et vérifier le JSON. Refaire ensuite sans accès amont du Pixel ; conserver les fichiers avant arrêt du service.
5. Tester Safari lorsque disponible. Ne pas extrapoler le test PC à l’iPhone ni à plusieurs dizaines de téléphones.
