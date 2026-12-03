# État des lieux — actualisé le 28 novembre 2026

## Cible fonctionnelle clarifiée le 28 novembre

Préparation commune dans tous les modes : Internet, local autonome et connexion limitée. L'hôte peut préparer la session puis fournir l'interface et les ressources aux joueurs sur place, avant lancement et sans Internet. Pendant le jeu, les échanges restent limités mais le serveur doit demeurer accessible. Les corrections ne sont pas préchargées de manière révélable. Le lancement est bloqué tant que la préparation de l'hôte ou d'un joueur inscrit est incomplète, dans tous les modes. L'animateur peut exclure les joueurs non prêts avant lancement ; pas de forçage ni de téléchargement de secours en cours de jeu pour contourner cette règle. Voir les spécifications, section 4.2. Ces décisions ne sont pas encore entièrement implémentées.

La prochaine expérience réseau doit couvrir à la fois préparation avec Internet puis coupure, et premier accès directement hors Internet depuis l'hôte préparé. Un domaine public seul ne garantit pas ce second cas ; ne pas demander un DNS manuel aux joueurs comme parcours final.

## Ce qui fonctionne

Prototype de faisabilité : même moteur TypeScript compilé pour Node et Android, serveur local HTTP/WebSocket ou HTTPS/WSS de laboratoire, SQLite transactionnel, PWA préchargée. Trois questions à choix unique, pause, chronomètre autoritaire, réponses définitives, scores cumulés, récupération et reconnexion. Invariant : accusé après transaction, dédoublonnage par identifiant.

Le 25 novembre, l'utilisateur valide la 0.17 sur Pixel hôte/animateur et Redmi joueur dans Chrome, sur Wi-Fi maison : nouvelles interfaces, soumission au toucher, correction, classement, 3 000 points et podium animateur ; coupure Wi-Fi courte du Redmi puis reconnexion avec points conservés. Ce test n'établit pas de nouvelles conditions sans Internet. Ancien formulaire initialement conservé en cache, mise à jour obtenue après rétablissement de la connexion.

## Essai Raspberry du 28 novembre

[P26](../experiments/P26_RASPBERRY_JEU_DNS.md) : jeu Node/SQLite et DNS de sonde démarrés dans un dossier utilisateur séparé sur Quizcotte, sans installation système ni changement réseau. Parcours automatisé à 3 000 points et résolution explicite positifs ; recette utilisateur PC animateur/Redmi joueur positive, podium partagé compris. HTTP/ws seulement ; DNS sur port 53535, pas encore utilisé par les navigateurs. Domaine public et HTTPS/WSS hors laboratoire non résolus.

## Préparation des ressources — premier lot du 28 novembre

[P27](../experiments/P27_PREPARATION_RESSOURCES.md), préparation Android 0.22 : illustration, manifeste de neuf ressources avec empreintes, état prêt et reprise dans la salle d'attente ; refus de lancement côté serveur si préparation incomplète, avec vérification finale par les clients. Adaptateurs Node/Android intégrés et tests PC positifs ; compilation Android réussie, installation 0.22 et parcours complet Pixel/Redmi Chrome confirmés (préparation, reprise de salle après recharge, lancement, 3 000 points et podium partagé). Parcours complet Firefox Redmi 0.22 également confirmé : préparation, lancement, 3 000 points et podium automatique. L'exclusion avant lancement reste à implémenter.

## Journal de développement — premier lot intégré (0.23)

[P28](../experiments/P28_JOURNAL_DIAGNOSTIC.md) : vue Journal et export JSON local depuis Diagnostic, stockage borné par chargement, conservation après recharge, filtrage des secrets et distinction envoi/accusé. Actions, préparation, erreurs, reconnexions et observations animateur incluses. Statut de connexion redondant masqué ; réparation du cache des écrans conservée et renommée. 0.23 installée : journaux visibles sur Pixel/Redmi, exports et conservation physique encore à confirmer. 0.24/cache v15 installée : noms d’exports accueil, animateur et joueur-pseudo validés manuellement. Conservation après rechargement confirmée manuellement ; fermeture complète distincte. [P29](../experiments/P29_COLLECTE_LABORATOIRE.md), préparation 0.25/cache v16 : collecte groupée laboratoire intégrée, activation et demande animateur, réponse automatique des participants sans confirmation. Réceptions en mémoire seulement, statuts des manquants et export JSON groupé. Tests PC et compilation Android positifs ; première recette Pixel/Redmi 0.25 positive : réception automatique sans confirmation et export groupé avec contenu animateur/participant. Participant déconnecté correctement signalé lors d’une nouvelle collecte, sans ancienne réception réutilisée. Export partiel, retour réseau et essais avec plusieurs téléphones restent à recetter. Collecte groupée des journaux participants intégrée en laboratoire ; journal natif serveur non implémenté.

## Dernier ajustement

Préparation 0.20 : version de l’interface et cache visibles dans Diagnostic ; navigation vers le classement calculée depuis la position réelle des panneaux. Le test navigateur couvre une demande de podium pendant la correction et vérifie le panneau effectivement visible. La cause de l’absence de podium rapportée sur le Redmi reste à confirmer avec la version affichée ; recette physique validée le 25 novembre sur Pixel/Redmi Chrome : version affichée correcte, accès animateur immédiat et bascule automatique du joueur vers le podium après correction.


Préparation 0.19 : accès immédiat au classement côté animateur dès la clôture ; les 3,5 secondes de correction restent côté joueur. Une demande de podium reçue pendant cette animation est prise en compte après sa fin. Cache v10 remplacé par v11 en 0.20 ; correction validée manuellement dans la recette 0.20.

