# Kuikuiz — bilan de consolidation et preuves

**3 décembre 2026.** Audit du commit `f7d7068` (0.48/web59/cache v59). Dépôt propre à l’entrée ; aucune modification locale préexistante à préserver. Ce document porte l’audit détaillé, pas le suivi quotidien : lire [PROGRESS.md](../../PROGRESS.md), puis les [spécifications](../SPECIFICATIONS.md), l’[architecture](../ARCHITECTURE.md) et les [questions ouvertes](../QUESTIONS_OUVERTES.md).

## Périmètre et méthode

Inventaire de 263 fichiers suivis et 87 Markdown initiaux, dont 61 documents sous `docs/experiments/` et cinq archives ; historique de référence sur la branche `main`, 42 commits. Analyse automatisée du corpus complet pour les chemins, liens, en-têtes et formulations de statut ; relecture approfondie des documents de référence, rapports déterminants et frontières du code : moteurs, projection/protocole, transactions, orchestration, préparation, lanceur/reprise, réseau, journaux et construction. Cette consolidation n’est pas une preuve formelle du code ni une nouvelle recette exhaustive de tous les anciens protocoles.

Les échanges accessibles ont servi à recouper les décisions, puis celles-ci ont été rattachées aux documents et rapports. Les anciennes conversations absentes, les journaux privés non versionnés et l’état présent des appareils ne sont pas supposés disponibles. Aucune nouvelle inspection de la Raspberry ou du Pixel pour cet audit.

Avant réécriture, les états cumulés de l’architecture, des questions, de l’état des lieux et du README Android ont été conservés dans les archives existantes, avec liens relatifs adaptés. Aucun fichier supprimé. Les rapports d’essais gardent leurs versions et leurs réserves : une validation ultérieure n’efface pas un échec ancien.

## Informations consolidées

| Source de vérité documentaire | Ce qu’elle porte |
|---|---|
| [AGENTS.md](../../AGENTS.md) | Ordre de lecture, travail, tests, documentation et autorisations |
| [PROGRESS.md](../../PROGRESS.md) | Situation, limites, dette, priorités et reprise |
| [README.md](../../README.md) | Installation, lancement, prérequis, dépendances externes et prompt de reprise |
| [SPECIFICATIONS.md](../SPECIFICATIONS.md) | Exigences validées et distinction prototype/MVP produit |
| [ARCHITECTURE.md](../ARCHITECTURE.md) | Deux transports, composants, décisions et solutions écartées |
| [LIRE_LE_CODE.md](../LIRE_LE_CODE.md) | Points d’entrée et chemin d’une confirmation |
| [QUESTIONS_OUVERTES.md](../QUESTIONS_OUVERTES.md) | Ce qui reste réellement à arbitrer ou éprouver |
| [Index des expériences](../experiments/README.md) | Preuves datées, limites et historiques |

Le prototype conserve des chemins `mock` et un hôte actif dans `experiments/`. Leur nom ne signifie pas que les WebSockets ou SQLite sont fictifs. L’atelier `apps/web/layout` est au contraire une simulation de présentation.

## Incohérences et écarts relevés

| Sujet | Écart identifié | Traitement / réserve |
|---|---|---|
| État courant | 0.48 en tête, puis 0.29 « installée », cache v20, tâches déjà accomplies | Suivi courant dans PROGRESS ; état accumulé archivé, non perdu |
| Dates et références | Synthèses référencées au 23–29 novembre avec des ajouts du 3 décembre | Date de consolidation explicite ; chaque preuve garde sa date propre |
| iPhone/Safari | Certaines questions disaient encore « pas de résultat acquis » | P35 et P49 établissent le joueur Safari public ; aucune extrapolation à l’hôte iOS ou à HTTP local |
| Navigateur iPhone | Chrome déclaré dans le premier essai familial, traces proches de Safari et ancienne interface | Attribution maintenue incertaine ; matrice actualisée sans inventer de nouvelle validation |
| Transport | HTTPS encore présenté comme uniquement de laboratoire et comme piste toujours prioritaire pour Pixel seul | HTTPS public et HTTP local distingués ; étude P40 puis repli P41 retenus, essais TLS privés conservés comme historiques |
| Buzzer et QR | « À développer » / « vrai QR » alors que premier buzzer et QR existent | Capacités présentes distinguées du buzzer dans les questions, encore absent |
| Android | README historique 0.8, SDK 35, entrée sonde et base v2 | README courant : SDK 36, lanceur HostingActivity, base du jeu v4 ; ancien README conservé |
| Persistance | Contrat de sonde isolée sans checkpoint périodique lu comme description du jeu actuel | Portée du contrat précisée ; jeu multi-question et adaptateurs à checkpoints référencés |
| Collecte | Effacement « de cette partie » et recette P31 toujours attendue | Rinçage global clients P46, archivage P36/P43, lots P58 et traces P60 consolidés ; mémoire ≠ disque |
| Réseau | Point d’accès assimilé à un hôte local ou Internet coupé présenté comme obligatoire | Destination/hôte distingués du Wi-Fi ; Internet permis en local, isolement comme preuve ponctuelle |
| Version npm / manifeste | `0.0.0` npm et `androidValidated: false` pris pour état de l’application | Placeholders/build sans attestation ; version applicative et preuves physiques séparées |
| Organisation | Plan initial avec workspaces, `android-host`, `tests/load` et modules non créés | Plan marqué historique ; architecture actuelle cartographiée, aucun dossier déplacé pour la faire correspondre |
| Commentaires de code | Quelques en-têtes restent attachés au premier lot : par exemple `serve-public-game.mjs` annonce « sans collecte » alors que l’option existe | Comportement réel expliqué dans l’architecture ; commentaires source non modifiés dans ce lot documentaire |
| MVP | Périmètre prototype confondu avec produit minimal livré | Prototype identifié ; frontière et acceptation du MVP produit encore à arbitrer |
| Fins de ligne | Manifeste de préparation différent dans l’archive Git LF et le checkout Windows CRLF | Régénération dans le checkout courant documentée ; aucune modification de code ou politique de fins de ligne |
| Charge | Résultats historiques positifs mais timeout lors du premier test propre de cet audit | Échec conservé, relances séparées ci-dessous ; cause non établie, aucun délai ni test modifié |

