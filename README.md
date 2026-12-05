# Kuikuiz

Prototype de quiz multijoueur : navigateur animateur/joueur, serveur Node.js ou hôte Android, moteur TypeScript partagé et réponses conservées dans SQLite.

Deux parcours existent : serveur Internet HTTPS/WSS et hébergement Android local HTTP/ws. La préparation des ressources ne remplace pas l’accès à l’hôte pendant le jeu. iOS est aussi une cible pour participer, animer et héberger ; son hébergement local reste à étudier.

Commencer par [AGENTS.md](AGENTS.md) et [PROGRESS.md](PROGRESS.md). Le [bilan de consolidation](docs/archives/ETAT_DES_LIEUX.md) distingue les preuves historiques, les vérifications nouvelles et les limites de reprise. Les anciens README sont conservés dans [l’archive](docs/archives/README_HISTORIQUE_2026-12-02.md).

## Démarrer sur PC

Avec Node.js 24 ou supérieur, depuis la racine du dépôt :

~~~powershell
npm.cmd ci
npm.cmd test
npm.cmd run dev:mock
~~~

Ouvrir http://localhost:4180. Cette commande démarre le serveur de développement PC ; elle ne déploie rien sur la Raspberry et ne démarre pas le point d’accès du téléphone.

Arrêter avec Ctrl+C dans ce terminal. Les données de démonstration sont créées dans `.tools/mock/quiz-v4.sqlite` ; ne pas effacer une base pour contourner une erreur d’empreinte moteur. La version npm `0.0.0` est un placeholder ; versions application et interface dans [PROGRESS.md](PROGRESS.md).

Les mêmes commandes s’écrivent `npm ci`, `npm test` et `npm run dev:mock` sur un shell Unix. Le socle Node n’utilise ni MariaDB, ni service SQLite séparé, ni Docker. Le dépôt possède un seul lockfile npm ; les sous-dossiers `packages/` ne constituent pas des workspaces npm configurés.

## Prérequis et versions vérifiables

| Usage | Dépendances du dépôt | Éléments à fournir hors Git |
|---|---|---|
| Node et moteurs | Node >= 24 déclaré ; audit avec Node 24.22.1/npm 11.19.1 ; TypeScript 6.0.3 ; `ws` 8.23.0 ; `qrcode-generator` 2.0.4 | Node/npm et accès initial au registre ou cache npm |
| Tests navigateur | `playwright-core` 1.65.1, sans navigateur téléchargé automatiquement | Chrome/Chromium compatible ; chemin par défaut Windows, variable `KUIKUIZ_CHROME` pour le remplacer |
| Android | JDK 17, Gradle 8.11.1, AGP 8.9.2, plateforme SDK 36 et Build Tools 35.0.0 | SDK/Gradle/JDK installés, caches Maven, appareil et autorisations de débogage |
| Adaptateur Android | AndroidX JavaScriptEngine 1.1.1, Java-WebSocket 1.6.0, NanoHTTPD 2.3.1, slf4j-nop 2.0.16 | Runtime JavaScriptSandbox réellement disponible sur l’appareil |
| Moteurs métier | Aucune dépendance d’exécution ; bibliothèques de compilation uniquement | Artefacts générés depuis les sources, pas un paquet à récupérer sur un autre PC |

Les versions résolues sont dans `package-lock.json` et les Gradle du projet. `compileSdk=36`, `targetSdk=35`, `minSdk=26` ne signifient pas que tous les Android 26 sont compatibles avec l’hébergement. Le Pixel est la preuve d’hôte principale. Détails et compilation : [README Android](experiments/android-local-pwa/android/README.md).

## Tests et préparation

Après `npm ci`, exécuter `npm test` avant les parcours : les tests moteur reconstruisent l’artefact requis par le serveur. `npm run dev:mock` le reconstruit également. Utiliser `npm ci` plutôt qu’une mise à jour des versions lors d’une reprise.

| Vérification | Commande depuis la racine | Limite |
|---|---|---|
| Règles, protocole, transactions, panne et 30 joueurs simulés | `npm.cmd test` | Aucun téléphone ni SDK requis ; peut être sensible aux délais du disque/ordonnanceur, voir le bilan |
| Quiz complet PC | `npm.cmd run test:mock:browser` | Chrome fourni séparément ; crée un hôte temporaire |
| Onze formats, pause des médias et reprise | `node tooling/test-formats-quiz-browser.mjs`, puis avec `--local-http` | Chrome sur Node. Le second parcours utilise la préparation en mémoire du mode HTTP local |
| Création et reprise depuis le lanceur | `npm.cmd run test:launcher:browser` | Simulation du navigateur, distincte du bouton natif |
| Mise à jour du cache | `node tooling/test-update-browser.mjs` | Chrome ; ne prépare pas un vrai téléphone |
| Chemin local | `npm.cmd run test:route:browser` | Par défaut Android simulé sur Node ; IPv4 LAN disponible nécessaire |
| Sélection réseau native pure | `npm.cmd run test:android-network` | JDK sous `.tools/jdk17`, exécutable Windows attendu par ce script |
| Préparer les assets Android | `npm.cmd run prepare:mock-android` | Régénère les artefacts et le manifeste ; ne compile ni n’installe un APK |
| TLS de laboratoire | `npm.cmd run test:tls` | Requiert les fichiers TLS privés/publics de `.tools/tls` ; hors test standard |