### Podium partagé

Préparation 0.18 : commande podium réservée à l'animateur après clôture finale. Déclenchement enregistré dans une petite table SQLite additive mock_podium, commune aux deux adaptateurs, sans migration des scores ni changement du moteur. Tous les clients reçoivent cet état : passage automatique au classement et animation locale. Un doublon ne relance pas une animation déjà vue ; reconnexion et redémarrage conservent la demande. Les animations ne sont pas synchronisées à la milliseconde. Cache v9. Recette physique de ce changement différée à la demande de l'utilisateur.

## Limites actuelles

Pas encore de création de quiz, comptes, médias, QCM multiple/texte dans le moteur, vrai QR code ou statistiques détaillées. Les types supplémentaires de l'atelier visuel sont des simulations. Certificats et installation d'autorité restent une solution de laboratoire. iOS hôte non validé ; recette iPhone joueur indisponible. Firefox Redmi validé auparavant, nouvelle interface/cache à retester. Charge automatisée de 30 joueurs distincte des essais physiques à plusieurs téléphones. Veille prolongée de l'hôte encore ouverte.

## Reste à faire — ordre retenu le 25 novembre

1. **Terminé en 0.20** : podium partagé validé sur Pixel/Redmi Chrome, avec bouton animateur immédiat et animation joueur conservée.
2. **Firefox Redmi 0.20 validé** : quiz, podium, reconnexion et cache de l’interface après coupure/recharge. Pas de nouvelle preuve de partie jouable sans Internet avec réseau local conservé. Notification réseau corrigée en préparation 0.21 ; recette physique restante. L’essai iPhone reste séparé.
3. **Étude initiale réalisée — [P25](../experiments/P25_HTTPS_WSS_HORS_LABORATOIRE.md)** : comparaison domaine/certificat public, permissions réseau local et autres options ; première sonde HTTP/ws sur IP privée positive pour le transport, négative pour le contexte sécurisé/service worker. Aucun choix de distribution arrêté. Complément du 28 novembre : contrôle PC de permissions refusée/accordée positif dans une simulation public vers loopback, avec exception TLS ciblée de laboratoire ; page diagnostic prête ; le 28 novembre, Chrome Redmi reçoit un pong du Pixel depuis la page HTTPS locale sans invite, permissions lues à prompt. Firefox Redmi échoue dans le même montage (1006, raison vide, permissions prompt), cause non établie. Cela ne valide pas une origine publique vers le LAN et ne fournit pas une solution inter-navigateurs. Chrome Redmi recharge la page diagnostic après coupure Wi-Fi/données mobiles, puis reçoit de nouveau un pong après retour au Wi-Fi maison ; cette reprise ne démontre pas une communication sans Internet. Prochaine preuve : permissions sur téléphones puis domaine/WSS avec résolution locale, après validation des moyens nécessaires.
4. Développer une expérience de buzzer autonome suivant [les règles validées](../SPECIFICATIONS.md#mode-buzzer--règles-validées-le-25-novembre-2026), puis l'intégration au quiz et aux médias. Ce lot n'est pas commencé.
5. Élargir les essais à quelques téléphones, puis environ dix ; garder les 30 téléphones physiques pour un prototype suffisamment mature. Veille prolongée de l'hôte à garder au programme sans en faire le prochain blocage.

**Essai iPhone joueur prévu ce week-end (28–29 novembre 2026), sous réserve de disponibilité** : commencer par Safari, vérifier l'accès sécurisé, l'inscription, le quiz, puis cache et reconnexion. Cet essai ne concerne pas l'hébergement sur iOS. Aucune validation iPhone n'est acquise à ce stade. Les étapes 1 à 3 peuvent avancer sans cet appareil.

Création de quiz, types de questions supplémentaires, vrai QR code, statistiques, comptes et relais de projection restent des développements fonctionnels distincts à ordonner selon les besoins. La priorité demeure la fiabilité et la portabilité.

## Ménage documentaire effectué

L'architecture présente désormais les composants et contraintes actuels ; son ancien contenu est conservé intégralement dans [une archive datée](ARCHITECTURE_HISTORIQUE_2026-11-25.md), avec liens ajustés. Un [index des expériences](../experiments/README.md) permet de retrouver les preuves. Les règles du buzzer sont ajoutées au cahier des charges sans implémentation. Les questions ouvertes sont maintenant regroupées par risque et fonction ; leur ancienne chronologie est conservée dans [une seconde archive](QUESTIONS_OUVERTES_HISTORIQUE_2026-11-25.md). Les limites résolues ne sont plus présentées comme des tâches à reprendre.

## Rangement technique différé — facultatif

Le rangement documentaire est terminé. Ces propositions techniques ne bloquent ni les essais ni le reste à faire :

| Ensemble | Proposition différée | Précaution |
|---|---|---|
| Chemin jouable apps/web/mock, serveur et protocole | Clarifier les noms « mock » | Renommage séparé, avec mise à jour des références et tests |
| tooling | Classer les scripts par rôle : tests courants, outils Android, sondes historiques | Vérifier les appels dans package.json et la documentation avant déplacement |
| Application Android | Séparer l'écran d'hébergement des boutons de sondes | Garder les diagnostics utiles pendant la faisabilité |

L'atelier apps/web/layout est conservé pour discuter les écrans. L'actualisation des synthèses après les essais relève de l'entretien documentaire habituel. Aucun nettoyage immédiat de .tools ou artifacts n'est prévu ; ces dossiers restent hors Git et contiennent notamment SDK, certificats et bases locales.

Aucun code, script, certificat ni base locale supprimé ou déplacé. Toute réorganisation technique sera un lot indépendant et vérifiable.

## Reconnexion — préparation 0.26

Le retour Wi-Fi du Redmi et la réception automatique du journal ont été confirmés en 0.25, avec un délai jugé trop long, non chronométré. [P30](../experiments/P30_RECONNEXION_RAPIDE.md) introduit une détection plus rapide et la sélection de la connexion récente. 63 tests automatisés, parcours navigateur et cache v17 positifs. Recette physique 0.26 Pixel/Redmi positive : déconnexion détectée en environ 9 s, reconnexion en environ 5 s, même partie et score conservés sans recharge ; nouvelle collecte après retour reçue. Mesures manuelles sur un essai, sans garantie de délai. Le journal natif serveur reste à développer ; la collecte des journaux participants est déjà intégrée en laboratoire.

## Exploitation des essais — préparation 0.27

[P31](../experiments/P31_CONTEXTE_ESSAIS_JOURNAL_SERVEUR.md) ajoute la fiche d’essai, le contexte des appareils et le journal serveur Node/Android dans l’export groupé schéma 2. Le journal serveur est désormais implémenté en mémoire pour les salles laboratoire ; sa conservation durable reste distincte. Les essais physiques de ces ajouts restent à effectuer.


---

## État des lieux accumulé jusqu’au 3 décembre 2026

> Copie conservée lors de la consolidation du 3 décembre 2026. Les statuts ci-dessous sont historiques ; consulter [PROGRESS.md](../../PROGRESS.md) pour le suivi courant.

# État des lieux — 30 novembre 2026

**Reprise depuis l’application — [P61](../experiments/P61_REPRISE_LANCEUR_ANDROID.md), 3 décembre.** Version 0.48/web59 installée et déployée avec sauvegarde. État de l’hébergement visible, arrêt accessible même en mode Internet, reprise du dernier accès navigateur sans création de salle. Redémarrage local et contrôle de l’ancienne adresse ; aucun transfert de jeton ni repli silencieux. Pixel/Firefox : salle 1274 retrouvée après arrêt/redémarrage ; parcours navigateur Node/public/Android : question en pause conservée, accès absent explicite. 105 tests, sélection réseau Java, compilation et migration cache positifs. Le catalogue de parties et la migration entre origines ne sont pas ajoutés.

**Chemin local vérifié — [P60](../experiments/P60_DIAGNOSTIC_CHEMIN_LOCAL.md), 3 décembre.** Version 0.47/web58 installée et déployée avec sauvegarde. Bloc Diagnostic web sur animateur et joueur : identité d’instance HTTP/WS, destination locale, ressources vérifiées, perte/reconnexion et requêtes extérieures observées ou bloquées. Bilan conservé dans les collectes. 105 tests, quiz complet, migration cache et parcours navigateur simulé/Pixel positifs ; export final contrôlé sur Android et serveur public. Aucun besoin de couper Internet pour ce contrôle applicatif ; recette physique sur point d’accès, trafic OS et attestation du réseau physique restent distincts.

**Parcours principal intégré — [P59](../experiments/P59_PREPARATION_LANCEUR_ANDROID.md).** Version 0.46 installée sur le Pixel et déployée sur la Raspberry avec sauvegarde et données/archives conservées. Préparation et progression visibles dans le lanceur ; vérification avant lancement local, téléchargement du paquet classique existant accessible, mode labo et fiche transmis, création directe sans second formulaire. Pixel : copie durable prête, source indisponible sans altération de l’ancienne copie, salle locale ouverte directement ; vérification à chaud positive. 98 tests et parcours navigateur Node/public/Android positifs. Catalogue téléchargeable général et nouvel essai intégré entièrement isolé restent à faire.

**Export local optimisé — [P58](../experiments/P58_EXPORT_COLLECTE_PAR_LOTS.md).** Version 0.45 installée sur le Pixel et déployée sur la Raspberry avec sauvegarde et conservation des données/archives. Lecture par lots de vingt événements, droits et progression conservés, anciens hôtes/clients compatibles. 98 tests, migration cache v55 et compilation Android positifs. Export automatisé : 46 événements en 482 ms sur Node local, 555 ms sur le serveur public ; 47 événements en 1 061 ms sur Android, avec quatre lectures dans chaque parcours. Clients Chrome PC : mesure manuelle sur téléphone isolé à reprendre à l’occasion.

**Essai Pixel/Redmi sans Internet positif — [P57](../experiments/P57_PIXEL_REDMI_SANS_INTERNET.md).** En 0.44, adresse du point d’accès confirmée et accès amont coupés selon l’utilisateur : trois questions, 1 000 points volontairement, sans alerte. Trois réponses confirmées dans les deux journaux, collecte/export local réussis selon l’utilisateur puis archive centrale vérifiée après retour des données mobiles. Aucune erreur ni troncature dans les traces. Export local lent : RPC événement par événement et 70 ms de pause, soit au moins 5,4 s pour cette collecte ; lecture par lots identifiée comme amélioration, non implémentée.

**Essai manuel Pixel/Redmi analysé — [P56](../experiments/P56_ESSAI_PIXEL_REDMI_MESURES.md).** Collecte réelle en 0.43 : hôte Android confirmé, trois réponses confirmées côté serveur/client, mesures conservées et courte reconnexion retrouvée. Redmi déclaré sur point d’accès ; adresse utilisée 192.168.1.21, réseaux de diagnostic non renseignés et accès Internet restés actifs selon l’utilisateur. Essai isolé restant à faire depuis l’adresse du point d’accès. La 0.44 a été installée après cet essai.

**Rangement des fichiers du projet — [P55](../experiments/P55_RANGEMENT_DEPOT.md).** README principal actualisé, ancien conservé, cinq sondes ponctuelles regroupées sous `tooling/experiments/`, index des outils et supports ajoutés. Imports, chemins npm, liens et sélection réseau vérifiés. Hôte Android, scripts Raspberry, scénarios de portabilité, SDK, données et preuves conservés. Aucun déploiement ni suppression de fichiers de données pour cette passe.

**Rangement documentaire et nettoyage du 2 décembre — [P54](../experiments/P54_ARCHIVAGE_GUIDE_FAMILIAL.md).** Ancienne fiche familiale archivée, guide actif recentré sur la fiche terrain, liens corrigés et interface 0.44 déployée avec sauvegarde. Après accord spécifique, sept salles sans joueur/session/réponse/buzzer/archive supprimées en transaction. État final : 29 salles, 48 inscriptions, 24 sessions, 141 réponses et 15 archives ; lignes protégées et archives inchangées, intégrité et HTTPS vérifiés. Voir le [rapport précis](../NETTOYAGE_DONNEES.md). APK 0.44 compilé ; installation au prochain essai utile.

**Mesures pour essais terrain — 0.43 installée et déployée, [P53](../experiments/P53_MESURES_LATENCE.md).** Réseau déclaré par appareil, hôte/transport réels, sonde aller-retour et confirmation des réponses distinctes, bilan borné dans les collectes. 97 tests positifs, migration v53 et compilation Android positives. Parcours réels Node public et Pixel hôte avec deux clients Chrome PC : sondes avant/pendant, réponse confirmée, collecte/export et archivage central positifs. Bilans des deux archives vérifiés par SSH. Sauvegarde et conservation des données/archives contrôlées ; déploiement couvert par la nouvelle autorisation permanente d’AGENTS.md. Fiche terrain complétée pour les trois scénarios. Aucune comparaison LTE/Wi-Fi physique acquise.

**Détection réseau Android — 0.42 installée, [P52](../experiments/P52_DETECTION_RESEAU_ANDROID.md).** Point d’accès identifié par l’API publique Android et présélectionné sur Pixel ; Wi-Fi connecté distingué, IP/interfaces dans les seuls détails techniques. Choix manuel conservé après actualisation et lancement sur l’adresse du point d’accès vérifiés. SDK de compilation 36, minimum Android inchangé ; repli manuel pour anciennes versions ou API indisponible. Tests Java de sélection et compilation positifs. Interface web/public inchangée 0.41 ; aucune publication supplémentaire. Disparition physique, autres constructeurs et ancien Android encore à recetter.

**Entrée par l’application Android — 0.41 installée et publiée, [P51](../experiments/P51_ENTREE_APPLICATION_ANDROID.md).** L’icône ouvre directement le choix Serveur/Local ; sondes déplacées derrière Diagnostic, réglages d’adresse masqués en Serveur, dernier mode mémorisé. Le sélecteur est supprimé de la maquette web. Recette Pixel/Firefox positive pour l’entrée, les deux modes et l’ouverture locale sans second choix ; 92 tests, parcours navigateur et migration v52 positifs. Déploiement Raspberry autorisé, sauvegarde et conservation des données/archives vérifiées ; contrôle public positif. La détection automatique du point d’accès reste distincte.

**Cible iOS clarifiée le 2 décembre.** iPhone visé aussi pour animer et héberger localement, pas seulement comme joueur. Android reste la première plateforme du prototype. Animation web distante et hébergement iOS local demandent des recettes distinctes ; le second reste à étudier. Les améliorations de détection du point d’accès doivent rester dans des adaptateurs de plateforme, sans faire d’une API Android une dépendance du parcours commun. Voir les [spécifications](../SPECIFICATIONS.md) et les [questions ouvertes](../QUESTIONS_OUVERTES.md).

**Mise à jour du 2 décembre — choix Serveur/Local 0.40 installé et publié : [P50](../experiments/P50_CHOIX_HEBERGEMENT_LOCAL.md).** Lanceur Android intégré, quiz présélectionné, démarrage du service et création de salle locale vérifiés sur Pixel/Firefox via Wi-Fi habituel puis adresse du point d’accès ; lien et QR désignent le Pixel. Les deux adresses sont proposées séparément, sans choix silencieux du Wi-Fi amont. Joueur Chrome PC via point d’accès : préparation, première question et réponse confirmée positives, Internet conservé. 20 ressources Android vérifiées ; 92 tests, parcours navigateur et migration cache v51 positifs. Publication Raspberry autorisée, sauvegarde et conservation des données/archives vérifiées. Le bouton Local du site public ouvre effectivement le lanceur Android dans Firefox Pixel. Recette sans Internet et autres navigateurs animateur à compléter.

**Deux essais familiaux à cinq téléphones analysés — [P49](../experiments/P49_ESSAIS_FAMILLE_5_TELEPHONES.md).** Quatre joueurs et un animateur, deux séries musicales : 40 réponses confirmées retrouvées dans SQLite, sans doublon observé, deux collectes complètes. Les deux salles sont hébergées sur la Raspberry ; le deuxième essai via le point d’accès du Pixel ne valide pas l’hébergement Android isolé. Pause suivie d’une commande de reprise après environ 0,17 seconde ; protection contre activation rapprochée à prévoir. Mauvais code sans message visible non traçable dans la collecte par salle : diagnostic avant inscription à compléter. Safari, Samsung Internet et Firefox ont participé au deuxième parcours Raspberry ; recette HTTP locale toujours distincte.

**Guide HTML publié en 0.39 — [P48](../experiments/P48_GUIDE_FAMILIAL_HTML.md).** [Guide familial public](https://jeu.ddns.net/guide-famille), liens à la création et dans Diagnostic animateur ; lecture mobile et migration v50 vérifiées. HTML généré depuis les fiches Markdown, sans script ni service externe. Déploiement sauvegardé, données et archives conservées. APK 0.39 compilé ; installation Pixel en attente de disponibilité.

**Version regroupée 0.38 déployée — [P47](../experiments/P47_DEUX_SERIES_MUSICALES.md).** Deux séries musicales de cinq questions sélectionnables à la création. Rinçage global P46 inclus et copie du journal animateur conservée après nettoyage/recharge pour export. 92 tests positifs, deuxième série à trois clients Chrome positive, cache v49 vérifié et APK compilé. Déploiement sauvegardé, anciennes données et archives préservées ; contrôle public final positif (deuxième série, trois joueurs à 5 000 points, reprise, collecte et rinçage global). Installation locale sur Pixel encore à faire.

**Rinçage global préparé en 0.37, inclus dans 0.38 — [P46](../experiments/P46_RINCAGE_GLOBAL_JOURNAUX.md).** À la demande de l’utilisateur, le nettoyage des clients concerne toutes les parties et tous les chargements locaux, avec compteur d’événements. Copies collectées/archivées, accès et scores conservés. Anciennes interfaces ne confirmant qu’un effacement de salle signalées comme nécessitant une mise à jour. 92 tests et recette navigateur positifs ; publié dans la version regroupée 0.38 ci-dessus.

**Compléments 0.36 déployés — [P45](../experiments/P45_NETTOYAGE_ET_ACCES_RECENTS.md).** Laboratoire synchronisé chez les joueurs ; nettoyage explicite local ou par salle avec accusés, absents signalés et collecte conservée ; accès masqués après 24 heures sans utilisation et oubli manuel. Aucune purge des parties/réponses serveur. Tests navigateur ciblés et parcours musical positifs, 91 tests réussis, cache v47 vérifié et APK compilé. Déploiement Raspberry autorisé et vérifié sur salle synthétique publique ; données et archives préservées. Installation APK Pixel à faire lorsqu’il sera disponible.

**Essai familial préparé en 0.35 — [P44](../experiments/P44_LABORATOIRE_ET_QUIZ_MUSICAL.md).** Mode laboratoire dans Diagnostic, maintenance grisée hors laboratoire, collecte activée pour les nouvelles salles et description saisie avant création. Choix « Musique — tous les âges » : cinq questions, 5 000 points possibles. 87 tests positifs ; parcours Chrome à trois joueurs et export positif, quiz classique conservé, cache v46 vérifié. APK compilé, installation Pixel en attente de disponibilité. Version Internet déployée avec accord, sources/SQLite sauvegardés et anciennes données/archives conservées ; recette publique complète positive à trois joueurs : 5 000 points, reprise et collecte exportée. Voir [le protocole familial archivé](ESSAI_FAMILLE_MUSIQUE_2026-11-30.md).

**Version simplifiée 0.34 installée.** Diagnostic : « Kuikuiz 0.34 » et détails repliables (interface web44, cache attendu, cache réellement actif, version de l’hôte connue). Vérification HTTP sur Pixel positive, migration d’ancien cache vers v44 avec accès conservé positive. Les journaux gardent les révisions utiles ; la lisibilité persistante du message d’échec d’archivage est ensuite confirmée au toucher sur le Pixel, accès amont coupés.

**Collecte sans Internet puis envoi au retour du réseau validés — P43.** L’utilisateur confirme la réception du journal Redmi et l’export local avec les accès amont du Pixel coupés, puis l’enregistrement de cette collecte sur le serveur après retour d’Internet. Archive distante vérifiée par SSH. Correction 0.33/web43 installée : statut d’envoi distinct, persistant et ramené dans la vue ; test mobile simulant HTTP 503 et migration cache v43 positifs. Lisibilité de l’échec ensuite confirmée sur le Pixel en 0.34 (voir P43).

**Envoi Android vers la Raspberry activé — [P43](../experiments/P43_ENVOI_COLLECTE_ANDROID.md).** Récepteur et clé privée autorisés, sauvegarde et déploiement effectués, données de jeu conservées. APK 0.32 sur Pixel ; recette automatisée Chrome PC → Pixel → Raspberry positive, fichier privé vérifié et second envoi dédoublonné. 86 tests Node et migration cache v42 positifs. Collecte sur point d’accès isolé et envoi après retour Internet confirmés dans la recette manuelle ci-dessus.

**Partage et journaux HTTP — [P42](../experiments/P42_PARTAGE_ET_JOURNAUX_HTTP.md).** Schémas des deux configurations dans l’architecture, boutons Android HTTP/HTTPS explicites, lien et QR locaux avec code prérempli. APK 0.31 installé sur Pixel ; parcours automatisé Chrome PC/hôte Pixel positif : trois questions, 3 000 points après recharge, collecte reçue et export JSON groupé. Migration cache v41 positive, 85 tests positifs. Scan caméra Redmi avec code prérempli, collecte reçue et téléchargement JSON confirmés au toucher par l’utilisateur. La collecte sur point d’accès isolé a ensuite été validée dans P43 ; Safari local reste à vérifier. Aucun déploiement public.

**Prototype HTTP local — [P41](../experiments/P41_PREPARATION_HTTP_LOCALE.md).** Préparation en mémoire et SHA-256 injecté, 85 tests positifs. APK 0.30 installé sur Pixel ; parcours Chrome PC positif avec hôte Android, puis via son point d’accès : préparation, trois questions, 3 000 points conservés après recharge, aucune requête extérieure observée. Route Wi-Fi locale confirmée ; accès amont du Pixel coupés selon l’utilisateur, Ethernet du PC conservé pour l’assistance. Recette au toucher déclarée positive avec Pixel animateur et Redmi joueur, jusqu’aux 3 000 points après recharge. Safari local et médias de question restent à valider. Aucun déploiement sur le jeu public.

**Revue HTTPS Pixel seul terminée — [P40](../experiments/P40_REVUE_HTTPS_PIXEL_SEUL.md).** Audit et sources actuelles ne fournissent pas de parcours supporté satisfaisant toutes les contraintes. Recommandation : expérience HTTP/ws locale bornée, déjà acceptée comme repli, avec préparation adaptée et moteur inchangé. Aucun déploiement ni nouveau test HTTP complet effectué par cette revue. Niveau de raisonnement moyen adapté à la prochaine implémentation bornée, à réévaluer en cas de nouvelle difficulté d’architecture.

**Investigation Pixel local hors laboratoire — [P39](../experiments/P39_PIXEL_LOCAL_HORS_LABORATOIRE.md).** Audit SDK 35 exécuté, documentation officielle examinée, sonde DNS préparée. Aucun réglage DNS du hotspot identifié dans les API examinées ; pas de conclusion runtime ni d’impossibilité universelle. Aucun téléphone détecté par ADB au relevé. Prochaine étape : relever passerelle/DNS du hotspot Pixel, refaire sans Internet et tester le chemin de résolution avant tout nouveau certificat. La fiche d’essai terrain est différée à la prochaine séance à la demande de l’utilisateur.

**Redémarrage propre en Ethernet vérifié — [P38](../experiments/P38_REDEMARRAGE_RASPBERRY_ETHERNET.md).** Nouveau démarrage constaté, jeu et HTTPS/WSS publics revenus automatiquement à .33. Dix-neuf salles, quarante-trois réponses et cinq archives strictement conservées ; quinze sessions comparées hors repère monotone de démarrage. Confirmation visuelle animateur/joueur positive : reconnexion, question en pause et données conservées sans rechargement.

**Passage de Quizcotte en Ethernet en cours :** eth0 à 192.168.1.33, trafic PC via Ethernet, Wi-Fi inactif au relevé. Les écoutes HTTPS/HTTP-01 ont été adaptées de .34 à .33 et HTTPS/WSS locaux sont positifs. Réservation DHCP Ethernet et destination des règles Livebox à confirmer avant reprise publique ; le changement d’interface correspond à une autre adresse MAC. Archives préservées. Le redémarrage contrôlé reste à terminer après stabilisation de ce montage.

## HTTPS public : premier jalon validé

**Jeu public désormais déployé — P35.** https://jeu.ddns.net sert le quiz complet. Quiz automatisé public positif (3 000 points, confirmations, doublons, reconnexion), 79 tests réussis. Recette manuelle déclarée positive : Pixel animateur, Raspberry hôte, PC/iPhone/Redmi joueurs. Codes publics aléatoires à six chiffres et limites d’essai ; nouvelle base Raspberry distincte. Collecte publique d’essai autorisée par configuration depuis web31, à activer explicitement par l’animateur de chaque salle ; recette physique restante. Reconnexion et hors ligne iPhone restent à tester séparément. Voir [P35](../experiments/P35_JEU_HTTPS_PUBLIC_RASPBERRY.md) ; les résultats de sonde ci-dessous décrivent le jalon précédent.

**Safari iPhone : première sonde positive le 29 novembre.** Sur iPhone 15 Pro, iOS 26.6.2 déclaré, en données mobiles uniquement (sans Wi-Fi local), l’utilisateur confirme l’ouverture de https://jeu.ddns.net sans erreur et un pong WSS. Le quiz complet est ensuite déclaré positif dans P35 ; préparation hors ligne restant à tester. Voir [P34](../experiments/P34_HTTPS_PUBLIC_RASPBERRY.md#première-recette-safari-iphone--29-novembre-2026).

**Reprise Safari après quiz validée manuellement :** rechargement, retour après changement d’application et coupure/retour des données mobiles sans rechargement, avec accès et 3 000 points conservés. Essais sur classement final ; question en cours, verrouillage et hors ligne restent distincts : [P35](../experiments/P35_JEU_HTTPS_PUBLIC_RASPBERRY.md#reprise-safari-après-le-quiz).

[P34](../experiments/P34_HTTPS_PUBLIC_RASPBERRY.md) : HTTPS et pong WSS initialement validés avec la sonde, certificat public Let’s Encrypt, DynDNS Livebox et renouvellement planifié. Reprise de la sonde après redémarrage validée ; reprise du nouveau serveur de jeu après redémarrage restant à recetter.

Ce document présente l’état actuel et les prochaines tâches. Les règles sont dans [les spécifications](../SPECIFICATIONS.md), les contraintes dans [l’architecture](../ARCHITECTURE.md) et les inconnues dans [les questions ouvertes](../QUESTIONS_OUVERTES.md). L’ancien suivi chronologique est conservé dans [l’archive du 28 novembre](ETAT_DES_LIEUX_HISTORIQUE_2026-11-28.md), les preuves dans [les expériences](../experiments/README.md).

## Journalisation réseau enrichie

Web38/cache v38 : transitions réseau, fermeture/réidentification, visibilité et reprise de session rattachées à la salle, horodatage et durées locales conservés dans la collecte. Pas de détection directe du verrouillage. Tests Node et navigateur positifs ; recette physique des nouvelles traces restante. Voir [P37](../experiments/P37_JOURNAL_CONNEXION_VISIBILITE.md).

## Archivage des journaux

Le bouton « Enregistrer la collecte sur la Raspberry » est déployé en web32/cache v32 sur le serveur public d’essai. Archives privées hors routes web, droits animateur et quotas, accusé après synchronisation. 81 tests et parcours navigateur positifs ; recette physique restante. Voir [P36](../experiments/P36_ARCHIVAGE_JOURNAUX_RASPBERRY.md).

## Prototype disponible

**À surveiller : disponibilité réseau de Quizcotte.** Deuxième perte de connexion signalée le 29 novembre malgré une Raspberry allumée, cause non établie. Retour après redémarrage : adresse 192.168.1.34, réservation DHCP déclarée dans la Livebox, démarrage automatique des écoutes et HTTPS/pong WSS publics positifs. Recette iPhone à reprendre ; stabilité à surveiller. Journaux du démarrage précédent non disponibles par journalctl : [incident P34](../experiments/P34_HTTPS_PUBLIC_RASPBERRY.md#incident-réseau-récurrent--29-novembre-2026).

**Version Android installée : 0.29-experiment ; cache v20.** Buzzer recetté sur Pixel/Redmi ; préparation du Pixel depuis la Raspberry en cours de recette. La recette physique des ajouts 0.27 est reportée à la prochaine séance. Une compilation ou un test PC ne vaut pas validation sur téléphone.

Le même moteur TypeScript autonome fonctionne dans les adaptateurs Node et Android, sans Node.js embarqué. Le parcours jouable comporte trois questions à choix unique, chronomètre autoritaire, pause, clôture automatique lorsque tous les joueurs initiaux ont répondu ou à l’échéance, scores cumulés, correction et podium partagé. L’animateur garde la main sur le classement et la question suivante.

SQLite conserve état et réponses ; l’accusé suit le commit et les retransmissions identiques sont dédoublonnées. La reprise après arrêt utilise le dernier checkpoint durable et attend une reprise explicite. L’hôte technique peut être distinct de l’animateur.

| Ensemble | État constaté | Preuve / limite |
|---|---|---|
| Interface et podium partagés | Recette Pixel/Redmi Chrome positive, podium joueur automatique | P24 et suivi historique ; pas de synchronisation des animations à la milliseconde |
| Préparation des ressources | Empreintes, relecture du cache, état prêt et revalidation avant lancement intégrés ; parcours complet Chrome/Firefox Redmi positif en 0.22 | [P27](../experiments/P27_PREPARATION_RESSOURCES.md) ; exclusion des non-prêts non implémentée, médias de quiz à étendre |
| Journal local | Consultation, export nommé par rôle/pseudo et conservation après recharge confirmés manuellement | [P28](../experiments/P28_JOURNAL_DIAGNOSTIC.md) ; fermeture complète distincte |
| Collecte laboratoire | Réception automatique, export groupé, absent signalé et retour réseau confirmés sur Pixel/Redmi | [P29](../experiments/P29_COLLECTE_LABORATOIRE.md) ; export partiel à confirmer, collecte mémoire uniquement |
| Reconnexion 0.26 | Déconnexion détectée en ~9 s, reconnexion en ~5 s, partie/score conservés sans recharge, nouvelle collecte reçue | [P30](../experiments/P30_RECONNEXION_RAPIDE.md) ; un essai manuel, aucune garantie de délai |
| Fiche d’essai et journal serveur 0.27 | Implémentés Node/Android ; 66 tests, parcours navigateur, cache et compilation réussis ; APK installé | [P31](../experiments/P31_CONTEXTE_ESSAIS_JOURNAL_SERVEUR.md) ; recette physique restante, coût multi-téléphones non mesuré |
| Raspberry Quizcotte | Pi 3 Model B, aarch64 ; jeu Node/SQLite HTTP/ws et parcours PC animateur/Redmi positifs | [P26](../experiments/P26_RASPBERRY_JEU_DNS.md) ; DNS de sonde, pas de solution publique HTTPS validée |
| Charge | 30 joueurs simulés, sans perte ni double comptage des réponses confirmées dans les scénarios testés | Ne prouve ni capacité du point d’accès ni comportement de 30 téléphones, ni coût de la collecte laboratoire |

## Réseau : preuves à garder séparées

Des parcours HTTPS/WSS sans Internet ont réussi en laboratoire sur le point d’accès Pixel, avec certificat de test et conditions consignées dans P20/P21/P22. Les recettes ultérieures sur le Wi-Fi maison ne sont pas requalifiées en essais hors Internet.

La préparation est une règle commune aux modes Internet, local autonome et connexion limitée. La cible prévoit aussi un premier accès depuis l’hôte préparé sans Internet. Le certificat, la résolution DNS et l’accès réseau permettant ce parcours pour de vrais utilisateurs restent à résoudre. Un domaine acheté ne garantit pas la résolution hors Internet ; une configuration DNS manuelle n’est pas le parcours produit retenu.

L’étude [P25](../experiments/P25_HTTPS_WSS_HORS_LABORATOIRE.md) et les sondes donnent des résultats partiels : transport Chrome Redmi positif dans le montage local étudié, échec Firefox de cette sonde distinct des quiz HTTPS déjà réussis. La distribution locale universelle reste à démontrer ; la sonde P34 puis le quiz automatisé public P35 sont validés.

## Prochaines tâches

1. **Safari iPhone en HTTP local**, lorsqu’un appareil sera disponible : premier accès depuis le point d’accès, préparation, quiz, reprise et journaux. Safari Internet a déjà été recetté ; cette preuve ne valide pas le montage local. Aucun certificat de laboratoire pour ce test HTTP.
2. **Essai terrain avec cinq ou six téléphones** à partir de la fiche ci-dessous, puis analyse des exports. Relever les temps et incidents ; vérifier les invariants de conservation et de dédoublonnage. La collecte et l’envoi Android sont acquis dans les conditions P43, leur coût à plusieurs clients reste à mesurer.
3. **Préparation et consommation de vrais médias de question** : commencer par une image, vérifier qu’elle est réellement utilisée depuis les ressources préparées, puis mesurer mémoire et transferts. L’exclusion d’un joueur non prêt avant lancement reste à réaliser ; ne pas contourner le blocage de préparation.
4. **Buzzer à plusieurs joueurs**, puis intégration aux questions selon les règles validées : le premier mode Buzzer et sa reconnexion ont déjà été recettés sur Pixel/Redmi ; ordre de buzz rapprochés, cycle de vie et montée en charge restent distincts. Réarmement manuel conservé.
5. **Élargir progressivement** vers environ dix puis trente appareils lorsque disponibles. Garder la veille prolongée de l’hôte et la durabilité des collectes Android au programme, sans en faire les prochains blocages.

Aucune nouvelle infrastructure choisie. Achats, déploiements et secrets gardent leurs accords distincts ; seuils de performance à définir après mesures.

## Prochaine séance terrain

La [fiche pour cinq ou six téléphones](../FICHE_ESSAI_MULTI_TELEPHONES.md) est prête : préparation, relevé des versions/réseaux, quiz, reprise en pause et récupération des journaux. Aucun téléphone disponible le 30 novembre au moment de la reprise ; aucune nouvelle recette physique annoncée. Priorité appareil restante : Safari HTTP local lorsque l’iPhone sera disponible, puis essai à plusieurs participants.

## Fonctions encore absentes ou partielles

Création de quiz, comptes, manches/équipes complètes, QCM multiple et texte dans le moteur, audio/vidéo de quiz, statistiques détaillées et relais de projection. Les types supplémentaires de l’atelier visuel sont des simulations. Le journal serveur et les collectes existent en mémoire ; l’archivage privé Raspberry et l’envoi depuis Android sont intégrés dans P36/P43. La file durable Android et la synthèse automatique des incidents restent à développer. Aucun hébergement iPhone validé, le jeu expérimental est désormais déployé sur Internet selon P35.

## Entretien du dépôt

Les synthèses sont rangées par rôle : exigences, architecture, état actuel, questions et expériences. Les historiques restent archivés. Les fichiers actifs portent des commentaires de responsabilité et des explications aux points délicats ; les noms « mock » et les dossiers existants sont conservés.

Renommer les chemins, classer tout tooling ou séparer les sondes de l’écran Android reste un rangement facultatif distinct. Aucun nettoyage de .tools, artifacts, des certificats ou des bases ; aucun déplacement de code.

Vérifications du rangement documentaire et des commentaires : 66 tests existants réussis, parcours navigateur et cache hors ligne positifs, compilation Android réussie. Contrôle d’identité du code hors commentaires et de l’empreinte moteur effectué. Manifeste public régénéré pour les nouveaux octets commentés, sans changement de version applicative ni installation sur les téléphones. La recette physique des ajouts de diagnostic (désormais en 0.28) et l’essai iPhone restent à faire. Voir [le guide de lecture](../LIRE_LE_CODE.md).

## Mode Buzzer — préparation 0.28

Choix Quiz/Buzzer dans la création existante, même accueil et code, panneau Buzzer, premier et ordre des suivants, réarmement manuel, doublons/reconnexions et état SQLite durable intégrés. Le moteur TypeScript buzzer est distinct mais partagé exactement entre Node et Android ; le moteur quiz et les anciennes salles sont conservés. [P32](../experiments/P32_BUZZER_INTEGRE.md) suit les preuves et limites, notamment le réglage de collecte à 1,5 seconde et les essais sur téléphones encore nécessaires.

Première recette tactile 0.28 Pixel animateur/hôte et Redmi joueur positive : premier armement/buzz, confirmation affichée, désactivation du bouton, réarmement manuel et nouveau buzz unique. Reconnexion physique Redmi sans recharge également confirmée : statut connecté, buzz et position conservés sans doublon. Délai non mesuré ; buzz rapprochés de plusieurs téléphones, redémarrage natif et fonctionnement sans Internet restent à tester séparément.

## Préparation depuis la Raspberry — 0.29

[P33](../experiments/P33_PREPARATION_HOTE_RASPBERRY.md) ajoute publication réservée à l’hôte, format commun, contrôle d’intégrité, activation SQLite privée et provenance des nouvelles salles. Source dédiée sur Quizcotte : port 4191, distinct du jeu/DNS existants. 76 tests, parcours navigateur et cache v20 positifs, APK installé. Préparation Android, arrêt de la source puis démarrage HTTPS/WSS Pixel et relecture de la copie locale positifs. Recette manuelle salle 1248 réussie : Pixel hôte/animateur, Redmi et PC joueurs, trois questions, 3 000 points chacun ex æquo et podium partagé. Source de paquets arrêtée avant le jeu ; aucune coupure globale d’Internet. Autorité publique de laboratoire ajoutée avec accord à CurrentUser\\Root sur Windows pour cet essai ; retrait après tests restant à effectuer, empreinte précisée dans P33.