Les incidents de mauvais code avant inscription et de pause/reprise rapprochées ne sont pas déclarés résolus. Les fenêtres de reprise de 24 h ne constituent pas une politique de purge. Les seuils de performance, la stabilité de tous les hôtes et la capacité physique ne sont pas inférés des tests PC.

## Vérifications réellement exécutées pendant la consolidation

Copie de travail indépendante créée par `git archive` de `f7d7068`, sous `.tools/consolidation/clone-f7d7068`. Aucun outil privé, certificat, base, SDK ou `node_modules` d’origine copié dans cette copie. Son installation utilise seulement `package.json`, le lockfile et le cache npm local pour éviter un téléchargement externe.

| Vérification du 3 décembre | Résultat et portée |
|---|---|
| Node/npm et dépendances installées | Node 24.22.1, npm 11.19.1 ; versions directes conformes au lockfile |
| `npm ci --offline --ignore-scripts` dans la copie propre | Réussi, quatre dépendances installées ; cache disponible sur ce PC, pas une preuve de téléchargement depuis une machine vierge |
| Première suite `npm test` dans cette copie | **104/105**, timeout « Message attendu absent » du scénario 30 joueurs ; durée totale environ 189 s |
| Relance isolée du scénario 30 joueurs | **1/1**, 90 réponses confirmées et dédoublonnées ; environ 57 s ; mêmes code et délais |
| Seconde suite complète dans cette copie | **105/105**, environ 29 s ; ne supprime pas le premier échec |
| Quiz navigateur complet Chrome, hôte Node temporaire | Réussi : trois questions, deux joueurs, pause/reprise, recharge, nouvelle partie et 3 000 points |
| Création/reprise navigateur depuis le lanceur | Réussi : même salle et pause conservée, accès absent explicite et absence de création implicite |
| Migration du cache dans Chrome | Réussie : ancien v20 vers v59, accès conservés |
| Sélection réseau Java pure sur le poste existant | Réussie, JDK local ; pas une recette de point d’accès physique |
| TLS local sur le poste existant | **5/5**, fichiers TLS existants et serveurs éphémères ; pas de certificat créé, magasin modifié ou appareil contacté |

Les parcours navigateur ont été exécutés dans la copie propre avec Chrome fourni par le PC, sans `KUIKUIZ_ORIGIN` distant. La compilation Android, les tests physiques, l’envoi de journaux et le déploiement n’ont pas été relancés. Leurs derniers résultats demeurent ceux de P60/P61.

Le timeout du premier passage n’indique pas à lui seul une perte de réponse confirmée ; il révèle une limite de reproductibilité à diagnostiquer. La charge disque/CPU ou le chemin de test peuvent être des hypothèses, pas une cause prouvée. Le harnais possède un budget expérimental de 15 s pour cette campagne, pas un seuil produit à relever silencieusement.

## Dépendances extérieures et capacité de reprise

Un clone peut reconstruire les artefacts et faire fonctionner Node avec des données de test : vérifié dans la copie propre. Le prochain agent dispose des règles, de l’architecture, des sources, du lockfile et des tests. Aucune connaissance essentielle nouvelle ne doit rester uniquement dans la conversation.

Restent extérieurs au dépôt : navigateur, outils Java/Gradle/SDK et caches, signature debug existante, configurations et clés SSH/TLS, provisionnement Android de source/archives, données et journaux privés, sauvegardes, règles de box/DDNS et appareils. La chaîne de livraison distante a en outre utilisé des scripts privés `.tools/` ; elle n’est pas intégralement reproductible depuis un clone. Les scripts shell de démarrage/renouvellement sont versionnés, leurs configurations ne le sont pas.