Exemple PowerShell pour un navigateur installé ailleurs :

~~~powershell
$env:KUIKUIZ_CHROME='C:/chemin/vers/chrome.exe'
npm.cmd run test:mock:browser
~~~

`KUIKUIZ_ORIGIN` fait viser plusieurs outils de test vers un hôte existant et **y crée des salles**. Ne pas le définir pour une simple vérification autonome. Les tests ADB/TLS/réseau ont des effets réels : lire leur en-tête et le rapport associé avant exécution. Aucun test PC ne remplace un essai à 30 téléphones physiques.

Les ressources sont liées à leurs octets par SHA-256. Les fins de ligne LF/CRLF peuvent modifier le manifeste après un clone ; reconstruire dans le checkout courant et contrôler le diff, plutôt que réutiliser un manifeste d’un autre environnement. Le moteur possède sa propre empreinte liée aux bases. Ne pas modifier une base pour accepter un nouvel artefact sans stratégie de migration.

## Se repérer

| Dossier | Emploi |
|---|---|
| [apps/](apps/) | Serveur Node et interfaces web ; « mock » désigne le prototype jouable |
| [packages/](packages/) | Moteurs et protocole partagés |
| [tests/](tests/) | Vérifications automatisées et scénarios nécessaires à la reproductibilité |
| [tooling/](tooling/README.md) | Construction, serveurs, essais et analyse des journaux |
| [tooling/experiments/](tooling/experiments/README.md) | Anciennes sondes ponctuelles DNS/permissions |
| [experiments/](experiments/README.md) | Hôte Android actif et autres supports de faisabilité ; dossier partiellement indispensable au fonctionnement actuel |
| [docs/experiments/](docs/experiments/README.md) | Essai en cours et procédures réutilisables |
| [docs/archives/](docs/archives/README.md) | Documents historiques conservés |

Les dossiers ignorés .tools/, artifacts/ et les répertoires de compilation ne sont pas des sources canoniques. Ils peuvent cependant contenir des SDK, clés, bases, sauvegardes et preuves : ne pas les vider globalement.

## Reprise dans un autre environnement

Un clone et Node suffisent pour reconstruire le socle et lancer un serveur PC avec des données de test. L’audit a exercé une copie du commit sans réutiliser les outils privés ; ses résultats exacts sont dans [le bilan](docs/archives/ETAT_DES_LIEUX.md).

Un clone ne contient pas les clés SSH/TLS, la signature debug Android, les configurations de publication, les données de partie, les journaux bruts ou les sauvegardes. Il ne donne pas accès au PC Windows, au réseau domestique ou au Pixel. L’utilisation depuis un téléphone dépendra de l’environnement d’exécution effectivement accessible ; elle n’est pas validée par cette consolidation.

Le laboratoire distant documenté est une Raspberry Pi 3 aarch64, Node/SQLite, derrière une Livebox et un nom DDNS public. Les rapports donnent son dernier état observé ; ils ne prouvent pas qu’elle est disponible aujourd’hui. [P34](docs/archives/essais/P34_HTTPS_PUBLIC_RASPBERRY.md), [P38](docs/archives/essais/P38_REDEMARRAGE_RASPBERRY_ETHERNET.md), [P61](docs/archives/essais/P61_REPRISE_LANCEUR_ANDROID.md).

Le démarrage distant utilise `experiments/public-https/start-probe.sh` et `tooling/serve-public-game.mjs`. Il dépend notamment de `runtime-node.path`, `https-entry.path`, `challenge-config.json` et `https-config.json` provisionnés hors Git. Les champs nécessaires au jeu sont `filename`, `bind`, `port`, `origin`, `certFile`, `keyFile` ; collecte/archivage en options explicites. Ne pas recréer ni afficher leurs valeurs privées. L’outillage de livraison avec sauvegarde a été exécuté depuis des scripts privés `.tools/` : le déploiement complet n’est donc pas reproductible à partir du seul clone.

Pour reprendre, transmettre ce prompt avec l’accès au dépôt :

> Travaille sur Kuikuiz. Lis AGENTS.md et PROGRESS.md, puis les documents dans l’ordre indiqué. Commence par vérifier Git et les prérequis, résume l’état et les limites démontrées, puis propose une tâche prioritaire limitée avant toute modification significative. Respecte les décisions acquises et les accords de déploiement strictement bornés. Ne suppose pas disposer des outils, secrets, appareils ou conversations précédents. Exécute les tests pertinents et actualise PROGRESS.md avec leurs résultats réels.

## Documentation utile

- [Guide de lecture du code](docs/LIRE_LE_CODE.md).
- [Spécifications](docs/SPECIFICATIONS.md), [architecture](docs/ARCHITECTURE.md) et [questions ouvertes](docs/QUESTIONS_OUVERTES.md).
- [Fiche d’essai terrain](docs/FICHE_ESSAI_MULTI_TELEPHONES.md) et [compatibilité des navigateurs](docs/experiments/CHECKLIST_NAVIGATEURS.md).
- [Comprendre Gradle](<docs/pour l'humain/COMPRENDRE_GRADLE.md>) et [schémas commentés](<docs/pour l'humain/SCHEMAS_ARCHITECTURE.md>).
- [Instructions de travail](AGENTS.md).

Kuikuiz reste un prototype ; le nom du produit est provisoire. Les tests PC ne remplacent pas les essais sur téléphones physiques.
