# État des lieux — 30 novembre 2026

**Détection réseau Android — 0.42 installée, [P52](experiments/P52_DETECTION_RESEAU_ANDROID.md).** Point d’accès identifié par l’API publique Android et présélectionné sur Pixel ; Wi-Fi connecté distingué, IP/interfaces dans les seuls détails techniques. Choix manuel conservé après actualisation et lancement sur l’adresse du point d’accès vérifiés. SDK de compilation 36, minimum Android inchangé ; repli manuel pour anciennes versions ou API indisponible. Tests Java de sélection et compilation positifs. Interface web/public inchangée 0.41 ; aucune publication supplémentaire. Disparition physique, autres constructeurs et ancien Android encore à recetter.

**Entrée par l’application Android — 0.41 installée et publiée, [P51](experiments/P51_ENTREE_APPLICATION_ANDROID.md).** L’icône ouvre directement le choix Serveur/Local ; sondes déplacées derrière Diagnostic, réglages d’adresse masqués en Serveur, dernier mode mémorisé. Le sélecteur est supprimé de la maquette web. Recette Pixel/Firefox positive pour l’entrée, les deux modes et l’ouverture locale sans second choix ; 92 tests, parcours navigateur et migration v52 positifs. Déploiement Raspberry autorisé, sauvegarde et conservation des données/archives vérifiées ; contrôle public positif. La détection automatique du point d’accès reste distincte.

**Cible iOS clarifiée le 2 décembre.** iPhone visé aussi pour animer et héberger localement, pas seulement comme joueur. Android reste la première plateforme du prototype. Animation web distante et hébergement iOS local demandent des recettes distinctes ; le second reste à étudier. Les améliorations de détection du point d’accès doivent rester dans des adaptateurs de plateforme, sans faire d’une API Android une dépendance du parcours commun. Voir les [spécifications](SPECIFICATIONS.md) et les [questions ouvertes](QUESTIONS_OUVERTES.md).

**Mise à jour du 2 décembre — choix Serveur/Local 0.40 installé et publié : [P50](experiments/P50_CHOIX_HEBERGEMENT_LOCAL.md).** Lanceur Android intégré, quiz présélectionné, démarrage du service et création de salle locale vérifiés sur Pixel/Firefox via Wi-Fi habituel puis adresse du point d’accès ; lien et QR désignent le Pixel. Les deux adresses sont proposées séparément, sans choix silencieux du Wi-Fi amont. Joueur Chrome PC via point d’accès : préparation, première question et réponse confirmée positives, Internet conservé. 20 ressources Android vérifiées ; 92 tests, parcours navigateur et migration cache v51 positifs. Publication Raspberry autorisée, sauvegarde et conservation des données/archives vérifiées. Le bouton Local du site public ouvre effectivement le lanceur Android dans Firefox Pixel. Recette sans Internet et autres navigateurs animateur à compléter.

**Deux essais familiaux à cinq téléphones analysés — [P49](experiments/P49_ESSAIS_FAMILLE_5_TELEPHONES.md).** Quatre joueurs et un animateur, deux séries musicales : 40 réponses confirmées retrouvées dans SQLite, sans doublon observé, deux collectes complètes. Les deux salles sont hébergées sur la Raspberry ; le deuxième essai via le point d’accès du Pixel ne valide pas l’hébergement Android isolé. Pause suivie d’une commande de reprise après environ 0,17 seconde ; protection contre activation rapprochée à prévoir. Mauvais code sans message visible non traçable dans la collecte par salle : diagnostic avant inscription à compléter. Safari, Samsung Internet et Firefox ont participé au deuxième parcours Raspberry ; recette HTTP locale toujours distincte.