Le passage à une autre interface Codex ne prouve ni le transfert des conversations, ni l’accès au PC, au réseau domestique ou à ADB depuis le téléphone. Ces accès et le mode d’exécution devront être vérifiés. Aucun nouveau choix de cloud ou de télécommande n’est effectué ici.

## Confidentialité, fichiers et Git

L’inspection des noms de fichiers suivis et des marqueurs de clé privée n’a trouvé aucun candidat de clé/configuration privée parmi les fichiers suivis. Ce contrôle ciblé n’est pas un audit exhaustif de sécurité ou de données personnelles ; les rapports publics restent des résumés, les exports privés ne sont pas recopiés.

`.gitignore` gardait déjà `.tools/`, `artifacts/`, builds et APK. Des protections sont ajoutées pour clés/conteneurs privés, bases SQLite, `.env`, logs et noms de configurations de laboratoire ; aucune donnée existante supprimée. Les éventuels futurs certificats publics de fixture devront être explicitement revus plutôt que de lever globalement ces exclusions.

Les fichiers techniques jetables et outils privés ont été inventoriés sans nettoyage global. Les résultats d’audit et la copie de test restent sous `.tools/consolidation/`, ignorés. Les anciens scripts DNS/permissions sont déjà rangés sous `tooling/experiments/` ; les sondes Android et scénarios de portabilité restent nécessaires. Le guide HTML des essais est régénéré depuis la fiche mise à jour : c’est un artefact documentaire, aucun JavaScript, TypeScript, Java, Gradle ou lockfile n’est modifié par cette consolidation.

Contrôle final : 88 Markdown dont le nouveau PROGRESS et 458 références relatives ; toutes les cibles et ancres contrôlées existent. Un fichier nouveau et 22 fichiers existants modifiés, aucun supprimé. HEAD reste `f7d7068`. Empreintes comparées au relevé initial : aucun JavaScript, TypeScript, Java, Gradle, fichier de dépendances ou test modifié. Seul `guide-famille.html`, généré depuis la documentation, change dans `apps/` ; sa génération est idempotente et il référence bien 0.48/web59. `git diff --check` positif. Les protections `.gitignore` sont exercées et ne masquent aucun fichier déjà suivi ; lockfile, fixtures JSON publiques et `.env.example` restent admissibles. Aucun commit/push, déploiement, opération Git destructive ou suppression de fichier effectué.

### Fichiers documentaires de cette consolidation

Créé : `PROGRESS.md`.

Modifiés : `.gitignore`, `AGENTS.md`, `README.md` ; `docs/ARCHITECTURE.md`, `ETAT_DES_LIEUX.md`, `FICHE_ESSAI_MULTI_TELEPHONES.md`, `LIRE_LE_CODE.md`, `PLAN_PROTOTYPE_FAISABILITE.md`, `PROTOCOLE_COLLECTE_JOURNAUX.md`, `QUESTIONS_OUVERTES.md`, `SPECIFICATIONS.md`, `docs/pour l'humain/SCHEMAS_ARCHITECTURE.md` ; `docs/experiments/README.md` et `CHECKLIST_NAVIGATEURS.md` ; les quatre archives `ARCHITECTURE_HISTORIQUE_2026-11-25.md`, `ETAT_DES_LIEUX_HISTORIQUE_2026-11-28.md`, `QUESTIONS_OUVERTES_HISTORIQUE_2026-11-25.md` et `README_HISTORIQUE_2026-12-02.md` sous `docs/archives/` ; `experiments/android-local-pwa/android/README.md`, `packages/engine/README.md`, `packages/persistence/README.md` ; guide généré `apps/web/mock/guide-famille.html`.

Les outils et copies temporaires de vérification sont sous `.tools/consolidation/`, ignorés et non requis pour la reprise du code. Ils n’ont pas été supprimés. Le guide actualisé n’a pas été déployé ; le contenu distant reste celui du dernier déploiement rapporté. Ce bilan décrit les opérations de consolidation avant commit ; la mise en version locale a été demandée ensuite par le porteur le 3 décembre, comme indiqué dans PROGRESS.

## Arbitrages à ne pas prendre à la place du porteur

Périmètre et critères d’acceptation du MVP produit ; distribution/catalogue de quiz ; choix d’hébergement iOS ; ordre des fonctions restantes ; support navigateurs ; migrations ; conservation et suppression des données ; objectifs de performance après mesures. Aucun de ces points n’empêche de reprendre le travail Node ou de préparer les prochaines recettes bornées.

Recommandation : reprise autonome **possible pour le code Node et la documentation**, avec réserves explicites sur le harnais de charge ; reprise du laboratoire **conditionnée** aux outils, appareils et accès privés. Le prompt de reprise versionné est dans [README.md](../../README.md).
