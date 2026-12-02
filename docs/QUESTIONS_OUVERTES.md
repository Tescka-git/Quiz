# Kuikuiz — Questions ouvertes

Référence : 28 novembre 2026. Ce document regroupe les inconnues actuelles ; les décisions fonctionnelles validées sont dans [le cahier des charges](SPECIFICATIONS.md), les contraintes techniques dans [l'architecture](ARCHITECTURE.md). L'ordre de travail se lit dans [l'état des lieux](ETAT_DES_LIEUX.md).

Les résultats intermédiaires et anciennes attentes sont conservés dans [l'archive](archives/QUESTIONS_OUVERTES_HISTORIQUE_2026-11-25.md) et [les expériences](experiments/README.md). Une réussite sur un appareil ne vaut pas validation générale.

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

Le suivi détaillé des navigateurs reste dans [la checklist](experiments/CHECKLIST_NAVIGATEURS.md). Définir les versions minimales et la fenêtre de support avant toute déclaration de compatibilité.

## HTTPS/WSS et préparation hors ligne

**Cible clarifiée le 28 novembre :** préparation commune aux modes Internet, local et connexion limitée ; premier chargement de l'interface depuis l'hôte préparé possible avant lancement sans Internet. Cette cible fonctionnelle n'est pas encore une preuve technique. [P27](experiments/P27_PREPARATION_RESSOURCES.md) intègre un premier manifeste à empreintes, le contrôle du stockage et la réparation, avec invalidation par connexion et revalidation finale. Parcours 0.22 positifs sur Chrome/Firefox Redmi ; compléter avec iPhone, exclusion avant lancement, médias de question et limites de stockage ; corrections toujours non préchargées. La règle de lancement est décidée : blocage si préparation incomplète, tous modes confondus ; exclusion possible d'un joueur non prêt avant lancement, sans forçage pour les joueurs restants. Tester séparément préparation en ligne puis coupure et démarrage directement hors Internet, y compris navigateur neuf et reprise d'un joueur inscrit.

Étude initiale et protocole comparatif dans [P25](experiments/P25_HTTPS_WSS_HORS_LABORATOIRE.md). Premier contrôle sur PC seulement : HTTP/IP privée permet ws mais pas une origine PWA sécurisée. Résolution locale d'un domaine certifié et permissions depuis une origine HTTPS restent à démontrer sur téléphones.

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

Les règles sont validées dans [les spécifications](SPECIFICATIONS.md#mode-buzzer--règles-validées-le-25-novembre-2026). Le mode Buzzer des mêmes salles est intégré en préparation 0.28 ([P32](experiments/P32_BUZZER_INTEGRE.md)), avec réarmement exclusivement manuel. Recette physique et mesure à plusieurs téléphones restent à faire.

À éprouver : collecte des suivants réglée à 1,5 seconde, ergonomie, reprise native et coût sur plusieurs téléphones. À développer pour le quiz : commandes de jugement/proposition orale, exclusions après erreur et leur conservation, points, pause/reprise des médias et signal sonore. Le mode intégré aux questions reste distinct du premier mode Buzzer sans quiz. L’ordre est celui de l’hôte, sans promesse d’égalité parfaite de latence.

## Relais de projection et hébergement distant — différés

- Relais de projection en lecture seule pour une partie locale : choisir protocole sécurisé, association et droits ; ne publier que l'état révélable. La projection ne calcule pas les scores et sa panne ne doit pas arrêter le jeu local.
- Valider simultanément point d'accès Android, serveur local et connexion mobile sortante ; mesurer batterie et stabilité. Tester l'accès et la resynchronisation du navigateur d'entreprise, sans contourner ses politiques. Pilotage via relais non inclus.
- Aucun hébergeur choisi ni déploiement autorisé. PC personnel pour le développement ; Raspberry Quizcotte identifié (Pi 3 Model B, Lite aarch64), jeu LAN testé en HTTP/ws dans P26 ; mesurer sa capacité et comparer son accès HTTPS/WSS avec un éventuel hébergement Internet. Synology DS212j 256 Mo écarté.
- Un serveur Internet hébergeant une partie et un relais de projection restent deux rôles distincts. Le PC professionnel est un client navigateur, pas un hôte serveur local.

## Journal de diagnostic — suite du premier lot

Les journaux clients locaux, exports nommés et conservation après recharge sont intégrés et recettés ([P28](experiments/P28_JOURNAL_DIAGNOSTIC.md)). La collecte laboratoire et sa reprise sont intégrées ([P29](experiments/P29_COLLECTE_LABORATOIRE.md), [P30](experiments/P30_RECONNEXION_RAPIDE.md)). La fiche d’essai et le journal serveur Node/Android en mémoire sont implémentés en 0.27 ([P31](experiments/P31_CONTEXTE_ESSAIS_JOURNAL_SERVEUR.md)), mais leur recette physique reste à faire.

Restent ouverts : conservation durable des collectes et du journal serveur, coût mémoire/réseau sur dix ou vingt téléphones, synthèse automatique, mesures détaillées et signalement d’incident. La collecte mémoire doit être exportée avant arrêt ; un accusé de collecte ne vaut pas sauvegarde durable. Le mode laboratoire ne demande pas de confirmation individuelle ; le parcours de partage public reste distinct.

## Autres fonctions différées

- Conservation serveur des anciennes parties : la fenêtre de 24 heures de P45 ne concerne que l’affichage et la reprise automatique des accès locaux. Définir séparément archivage, durée de conservation et suppression des salles/réponses ; aucune purge automatique autorisée. Le quota serveur ne baisse pas quand une carte disparaît de l’accueil.

- Hébergement iOS/iPhone : **cible requise, développement différé**, confirmée le 2 décembre. Runtime du même moteur, serveur local, stockage, partage réseau, cycle de vie et chaîne Apple à étudier ; aucune faisabilité validée. L’animation web sur serveur distant est une recette distincte. Prévoir une solution de découverte/présentation du réseau propre à iOS ; pas de dépendance générale à la détection Android du point d’accès. Aucun choix Next.js associé.
- Création de quiz, autres types de questions et médias, vrai QR code, statistiques et comptes : découper les prochaines étapes du produit après les expériences prioritaires.
- Sélecteur d'historique des parties et parcours d'accès final : préciser le besoin avant développement.
- Collaboration : invitation par compte, lien ou combinaison ; priorité basse.
- Nom public Kuikuiz : vérifier marques, stores et domaines avant adoption. Publication éventuelle : PWA bêta d'abord, stores selon intérêt et faisabilité ; pas de publication autorisée par ce document.

Toute nouvelle technologie structurante ou transformation d'une hypothèse en exigence demande une validation explicite.
