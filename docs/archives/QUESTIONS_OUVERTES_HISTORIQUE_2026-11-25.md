> Archive au 25 novembre 2026 avant rangement. Les attentes et résultats sont ceux des étapes successives ; consulter [les questions actuelles](../QUESTIONS_OUVERTES.md) et [l'état des lieux](../ETAT_DES_LIEUX.md) pour la situation de référence.

# Kuikuiz — Questions ouvertes et pistes à explorer (v0.2)

Les points ci-dessous ne sont pas des décisions techniques définitives.

## Faisabilité prioritaire
- **P23 / Firefox Redmi 160.0.1** : HTTPS sans exception et quiz positifs après activation « Use third-party CA certificates » ; autorité de laboratoire déjà installée dans Android. Cache, hors Internet et reconnexion Firefox encore à tester. Incident historique Firefox Pixel distinct. Codes courts ajoutés à la maquette en préparation 0.16 ; stratégie de confiance finale à étudier. Voir [P23](../experiments/P23_FIREFOX_ANDROID.md).
- **P22 / résultat local complet 0.14** : trois questions, reconnexion sans rafraîchissement, révélations automatiques et classement 3 000/0 confirmés sur Pixel/Redmi, avec coupures amont des téléphones vérifiées manuellement avant/après. Pas de télémétrie indépendante, nouvelle veille ni charge physique dans ce lot. Les mentions de première question ci-dessous sont intermédiaires ; correction compteur 0.15 encore à installer.
- **P22 / 0.14 — répétition locale** : première question avec Redmi répondant et Tutu sans réponse, échéance et scores positifs, coupures amont des téléphones confirmées par l'utilisateur avant/après ; PC en ligne. Recette encore déclarative, sans trafic mesuré. Reconnexion et nouveau parcours complet sans Internet restent distincts de cette seule question. Compteur de réponses masqué au joueur en préparation 0.15 ; déploiement restant.
- **P22 / 0.14 — recette manuelle positive** : menu participant sans oubli d'accès, message après confirmation et révélation automatique à l'échéance avec Tutu sans réponse confirmés sur Pixel/Redmi (1 000 et 0 points). Les mentions de recette physique en attente ci-dessous décrivent les étapes antérieures ; réseau sans Internet non démontré par ce nouvel essai.
- **Parcours participant P22 / 0.14** : menu d'accueil et « Rejoindre une autre partie » ouvrent le formulaire, sans oubli préalable de l'ancien accès ; reprise par rafraîchissement conservée après inscription. Régression valide/périmé et cache positive sur PC. Sélecteur d'historique et parcours d'adressage/certificats final restent ouverts.
- **Actualisation P22** : révélation à l'échéance, message d'attente après confirmation et changement de salle joueur implémentés et testés sur Node/Chrome PC. Recette physique du nouveau moteur à compléter ; voir [P22](../experiments/P22_ECHEANCE_ET_PARCOURS_JOUEUR.md). Le parcours P21 avant échéance a été confirmé manuellement jusqu'à la reprise et aux scores attendus ; les mentions d'attente ci-dessous décrivent les étapes historiques.
- **P21 / interruption avant échéance sur 0.12** : réponse durable conservée après arrêt forcé, reprise en pause avec 27,611 s restantes, temps stable et HTTPS/WSS positifs. Écart observé estimation/checkpoint de 286 ms ; quantifier davantage précision et fréquence des checkpoints plutôt que promettre une reprise à l'instant exact. Confirmation visuelle et reprise du chronomètre encore attendues. Changement de salle joueur inaccessible hors fin : contournement par URL avec nouveau code, correction d'interface restante.
- **Résultat actualisé P21 / APK 0.11** : réponse confirmée vérifiée en SQL avant arrêt forcé puis identique après relance HTTPS/WSS, récupération et résultats confirmés par l'utilisateur. Question déjà expirée : tester encore arrêt pendant un chronomètre actif, reprise et absence de temps ajouté. Alerte réseau sur l'animateur Pixel signalée malgré une commande de reprise réussie : à reproduire. Les réserves réseau et les étapes intermédiaires ci-dessous restent historiques.
- **Redémarrage hôte P21** : un arrêt forcé révèle un démarrage partiel HTTPS sans WSS (`BindException`). APK 0.11 installé : réutilisation d'adresse et attente de disponibilité WSS, trois redémarrages forcés positifs en HTTPS/WSS. Confirmation de la réponse restaurée sur Redmi encore attendue ; test sur question déjà en pause, pas mesure de gel d'un chronomètre actif.
- **Réserve réseau P21** : Pixel retrouvé ensuite sur le Wi-Fi habituel avec réglage données mobiles activé, instant de retour inconnu. Les essais ultérieurs de reconnexion/veille ne prouvent pas l'absence d'Internet ; le quiz initial repose sur la confirmation utilisateur, sans mesure indépendante. Refaire une recette avec état réseau relevé.
- **Suite Redmi du 23 novembre** : retour sur le point d'accès et rafraîchissement retrouvent manuellement les 3 000 points ; idem après veille pendant la pause repas. Reconnexion automatique après veille à confirmer. Alerte réseau persistante corrigée dans les sources web et testée sur PC, pas encore installée sur Android ; voir P21. Rechargement hôte arrêté et interruption de l'hôte restent à tester sur Redmi.
- **23 novembre — Redmi sans Internet** : [complément P21](../experiments/P21_REDMI_CLOTURE_AUTOMATIQUE.md) positif selon confirmation manuelle : joueur Redmi sur point d'accès Pixel, accès amont des téléphones coupés, clôture automatique et 3 000 points. Reste à tester reconnexion, rechargement hôte arrêté et veille du Redmi, puis interruption de l'hôte. PC resté en ligne pour la conversation ; pas de télémétrie réseau après coupure. Retours de maquette consignés : messages cache/connexion, code labo simplifié et code masqué après entrée.
- **Complément P21** : [premier retour Redmi](../experiments/P21_REDMI_CLOTURE_AUTOMATIQUE.md) positif sur Wi-Fi habituel après installation explicite de l'autorité publique de laboratoire. La clôture automatique par effectif initial est implémentée et testée sur Node et Pixel WSS ; recette tactile Redmi de cette nouvelle version restante. Cache, point d'accès sans Internet et endurance du Redmi non validés.
- **Point d'accès HTTPS/WSS au 22 novembre** : [P20](../experiments/P20_WSS_POINT_ACCES_SANS_INTERNET.md) est positif en laboratoire sur Pixel 7 : PC isolé mesuré, contrôles TLS stricts et quiz, puis retour tactile Pixel à 3 000 points. Certificat de test à deux adresses et autorité déjà installée ; adresser encore changements d'IP, renouvellement et confiance sans préparation sur les appareils joueurs. Ne pas extrapoler à un deuxième téléphone, iOS/Firefox ou endurance.
- **Cache Pixel au 22 novembre** : [P19](../experiments/P19_RECETTE_CACHE_PIXEL.md) apporte une preuve automatisée Chrome sur le Pixel hôte en HTTPS : chargement après arrêt du serveur, reprise gelée avec réponse conservée et réparation ciblée du cache. L'utilisateur a terminé le parcours tactile ; ergonomie à retravailler ensuite, en donnant la priorité aux risques techniques et aux seuls défauts bloquant les essais. Pas de validation WSS du point d'accès sans Internet, iOS/Firefox ou deuxième téléphone.
- **Cache de l'interface au 22 novembre** : [P18](../experiments/P18_CACHE_INTERFACE_PC.md) valide sur Chrome PC le rechargement après arrêt du serveur, la préparation incomplète, la réparation et la reprise de connexion. Ne pas extrapoler à Pixel/iOS, à une installation PWA ou à HTTPS/WSS hors Internet sur le point d'accès. Les données de jeu et les confirmations restent sur l'hôte.
- **TLS Android au 22 novembre** : [P17](../experiments/P17_HTTPS_WSS_ANDROID.md) valide HTTPS/WSS en laboratoire sur le Wi-Fi habituel, y compris Chrome Pixel sans contournement TLS côté téléphone. Le certificat de test exige une autorité approuvée et couvre une IP fixe ; adresses du point d'accès, renouvellement et confiance sans installation pour les joueurs restent ouverts. Cache PWA et client sur un autre téléphone non validés.
- **Assemblage jouable au 22 novembre** : trois questions sur Node et Pixel hôte, cumul, droits, réponses réseau confirmées et reprise après arrêt forcé positifs dans [P16](../experiments/P16_MAQUETTE_TROIS_QUESTIONS.md). HTTP/ws sur Android seulement ; WSS, PWA complète hors ligne, endurance et capacité sur téléphones physiques restent ouverts. NanoHTTPD 2.3.1 reste limité à l'adaptateur HTTP expérimental.
- **Android hôte** : comment exécuter le moteur TypeScript commun avec un serveur WebSocket local ? Comparer les adaptateurs/environnements possibles et les restrictions du système.
- **PWA préchargée et réseau local** : vérifier les restrictions HTTPS/WSS, certificats, contenus mixtes, service workers, Android et iOS ; ne pas supposer que la seule installation de la PWA suffit.
- **Compatibilité navigateurs** : recette suivie dans `docs/experiments/CHECKLIST_NAVIGATEURS.md` : Chrome, Firefox et Samsung Browser sur Android ; Safari, Chrome et Firefox sur iOS. Firefox reste une cible, son incident TLS Pixel est différé mais doit être résolu avant déclaration de compatibilité. Versions minimales et fenêtre de support restent à définir.
- **Point d'accès Android** : vérifier expérimentalement le nombre de clients admis et la stabilité avec 30 téléphones.
- **Hôte Android distinct de l'animateur** : tester le cas d'un téléphone hôte appartenant à un joueur, y compris écran verrouillé, batterie, veille et bascule d'applications.
- **Fiabilité** : persistance des réponses confirmées, pause/reprise, reconnexion, restauration après interruption et cohérence des classements.
- **Tests** : 30 clients simulés ; progression physique avec Pixel + PC, quelques Android/iPhone puis une dizaine d'appareils accessibles. Un essai éventuel à 30 téléphones avec des collègues est reporté après maturité suffisante et ne bloque pas le développement initial. Ne pas annoncer 30 appareils réels validés à partir de dix. Instrumenter latence, jitter, pertes, synchronisation et reconnexion avant de définir les seuils.
- **Organisation validée** : expériences Android/PWA et portabilité du moteur dès le départ, indépendamment du prototype Node.js. Leur réalisation et leurs résultats restent à produire.
- **Runtime Android sans Node.js** : expérience AndroidX JavaScriptEngine 1.1.1 positive sur Pixel 7 / Android 17, même artefact et trace de sept étapes identiques à Node (voir `docs/experiments/P11_MOTEUR_ANDROID.md`). Compatibilité multi-appareils, intégration au service et choix final restent ouverts.
- **Preuve de portabilité** : exécuter exactement le même artefact JavaScript autonome sur Node.js et Android, vérifier son empreinte et les résultats métier attendus. Cette preuve ne couvre ni réseau, ni durabilité, ni arrière-plan, ni fonctionnement PWA hors ligne.
- **Contrôles du moteur** : sélectionner les outils d'analyse syntaxique et de graphe pour appliquer l'absence de dépendances d'exécution et d'API d'environnement, y compris via alias, réexportations, helpers ou polyfills.
- **SQLite** : adaptateur Node transactionnel (P12), reprise gelée (P13), puis première preuve SQLite Android positive sur Pixel après arrêt forcé post-commit et erreur d'écriture injectée (P14). Vérifier encore interruption en pleine transaction Android, fréquence/précision des checkpoints, intégration au réseau/service, coût et pannes matérielles. Voir `docs/experiments/P14_SQLITE_ANDROID.md`.

## Hébergement distant — non bloquant
- **Relais de projection pour une partie locale** : besoin validé le 21 novembre 2026. Choisir l'hébergement, le protocole sécurisé, l'association à la session et les droits de lecture ; aucun déploiement encore autorisé. Distinguer ce relais du serveur qui héberge une partie Internet.
- **Connectivité simultanée Android** : vérifier point d'accès Wi-Fi pour les joueurs, serveur local et connexion mobile sortante vers le relais ; mesurer les effets sur batterie, stabilité et charge.
- **Projection depuis l'entreprise** : vérifier les accès autorisés, la signalisation d'un affichage non actualisé et la resynchronisation après coupure. Une panne Internet ne doit pas interrompre la partie locale.
- **Périmètre projection** : lecture seule validée ; pilotage de la session depuis le PC via le relais non inclus. Vérifier que seuls les résultats déjà révélables sont publiés.
- Aucun hébergeur retenu. Tester d'abord sur PC personnel.
- Identifier le Raspberry Pi disponible (3 ou 4), sa mémoire, son OS et sa capacité à exécuter le serveur.
- Étudier un accès Internet sécurisé en HTTPS/WSS sans exposer imprudemment le réseau domestique ; comparer à un hébergement cloud économique.
- Synology DS212j 256 Mo : écarté pour cet usage.
- PC professionnel : navigateur + serveur distant uniquement, sous réserve des politiques réseau.

## Fonctionnalités différées / choix ouverts
- **Conventions du premier moteur** : confirmer la frontière exacte d'expiration (prototype : `t >= T` refusé) et la politique d'arrondi des scores (prototype : formule conservée sans arrondi). La cible ES2017 et le format script autonome restent expérimentaux jusqu'au test du runtime Android. Voir `packages/engine/README.md`.
- **Hébergement local sur iOS / iPhone — différé** : Android reste la cible du premier prototype hôte. Étudier ultérieurement une enveloppe serveur iOS, l'exécution du même moteur compilé, le réseau local, le cycle de vie/arrière-plan et la chaîne de construction Apple. Aucune faisabilité ni implémentation iOS hôte n'est validée. Cette piste est distincte de la participation des joueurs sur iPhone via la PWA, qui reste prévue et à tester. Aucun choix du framework Next.js n'est introduit.
- Méthode d'invitation des collaborateurs (compte, lien ou combinaison) : collaboration de priorité basse.
- Formule de crédit partiel QCM : gérer les cas limites, notamment zéro mauvaise option possible.
- Définir le périmètre précis du MVP jouable après validation des prototypes.
- Nom public : Kuikuiz favori provisoire ; vérifier marques, stores et domaines avant adoption.
- Publication publique éventuelle : PWA bêta d'abord ; stores ensuite selon intérêt et faisabilité.

## Registre des décisions
Les décisions validées sont documentées dans `SPECIFICATIONS.md` et `ARCHITECTURE.md`. Ne pas transformer une hypothèse de cette liste en exigence sans validation explicite.


---

## Questions ouvertes avant consolidation du 3 décembre 2026

> Copie conservée lors de la consolidation du 3 décembre 2026. Les statuts ci-dessous sont historiques ; consulter [PROGRESS.md](../../PROGRESS.md) pour le suivi courant.

# Kuikuiz — Questions ouvertes

Référence : 28 novembre 2026. Ce document regroupe les inconnues actuelles ; les décisions fonctionnelles validées sont dans [le cahier des charges](../SPECIFICATIONS.md), les contraintes techniques dans [l'architecture](../ARCHITECTURE.md). L'ordre de travail se lit dans [l'état des lieux](../ETAT_DES_LIEUX.md).

Les résultats intermédiaires et anciennes attentes sont conservés dans [l'archive](QUESTIONS_OUVERTES_HISTORIQUE_2026-11-25.md) et [les expériences](../experiments/README.md). Une réussite sur un appareil ne vaut pas validation générale.

## Recettes à compléter

| Sujet | Acquis à conserver | Question ou essai restant |
|---|---|---|
| Podium partagé | Bascule automatique et classement validés sur Pixel/Redmi Chrome en 0.20, parcours Firefox positif | Vérifier sur iPhone et à plus de participants ; ne pas rouvrir le jalon comme non testé |
| Navigateurs | Chrome Pixel/Redmi ; Firefox Redmi positif avec confiance de laboratoire | Quiz/préparation Firefox Redmi validés en 0.22 ; recette 0.27, hors Internet selon montage, incident historique Firefox Pixel, Samsung Browser et iOS |
| iPhone joueur | Participation PWA prévue, distincte de l'hébergement | Safari, Chrome et Firefox, stockage/cache, permissions réseau et HTTPS/WSS ; appareil annoncé pour un essai d’environ une heure le 29 novembre, sans résultat acquis |
| iPhone animateur et hôte local | Cible fonctionnelle explicitement confirmée le 2 décembre ; priorité initiale Android conservée | Recetter l’animation web distante ; étudier et éprouver séparément runtime du moteur partagé, serveur et stockage locaux, accès des joueurs via partage de connexion, adressage, permissions et cycle de vie iOS. Ne pas déduire ces capacités d’un essai iPhone joueur ni d’une API Android |
| Hors Internet | Parcours locaux positifs documentés avec leurs conditions | Répéter les parcours sur chaque navigateur/version en relevant les accès réseau ; ne pas extrapoler une recette déclarative à une mesure indépendante |
| Hôte appartenant à un joueur | Rôles animateur et hôte séparés | Endurance avec jeu simultané, changements d'application, batterie et écran verrouillé |
| Cycle de vie Android | Reprise et reconnexions testées sur Pixel/Redmi dans les scénarios consignés | Veille prolongée de l'hôte, diversité des appareils et restrictions système ; priorité différée |

Le suivi détaillé des navigateurs reste dans [la checklist](../experiments/CHECKLIST_NAVIGATEURS.md). Définir les versions minimales et la fenêtre de support avant toute déclaration de compatibilité.

## HTTPS/WSS et préparation hors ligne

**Cible clarifiée le 28 novembre :** préparation commune aux modes Internet, local et connexion limitée ; premier chargement de l'interface depuis l'hôte préparé possible avant lancement sans Internet. Cette cible fonctionnelle n'est pas encore une preuve technique. [P27](../experiments/P27_PREPARATION_RESSOURCES.md) intègre un premier manifeste à empreintes, le contrôle du stockage et la réparation, avec invalidation par connexion et revalidation finale. Parcours 0.22 positifs sur Chrome/Firefox Redmi ; compléter avec iPhone, exclusion avant lancement, médias de question et limites de stockage ; corrections toujours non préchargées. La règle de lancement est décidée : blocage si préparation incomplète, tous modes confondus ; exclusion possible d'un joueur non prêt avant lancement, sans forçage pour les joueurs restants. Tester séparément préparation en ligne puis coupure et démarrage directement hors Internet, y compris navigateur neuf et reprise d'un joueur inscrit.

Étude initiale et protocole comparatif dans [P25](../experiments/P25_HTTPS_WSS_HORS_LABORATOIRE.md). Premier contrôle sur PC seulement : HTTP/IP privée permet ws mais pas une origine PWA sécurisée. Résolution locale d'un domaine certifié et permissions depuis une origine HTTPS restent à démontrer sur téléphones.

- Choisir un parcours de confiance utilisable hors laboratoire : certificat reconnu, adressage, changement d'IP et renouvellement, sans installer manuellement une autorité sur chaque appareil joueur.
- Vérifier les contraintes de contexte sécurisé, permissions réseau local et service workers sur les navigateurs visés. Installer une PWA ne résout pas à lui seul ces contraintes.
- Clarifier l'expérience de mise à jour du cache et le diagnostic d'ancienne version ; distinguer interface disponible hors ligne et partie jouable avec son hôte.
- Le certificat actuel et les réglages Firefox sont des moyens de laboratoire, pas une décision de distribution.

## Fiabilité, portabilité et capacité

- Moteur partagé sans Node.js exécuté sur Pixel : élargir la compatibilité appareil/runtime et maintenir les contrôles d'imports, de dépendances transitives et d'artefact. Ne pas rouvrir ce jalon comme s'il n'avait jamais été testé.
- SQLite et confirmation réseau sont intégrés aux adaptateurs. Compléter les scénarios d'interruption en pleine transaction Android et les limites en cas de panne matérielle ; quantifier coût, fréquence et précision des checkpoints. La reprise durable ne promet pas le gel à l'instant exact de mort du processus.
- Mesurer latence, jitter, pertes/retards, synchronisation et reconnexion avant de fixer des objectifs chiffrés. Aucune réponse confirmée perdue ou comptabilisée deux fois reste un invariant.
- Trente clients simulés ne prouvent pas trente téléphones. Progresser vers quelques appareils, environ dix accessibles, puis trente physiques lorsque le prototype et la disponibilité le permettent. Mesurer notamment la limite réelle du point d'accès Android.
- Conventions de score à finaliser pour les futurs types : arrondi et frontière d'expiration (prototype : t >= T refusé), crédit partiel QCM et cas sans mauvaise option.

## Buzzer — premier lot intégré, suites à concevoir

Les règles sont validées dans [les spécifications](../SPECIFICATIONS.md#mode-buzzer--règles-validées-le-25-novembre-2026). Le mode Buzzer des mêmes salles est intégré en préparation 0.28 ([P32](../experiments/P32_BUZZER_INTEGRE.md)), avec réarmement exclusivement manuel. Recette physique et mesure à plusieurs téléphones restent à faire.

À éprouver : collecte des suivants réglée à 1,5 seconde, ergonomie, reprise native et coût sur plusieurs téléphones. À développer pour le quiz : commandes de jugement/proposition orale, exclusions après erreur et leur conservation, points, pause/reprise des médias et signal sonore. Le mode intégré aux questions reste distinct du premier mode Buzzer sans quiz. L’ordre est celui de l’hôte, sans promesse d’égalité parfaite de latence.

## Relais de projection et hébergement distant — différés

- Relais de projection en lecture seule pour une partie locale : choisir protocole sécurisé, association et droits ; ne publier que l'état révélable. La projection ne calcule pas les scores et sa panne ne doit pas arrêter le jeu local.
- Valider simultanément point d'accès Android, serveur local et connexion mobile sortante ; mesurer batterie et stabilité. Tester l'accès et la resynchronisation du navigateur d'entreprise, sans contourner ses politiques. Pilotage via relais non inclus.
- Aucun hébergeur choisi ni déploiement autorisé. PC personnel pour le développement ; Raspberry Quizcotte identifié (Pi 3 Model B, Lite aarch64), jeu LAN testé en HTTP/ws dans P26 ; mesurer sa capacité et comparer son accès HTTPS/WSS avec un éventuel hébergement Internet. Synology DS212j 256 Mo écarté.
- Un serveur Internet hébergeant une partie et un relais de projection restent deux rôles distincts. Le PC professionnel est un client navigateur, pas un hôte serveur local.

## Journal de diagnostic — suite du premier lot

Les journaux clients locaux, exports nommés et conservation après recharge sont intégrés et recettés ([P28](../experiments/P28_JOURNAL_DIAGNOSTIC.md)). La collecte laboratoire et sa reprise sont intégrées ([P29](../experiments/P29_COLLECTE_LABORATOIRE.md), [P30](../experiments/P30_RECONNEXION_RAPIDE.md)). La fiche d’essai et le journal serveur Node/Android en mémoire sont implémentés en 0.27 ([P31](../experiments/P31_CONTEXTE_ESSAIS_JOURNAL_SERVEUR.md)), mais leur recette physique reste à faire.

Restent ouverts : conservation durable des collectes et du journal serveur, coût mémoire/réseau sur dix ou vingt téléphones, synthèse automatique, mesures détaillées et signalement d’incident. La collecte mémoire doit être exportée avant arrêt ; un accusé de collecte ne vaut pas sauvegarde durable. Le mode laboratoire ne demande pas de confirmation individuelle ; le parcours de partage public reste distinct.

## Autres fonctions différées

- Conservation serveur des anciennes parties : la fenêtre de 24 heures de P45 ne concerne que l’affichage et la reprise automatique des accès locaux. Définir séparément archivage, durée de conservation et suppression des salles/réponses ; aucune purge automatique autorisée. Le quota serveur ne baisse pas quand une carte disparaît de l’accueil.

- Hébergement iOS/iPhone : **cible requise, développement différé**, confirmée le 2 décembre. Runtime du même moteur, serveur local, stockage, partage réseau, cycle de vie et chaîne Apple à étudier ; aucune faisabilité validée. L’animation web sur serveur distant est une recette distincte. Prévoir une solution de découverte/présentation du réseau propre à iOS ; pas de dépendance générale à la détection Android du point d’accès. Aucun choix Next.js associé.
- Création de quiz, autres types de questions et médias, vrai QR code, statistiques et comptes : découper les prochaines étapes du produit après les expériences prioritaires.
- Sélecteur d'historique des parties et parcours d'accès final : préciser le besoin avant développement.
- Collaboration : invitation par compte, lien ou combinaison ; priorité basse.
- Nom public Kuikuiz : vérifier marques, stores et domaines avant adoption. Publication éventuelle : PWA bêta d'abord, stores selon intérêt et faisabilité ; pas de publication autorisée par ce document.

Toute nouvelle technologie structurante ou transformation d'une hypothèse en exigence demande une validation explicite.