**Guide HTML publié en 0.39 — [P48](experiments/P48_GUIDE_FAMILIAL_HTML.md).** [Guide familial public](https://jeu.ddns.net/guide-famille), liens à la création et dans Diagnostic animateur ; lecture mobile et migration v50 vérifiées. HTML généré depuis les fiches Markdown, sans script ni service externe. Déploiement sauvegardé, données et archives conservées. APK 0.39 compilé ; installation Pixel en attente de disponibilité.

**Version regroupée 0.38 déployée — [P47](experiments/P47_DEUX_SERIES_MUSICALES.md).** Deux séries musicales de cinq questions sélectionnables à la création. Rinçage global P46 inclus et copie du journal animateur conservée après nettoyage/recharge pour export. 92 tests positifs, deuxième série à trois clients Chrome positive, cache v49 vérifié et APK compilé. Déploiement sauvegardé, anciennes données et archives préservées ; contrôle public final positif (deuxième série, trois joueurs à 5 000 points, reprise, collecte et rinçage global). Installation locale sur Pixel encore à faire.

**Rinçage global préparé en 0.37, inclus dans 0.38 — [P46](experiments/P46_RINCAGE_GLOBAL_JOURNAUX.md).** À la demande de l’utilisateur, le nettoyage des clients concerne toutes les parties et tous les chargements locaux, avec compteur d’événements. Copies collectées/archivées, accès et scores conservés. Anciennes interfaces ne confirmant qu’un effacement de salle signalées comme nécessitant une mise à jour. 92 tests et recette navigateur positifs ; publié dans la version regroupée 0.38 ci-dessus.

**Compléments 0.36 déployés — [P45](experiments/P45_NETTOYAGE_ET_ACCES_RECENTS.md).** Laboratoire synchronisé chez les joueurs ; nettoyage explicite local ou par salle avec accusés, absents signalés et collecte conservée ; accès masqués après 24 heures sans utilisation et oubli manuel. Aucune purge des parties/réponses serveur. Tests navigateur ciblés et parcours musical positifs, 91 tests réussis, cache v47 vérifié et APK compilé. Déploiement Raspberry autorisé et vérifié sur salle synthétique publique ; données et archives préservées. Installation APK Pixel à faire lorsqu’il sera disponible.

**Essai familial préparé en 0.35 — [P44](experiments/P44_LABORATOIRE_ET_QUIZ_MUSICAL.md).** Mode laboratoire dans Diagnostic, maintenance grisée hors laboratoire, collecte activée pour les nouvelles salles et description saisie avant création. Choix « Musique — tous les âges » : cinq questions, 5 000 points possibles. 87 tests positifs ; parcours Chrome à trois joueurs et export positif, quiz classique conservé, cache v46 vérifié. APK compilé, installation Pixel en attente de disponibilité. Version Internet déployée avec accord, sources/SQLite sauvegardés et anciennes données/archives conservées ; recette publique complète positive à trois joueurs : 5 000 points, reprise et collecte exportée. Voir [le guide de ce soir](ESSAI_FAMILLE_MUSIQUE.md).

**Version simplifiée 0.34 installée.** Diagnostic : « Kuikuiz 0.34 » et détails repliables (interface web44, cache attendu, cache réellement actif, version de l’hôte connue). Vérification HTTP sur Pixel positive, migration d’ancien cache vers v44 avec accès conservé positive. Les journaux gardent les révisions utiles ; la lisibilité persistante du message d’échec d’archivage est ensuite confirmée au toucher sur le Pixel, accès amont coupés.

**Collecte sans Internet puis envoi au retour du réseau validés — P43.** L’utilisateur confirme la réception du journal Redmi et l’export local avec les accès amont du Pixel coupés, puis l’enregistrement de cette collecte sur le serveur après retour d’Internet. Archive distante vérifiée par SSH. Correction 0.33/web43 installée : statut d’envoi distinct, persistant et ramené dans la vue ; test mobile simulant HTTP 503 et migration cache v43 positifs. Lisibilité de l’échec ensuite confirmée sur le Pixel en 0.34 (voir P43).

**Envoi Android vers la Raspberry activé — [P43](experiments/P43_ENVOI_COLLECTE_ANDROID.md).** Récepteur et clé privée autorisés, sauvegarde et déploiement effectués, données de jeu conservées. APK 0.32 sur Pixel ; recette automatisée Chrome PC → Pixel → Raspberry positive, fichier privé vérifié et second envoi dédoublonné. 86 tests Node et migration cache v42 positifs. Collecte sur point d’accès isolé et envoi après retour Internet confirmés dans la recette manuelle ci-dessus.

**Partage et journaux HTTP — [P42](experiments/P42_PARTAGE_ET_JOURNAUX_HTTP.md).** Schémas des deux configurations dans l’architecture, boutons Android HTTP/HTTPS explicites, lien et QR locaux avec code prérempli. APK 0.31 installé sur Pixel ; parcours automatisé Chrome PC/hôte Pixel positif : trois questions, 3 000 points après recharge, collecte reçue et export JSON groupé. Migration cache v41 positive, 85 tests positifs. Scan caméra Redmi avec code prérempli, collecte reçue et téléchargement JSON confirmés au toucher par l’utilisateur. La collecte sur point d’accès isolé a ensuite été validée dans P43 ; Safari local reste à vérifier. Aucun déploiement public.

**Prototype HTTP local — [P41](experiments/P41_PREPARATION_HTTP_LOCALE.md).** Préparation en mémoire et SHA-256 injecté, 85 tests positifs. APK 0.30 installé sur Pixel ; parcours Chrome PC positif avec hôte Android, puis via son point d’accès : préparation, trois questions, 3 000 points conservés après recharge, aucune requête extérieure observée. Route Wi-Fi locale confirmée ; accès amont du Pixel coupés selon l’utilisateur, Ethernet du PC conservé pour l’assistance. Recette au toucher déclarée positive avec Pixel animateur et Redmi joueur, jusqu’aux 3 000 points après recharge. Safari local et médias de question restent à valider. Aucun déploiement sur le jeu public.

**Revue HTTPS Pixel seul terminée — [P40](experiments/P40_REVUE_HTTPS_PIXEL_SEUL.md).** Audit et sources actuelles ne fournissent pas de parcours supporté satisfaisant toutes les contraintes. Recommandation : expérience HTTP/ws locale bornée, déjà acceptée comme repli, avec préparation adaptée et moteur inchangé. Aucun déploiement ni nouveau test HTTP complet effectué par cette revue. Niveau de raisonnement moyen adapté à la prochaine implémentation bornée, à réévaluer en cas de nouvelle difficulté d’architecture.

**Investigation Pixel local hors laboratoire — [P39](experiments/P39_PIXEL_LOCAL_HORS_LABORATOIRE.md).** Audit SDK 35 exécuté, documentation officielle examinée, sonde DNS préparée. Aucun réglage DNS du hotspot identifié dans les API examinées ; pas de conclusion runtime ni d’impossibilité universelle. Aucun téléphone détecté par ADB au relevé. Prochaine étape : relever passerelle/DNS du hotspot Pixel, refaire sans Internet et tester le chemin de résolution avant tout nouveau certificat. La fiche d’essai terrain est différée à la prochaine séance à la demande de l’utilisateur.

**Redémarrage propre en Ethernet vérifié — [P38](experiments/P38_REDEMARRAGE_RASPBERRY_ETHERNET.md).** Nouveau démarrage constaté, jeu et HTTPS/WSS publics revenus automatiquement à .33. Dix-neuf salles, quarante-trois réponses et cinq archives strictement conservées ; quinze sessions comparées hors repère monotone de démarrage. Confirmation visuelle animateur/joueur positive : reconnexion, question en pause et données conservées sans rechargement.

**Passage de Quizcotte en Ethernet en cours :** eth0 à 192.168.1.33, trafic PC via Ethernet, Wi-Fi inactif au relevé. Les écoutes HTTPS/HTTP-01 ont été adaptées de .34 à .33 et HTTPS/WSS locaux sont positifs. Réservation DHCP Ethernet et destination des règles Livebox à confirmer avant reprise publique ; le changement d’interface correspond à une autre adresse MAC. Archives préservées. Le redémarrage contrôlé reste à terminer après stabilisation de ce montage.

## HTTPS public : premier jalon validé

**Jeu public désormais déployé — P35.** https://jeu.ddns.net sert le quiz complet. Quiz automatisé public positif (3 000 points, confirmations, doublons, reconnexion), 79 tests réussis. Recette manuelle déclarée positive : Pixel animateur, Raspberry hôte, PC/iPhone/Redmi joueurs. Codes publics aléatoires à six chiffres et limites d’essai ; nouvelle base Raspberry distincte. Collecte publique d’essai autorisée par configuration depuis web31, à activer explicitement par l’animateur de chaque salle ; recette physique restante. Reconnexion et hors ligne iPhone restent à tester séparément. Voir [P35](experiments/P35_JEU_HTTPS_PUBLIC_RASPBERRY.md) ; les résultats de sonde ci-dessous décrivent le jalon précédent.

**Safari iPhone : première sonde positive le 29 novembre.** Sur iPhone 15 Pro, iOS 26.6.2 déclaré, en données mobiles uniquement (sans Wi-Fi local), l’utilisateur confirme l’ouverture de https://jeu.ddns.net sans erreur et un pong WSS. Le quiz complet est ensuite déclaré positif dans P35 ; préparation hors ligne restant à tester. Voir [P34](experiments/P34_HTTPS_PUBLIC_RASPBERRY.md#première-recette-safari-iphone--29-novembre-2026).

**Reprise Safari après quiz validée manuellement :** rechargement, retour après changement d’application et coupure/retour des données mobiles sans rechargement, avec accès et 3 000 points conservés. Essais sur classement final ; question en cours, verrouillage et hors ligne restent distincts : [P35](experiments/P35_JEU_HTTPS_PUBLIC_RASPBERRY.md#reprise-safari-après-le-quiz).

[P34](experiments/P34_HTTPS_PUBLIC_RASPBERRY.md) : HTTPS et pong WSS initialement validés avec la sonde, certificat public Let’s Encrypt, DynDNS Livebox et renouvellement planifié. Reprise de la sonde après redémarrage validée ; reprise du nouveau serveur de jeu après redémarrage restant à recetter.

Ce document présente l’état actuel et les prochaines tâches. Les règles sont dans [les spécifications](SPECIFICATIONS.md), les contraintes dans [l’architecture](ARCHITECTURE.md) et les inconnues dans [les questions ouvertes](QUESTIONS_OUVERTES.md). L’ancien suivi chronologique est conservé dans [l’archive du 28 novembre](archives/ETAT_DES_LIEUX_HISTORIQUE_2026-11-28.md), les preuves dans [les expériences](experiments/README.md).

## Journalisation réseau enrichie

Web38/cache v38 : transitions réseau, fermeture/réidentification, visibilité et reprise de session rattachées à la salle, horodatage et durées locales conservés dans la collecte. Pas de détection directe du verrouillage. Tests Node et navigateur positifs ; recette physique des nouvelles traces restante. Voir [P37](experiments/P37_JOURNAL_CONNEXION_VISIBILITE.md).

## Archivage des journaux

Le bouton « Enregistrer la collecte sur la Raspberry » est déployé en web32/cache v32 sur le serveur public d’essai. Archives privées hors routes web, droits animateur et quotas, accusé après synchronisation. 81 tests et parcours navigateur positifs ; recette physique restante. Voir [P36](experiments/P36_ARCHIVAGE_JOURNAUX_RASPBERRY.md).

## Prototype disponible

**À surveiller : disponibilité réseau de Quizcotte.** Deuxième perte de connexion signalée le 29 novembre malgré une Raspberry allumée, cause non établie. Retour après redémarrage : adresse 192.168.1.34, réservation DHCP déclarée dans la Livebox, démarrage automatique des écoutes et HTTPS/pong WSS publics positifs. Recette iPhone à reprendre ; stabilité à surveiller. Journaux du démarrage précédent non disponibles par journalctl : [incident P34](experiments/P34_HTTPS_PUBLIC_RASPBERRY.md#incident-réseau-récurrent--29-novembre-2026).

**Version Android installée : 0.29-experiment ; cache v20.** Buzzer recetté sur Pixel/Redmi ; préparation du Pixel depuis la Raspberry en cours de recette. La recette physique des ajouts 0.27 est reportée à la prochaine séance. Une compilation ou un test PC ne vaut pas validation sur téléphone.

Le même moteur TypeScript autonome fonctionne dans les adaptateurs Node et Android, sans Node.js embarqué. Le parcours jouable comporte trois questions à choix unique, chronomètre autoritaire, pause, clôture automatique lorsque tous les joueurs initiaux ont répondu ou à l’échéance, scores cumulés, correction et podium partagé. L’animateur garde la main sur le classement et la question suivante.

SQLite conserve état et réponses ; l’accusé suit le commit et les retransmissions identiques sont dédoublonnées. La reprise après arrêt utilise le dernier checkpoint durable et attend une reprise explicite. L’hôte technique peut être distinct de l’animateur.

| Ensemble | État constaté | Preuve / limite |
|---|---|---|
| Interface et podium partagés | Recette Pixel/Redmi Chrome positive, podium joueur automatique | P24 et suivi historique ; pas de synchronisation des animations à la milliseconde |
| Préparation des ressources | Empreintes, relecture du cache, état prêt et revalidation avant lancement intégrés ; parcours complet Chrome/Firefox Redmi positif en 0.22 | [P27](experiments/P27_PREPARATION_RESSOURCES.md) ; exclusion des non-prêts non implémentée, médias de quiz à étendre |
| Journal local | Consultation, export nommé par rôle/pseudo et conservation après recharge confirmés manuellement | [P28](experiments/P28_JOURNAL_DIAGNOSTIC.md) ; fermeture complète distincte |
| Collecte laboratoire | Réception automatique, export groupé, absent signalé et retour réseau confirmés sur Pixel/Redmi | [P29](experiments/P29_COLLECTE_LABORATOIRE.md) ; export partiel à confirmer, collecte mémoire uniquement |
| Reconnexion 0.26 | Déconnexion détectée en ~9 s, reconnexion en ~5 s, partie/score conservés sans recharge, nouvelle collecte reçue | [P30](experiments/P30_RECONNEXION_RAPIDE.md) ; un essai manuel, aucune garantie de délai |
| Fiche d’essai et journal serveur 0.27 | Implémentés Node/Android ; 66 tests, parcours navigateur, cache et compilation réussis ; APK installé | [P31](experiments/P31_CONTEXTE_ESSAIS_JOURNAL_SERVEUR.md) ; recette physique restante, coût multi-téléphones non mesuré |
| Raspberry Quizcotte | Pi 3 Model B, aarch64 ; jeu Node/SQLite HTTP/ws et parcours PC animateur/Redmi positifs | [P26](experiments/P26_RASPBERRY_JEU_DNS.md) ; DNS de sonde, pas de solution publique HTTPS validée |
| Charge | 30 joueurs simulés, sans perte ni double comptage des réponses confirmées dans les scénarios testés | Ne prouve ni capacité du point d’accès ni comportement de 30 téléphones, ni coût de la collecte laboratoire |

## Réseau : preuves à garder séparées

Des parcours HTTPS/WSS sans Internet ont réussi en laboratoire sur le point d’accès Pixel, avec certificat de test et conditions consignées dans P20/P21/P22. Les recettes ultérieures sur le Wi-Fi maison ne sont pas requalifiées en essais hors Internet.

La préparation est une règle commune aux modes Internet, local autonome et connexion limitée. La cible prévoit aussi un premier accès depuis l’hôte préparé sans Internet. Le certificat, la résolution DNS et l’accès réseau permettant ce parcours pour de vrais utilisateurs restent à résoudre. Un domaine acheté ne garantit pas la résolution hors Internet ; une configuration DNS manuelle n’est pas le parcours produit retenu.

L’étude [P25](experiments/P25_HTTPS_WSS_HORS_LABORATOIRE.md) et les sondes donnent des résultats partiels : transport Chrome Redmi positif dans le montage local étudié, échec Firefox de cette sonde distinct des quiz HTTPS déjà réussis. La distribution locale universelle reste à démontrer ; la sonde P34 puis le quiz automatisé public P35 sont validés.

## Prochaines tâches

1. **Safari iPhone en HTTP local**, lorsqu’un appareil sera disponible : premier accès depuis le point d’accès, préparation, quiz, reprise et journaux. Safari Internet a déjà été recetté ; cette preuve ne valide pas le montage local. Aucun certificat de laboratoire pour ce test HTTP.
2. **Essai terrain avec cinq ou six téléphones** à partir de la fiche ci-dessous, puis analyse des exports. Relever les temps et incidents ; vérifier les invariants de conservation et de dédoublonnage. La collecte et l’envoi Android sont acquis dans les conditions P43, leur coût à plusieurs clients reste à mesurer.
3. **Préparation et consommation de vrais médias de question** : commencer par une image, vérifier qu’elle est réellement utilisée depuis les ressources préparées, puis mesurer mémoire et transferts. L’exclusion d’un joueur non prêt avant lancement reste à réaliser ; ne pas contourner le blocage de préparation.
4. **Buzzer à plusieurs joueurs**, puis intégration aux questions selon les règles validées : le premier mode Buzzer et sa reconnexion ont déjà été recettés sur Pixel/Redmi ; ordre de buzz rapprochés, cycle de vie et montée en charge restent distincts. Réarmement manuel conservé.
5. **Élargir progressivement** vers environ dix puis trente appareils lorsque disponibles. Garder la veille prolongée de l’hôte et la durabilité des collectes Android au programme, sans en faire les prochains blocages.

Aucune nouvelle infrastructure choisie. Achats, déploiements et secrets gardent leurs accords distincts ; seuils de performance à définir après mesures.

## Prochaine séance terrain

La [fiche pour cinq ou six téléphones](FICHE_ESSAI_MULTI_TELEPHONES.md) est prête : préparation, relevé des versions/réseaux, quiz, reprise en pause et récupération des journaux. Aucun téléphone disponible le 30 novembre au moment de la reprise ; aucune nouvelle recette physique annoncée. Priorité appareil restante : Safari HTTP local lorsque l’iPhone sera disponible, puis essai à plusieurs participants.

## Fonctions encore absentes ou partielles

Création de quiz, comptes, manches/équipes complètes, QCM multiple et texte dans le moteur, audio/vidéo de quiz, statistiques détaillées et relais de projection. Les types supplémentaires de l’atelier visuel sont des simulations. Le journal serveur et les collectes existent en mémoire ; l’archivage privé Raspberry et l’envoi depuis Android sont intégrés dans P36/P43. La file durable Android et la synthèse automatique des incidents restent à développer. Aucun hébergement iPhone validé, le jeu expérimental est désormais déployé sur Internet selon P35.

## Entretien du dépôt

Les synthèses sont rangées par rôle : exigences, architecture, état actuel, questions et expériences. Les historiques restent archivés. Les fichiers actifs portent des commentaires de responsabilité et des explications aux points délicats ; les noms « mock » et les dossiers existants sont conservés.

Renommer les chemins, classer tout tooling ou séparer les sondes de l’écran Android reste un rangement facultatif distinct. Aucun nettoyage de .tools, artifacts, des certificats ou des bases ; aucun déplacement de code.

Vérifications du rangement documentaire et des commentaires : 66 tests existants réussis, parcours navigateur et cache hors ligne positifs, compilation Android réussie. Contrôle d’identité du code hors commentaires et de l’empreinte moteur effectué. Manifeste public régénéré pour les nouveaux octets commentés, sans changement de version applicative ni installation sur les téléphones. La recette physique des ajouts de diagnostic (désormais en 0.28) et l’essai iPhone restent à faire. Voir [le guide de lecture](LIRE_LE_CODE.md).

## Mode Buzzer — préparation 0.28

Choix Quiz/Buzzer dans la création existante, même accueil et code, panneau Buzzer, premier et ordre des suivants, réarmement manuel, doublons/reconnexions et état SQLite durable intégrés. Le moteur TypeScript buzzer est distinct mais partagé exactement entre Node et Android ; le moteur quiz et les anciennes salles sont conservés. [P32](experiments/P32_BUZZER_INTEGRE.md) suit les preuves et limites, notamment le réglage de collecte à 1,5 seconde et les essais sur téléphones encore nécessaires.

Première recette tactile 0.28 Pixel animateur/hôte et Redmi joueur positive : premier armement/buzz, confirmation affichée, désactivation du bouton, réarmement manuel et nouveau buzz unique. Reconnexion physique Redmi sans recharge également confirmée : statut connecté, buzz et position conservés sans doublon. Délai non mesuré ; buzz rapprochés de plusieurs téléphones, redémarrage natif et fonctionnement sans Internet restent à tester séparément.

## Préparation depuis la Raspberry — 0.29

[P33](experiments/P33_PREPARATION_HOTE_RASPBERRY.md) ajoute publication réservée à l’hôte, format commun, contrôle d’intégrité, activation SQLite privée et provenance des nouvelles salles. Source dédiée sur Quizcotte : port 4191, distinct du jeu/DNS existants. 76 tests, parcours navigateur et cache v20 positifs, APK installé. Préparation Android, arrêt de la source puis démarrage HTTPS/WSS Pixel et relecture de la copie locale positifs. Recette manuelle salle 1248 réussie : Pixel hôte/animateur, Redmi et PC joueurs, trois questions, 3 000 points chacun ex æquo et podium partagé. Source de paquets arrêtée avant le jeu ; aucune coupure globale d’Internet. Autorité publique de laboratoire ajoutée avec accord à CurrentUser\\Root sur Windows pour cet essai ; retrait après tests restant à effectuer, empreinte précisée dans P33.
