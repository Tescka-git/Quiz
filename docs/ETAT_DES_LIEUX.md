# État des lieux — 29 novembre 2026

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

1. **Recetter les ajouts de diagnostic sur Pixel/Redmi en 0.28** : fiche enregistrée, contexte appareil et journal serveur dans l’export, refus des droits non autorisés. Activer le laboratoire avant les manipulations à observer et exporter avant arrêt.
2. **Première recette iPhone joueur** : appareil annoncé disponible environ une heure le 29 novembre, sous réserve de disponibilité. Priorité Safari : confiance HTTPS de laboratoire avec accord du propriétaire, préparation, quiz, score/podium et export ; puis coupure/retour Wi-Fi et veille courte. Cache et point d’accès sans Internet si le temps le permet. Retirer l’autorité après les essais. Aucune compatibilité iPhone n’est encore acquise ; hébergement iOS hors de cet essai.
3. **Compléter préparation et distribution** : exclusion des joueurs non prêts ; médias et stockage ; parcours de confiance HTTPS/WSS et résolution locale utilisables hors laboratoire. Tout achat, modification de secret ou déploiement garde son accord distinct.
4. **Recetter le mode Buzzer**, puis son intégration au quiz et aux médias, selon les [règles validées](SPECIFICATIONS.md#mode-buzzer--règles-validées-le-25-novembre-2026). Réarmement manuel, sans délai automatique. Premier mode Buzzer intégré aux mêmes salles et préparé en 0.28 ; recette physique restante, intégration aux questions non commencée.
5. **Élargir les essais physiques** vers quelques téléphones puis environ dix, avant trente à maturité suffisante. Mesurer performances et surcoût des journaux avant de fixer des objectifs. Garder la veille prolongée de l’hôte au programme, sans en faire le prochain blocage.

L’ordre des lots techniques indépendants pourra être ajusté après les recettes. Les invariants de conservation et de dédoublonnage des réponses confirmées demeurent prioritaires.

## Fonctions encore absentes ou partielles

Création de quiz, comptes, manches/équipes complètes, QCM multiple et texte dans le moteur, audio/vidéo de quiz, vrai QR code, statistiques détaillées et relais de projection. Les types supplémentaires de l’atelier visuel sont des simulations. Le journal serveur et les collectes existent en mémoire ; leur durabilité et la synthèse automatique des incidents restent à développer. Aucun hébergement iPhone validé, le jeu expérimental est désormais déployé sur Internet selon P35.

## Entretien du dépôt

Les synthèses sont rangées par rôle : exigences, architecture, état actuel, questions et expériences. Les historiques restent archivés. Les fichiers actifs portent des commentaires de responsabilité et des explications aux points délicats ; les noms « mock » et les dossiers existants sont conservés.

Renommer les chemins, classer tout tooling ou séparer les sondes de l’écran Android reste un rangement facultatif distinct. Aucun nettoyage de .tools, artifacts, des certificats ou des bases ; aucun déplacement de code.

Vérifications du rangement documentaire et des commentaires : 66 tests existants réussis, parcours navigateur et cache hors ligne positifs, compilation Android réussie. Contrôle d’identité du code hors commentaires et de l’empreinte moteur effectué. Manifeste public régénéré pour les nouveaux octets commentés, sans changement de version applicative ni installation sur les téléphones. La recette physique des ajouts de diagnostic (désormais en 0.28) et l’essai iPhone restent à faire. Voir [le guide de lecture](LIRE_LE_CODE.md).

## Mode Buzzer — préparation 0.28

Choix Quiz/Buzzer dans la création existante, même accueil et code, panneau Buzzer, premier et ordre des suivants, réarmement manuel, doublons/reconnexions et état SQLite durable intégrés. Le moteur TypeScript buzzer est distinct mais partagé exactement entre Node et Android ; le moteur quiz et les anciennes salles sont conservés. [P32](experiments/P32_BUZZER_INTEGRE.md) suit les preuves et limites, notamment le réglage de collecte à 1,5 seconde et les essais sur téléphones encore nécessaires.

Première recette tactile 0.28 Pixel animateur/hôte et Redmi joueur positive : premier armement/buzz, confirmation affichée, désactivation du bouton, réarmement manuel et nouveau buzz unique. Reconnexion physique Redmi sans recharge également confirmée : statut connecté, buzz et position conservés sans doublon. Délai non mesuré ; buzz rapprochés de plusieurs téléphones, redémarrage natif et fonctionnement sans Internet restent à tester séparément.

## Préparation depuis la Raspberry — 0.29

[P33](experiments/P33_PREPARATION_HOTE_RASPBERRY.md) ajoute publication réservée à l’hôte, format commun, contrôle d’intégrité, activation SQLite privée et provenance des nouvelles salles. Source dédiée sur Quizcotte : port 4191, distinct du jeu/DNS existants. 76 tests, parcours navigateur et cache v20 positifs, APK installé. Préparation Android, arrêt de la source puis démarrage HTTPS/WSS Pixel et relecture de la copie locale positifs. Recette manuelle salle 1248 réussie : Pixel hôte/animateur, Redmi et PC joueurs, trois questions, 3 000 points chacun ex æquo et podium partagé. Source de paquets arrêtée avant le jeu ; aucune coupure globale d’Internet. Autorité publique de laboratoire ajoutée avec accord à CurrentUser\\Root sur Windows pour cet essai ; retrait après tests restant à effectuer, empreinte précisée dans P33.
