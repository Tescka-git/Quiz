# Lire le code de Kuikuiz

Le parcours jouable porte encore le nom `mock` dans les chemins. Il utilise de vrais WebSockets et SQLite. L’atelier `apps/web/layout` est une simulation visuelle séparée ; ses autres types de questions ne sont pas implémentés par le moteur.

Référence consolidée : 3 décembre 2026, 0.48/web59. Commencer par [PROGRESS.md](../PROGRESS.md) et les [prérequis du dépôt](../README.md) ; les paragraphes datés des rapports ne sont pas des validations universelles.

Pour trouver une commande : [index des outils](../tooling/README.md). Les [supports d’expérimentation](../experiments/README.md) distinguent l’hôte Android et les scripts Raspberry encore actifs des anciens montages. Les anciennes sondes DNS/permissions sont regroupées dans `tooling/experiments/` ; le README principal ne rejoue plus toute la chronologie du prototype.

## Points d’entrée

| Chemin depuis la racine | Rôle et environnement |
|---|---|
| `packages/engine/src/engine.ts` | Règles pures, question et progression du quiz ; temps et identités fournis par l’appelant |
| `packages/protocol/mock.mjs` | Réduction et validation des messages réseau, sans API d’environnement |
| `packages/protocol/mock-presentation.js` | Commandes autorisées et projection des données visibles selon rôle/phase |
| `packages/protocol/log-collection.js` | Diagnostic partagé : droits, filtrage, limites et photographie de collecte |
| `apps/server-node/mock-server.mjs` | Hôte Node HTTP(S)/WebSocket, file de commandes, préparation et collecte |
| `apps/server-node/mock-rooms.mjs` | Salles, accès authentifiés, contenu de démonstration et appels au stockage |
| `apps/server-node/persistence/sqlite-quiz-store.mjs` | Transactions du quiz multi-question et registre des réponses |
| `experiments/android-local-pwa/android/app/src/main/java/fr/kuikuiz/probe/QuizHost.java` | Hôte Android jouable, réseau et SQLite natifs sur un worker unique |
| Même dossier : `EngineBridge.java`, `QuizService.java`, `LocalTls.java` | Runtime JavaScript, cycle de vie du service et chargement TLS de laboratoire |
| Même dossier : `HostingActivity.java`, `AndroidHotspotDiscovery.java`, `LocalNetworkSelection.java` | Entrée de l’application, détection réseau Android et sélection pure testable |
| `apps/web/mock/index.html`, `app.js`, `style.css` | Écrans et interactions du navigateur ; aucun calcul autoritaire du score |
| `apps/web/mock/preparation.js` | Contrôle du contenu effectivement disponible dans le cache de session |
| `apps/web/mock/sw.js`, `offline.js` | Cache des écrans et réparation explicite ; distincts du prêt de session |
| `apps/web/mock/journal.js`, `diagnostic.js`, `collection.js` | Journal local, adaptation au navigateur, collecte et export groupé |
| `apps/web/mock/latency.js`, `latency-ui.js` | Mesures bornées sur horloge client et adaptation du Diagnostic ; aucune règle de score |
| `apps/web/mock/route-audit.js`, `route-audit-ui.js` | Corrélation HTTP/WS, contrôle de ressources et indicateur local ; pas une attestation du trafic OS |
| `apps/web/mock/hosting.js`, `saved-access.js` | Contexte de l’hôte et accès navigateur ; intention de création/reprise consommée par `app.js` |
| `tests/engine`, `tests/integration`, `tests/persistence` | Invariants du moteur, transport/diagnostic/préparation et durabilité |

Les stockages `sqlite-session-store.mjs` et `AndroidSessionStore.java` servent aux sondes de question isolée. Ils restent utiles aux tests de faisabilité et de panne, mais ne sont pas le stockage multi-question du parcours jouable.

## Suivre une réponse

1. Le navigateur crée un identifiant de soumission et envoie la réponse sous la forme prévue par la question : choix unique, liste de choix, texte ou repère. Une retransmission explicite conserve cet identifiant et la réponse.
2. L’adaptateur valide le message et l’identité. L’identité authentifiée fournit le joueur ; le client ne choisit pas pour qui il répond.
3. Le moteur retourne un nouvel état et un résultat. `accepted-in-memory` ne signifie pas encore « enregistré durablement ».
4. Le stockage écrit état et registre dans une même transaction. L’échec annule l’ensemble ; le doublon doit correspondre à la même réponse déjà enregistrée.
5. Après commit seulement, l’adaptateur émet la confirmation et la projection autorisée. Le navigateur rapproche l’accusé avec la question et la soumission attendues.

Le journal serveur distingue réception, traitement et mise en envoi. Seul le journal client peut montrer qu’un accusé a été observé dans ce client ; les diagnostics ne remplacent pas SQLite.

## Comprendre les frontières

- Une connexion ouverte n’est pas encore une identité reconnue ; une ancienne socket peut fermer après la nouvelle. Le compteur de génération empêche ses callbacks de remplacer le nouvel état.
- « Prêt » nécessite une relecture des ressources dans le stockage. Révision du manifeste et numéro de contrôle évitent de réutiliser un ancien prêt lors du lancement.
- Le navigateur interpole le décompte pour l’afficher. L’hôte décide des échéances, pauses, scores et révélations.
- Le protocole filtre la projection : ne jamais envoyer le snapshot moteur brut ou les corrections non révélées.
- Le service Android au premier plan facilite l’hébergement ; il ne prouve pas une disponibilité illimitée en veille.

## Commentaires et fichiers produits

Les en-têtes expliquent l’emploi du fichier, son environnement et ses responsabilités. Les commentaires internes expliquent les raisons et garanties aux frontières sensibles ; ils ne paraphrasent pas chaque ligne. À chaque changement de comportement, vérifier aussi ces commentaires.

Le moteur est lié aux bases par l’empreinte exacte de son artefact compilé. Un commentaire émis dans le JavaScript peut changer cette empreinte sans changer les règles. Pour le rangement documentaire du 28 novembre, les commentaires du moteur ont été placés dans les types effacés, et l’identité de l’artefact a été vérifiée. Ne pas contourner un refus d’empreinte en éditant la base.

Modifier les sources canoniques, pas les copies de compilation. `npm.cmd run prepare:resources` régénère le manifeste public, y compris après une modification de commentaires. `npm.cmd run prepare:mock-android` prépare le moteur et les ressources partagées avant compilation APK. Le manifeste de préparation dépend des octets des ressources, tandis que la version du cache représente la version d’interface ; ce rangement sans changement exécutable ne crée pas de nouvelle version applicative ni de nouvelle installation sur téléphone.

## Vérifications usuelles

`npm.cmd test` couvre moteur, protocole, stockage et intégration Node. Les scripts `test:mock:browser`, `test:mock:offline` et `test:mock:offline-lifecycle` vérifient le parcours et le cache sur PC. Le build Gradle vérifie la compilation Android. Aucun de ces contrôles ne remplace la recette tactile Safari/iPhone, le point d’accès sans Internet ou les essais de charge sur téléphones physiques.

## Mode Buzzer

Le module packages/buzzer/src/buzzer.ts porte les règles pures compilées par tooling/buzzer-build.mjs. Les adaptateurs enregistrent son état dans mock_buzzer et utilisent kuikuizBuzzerSnapshot pour la projection. apps/web/mock/buzzer-ui.js présente le panneau Buzzer, dans les mêmes salles et le même accueil que le quiz. Le moteur quiz garde son artefact et son empreinte ; le buzzer dans les questions reste à développer. Voir [P32](archives/essais/P32_BUZZER_INTEGRE.md).

La sonde reproductible `npm.cmd run test:buzzer:live` vise un hôte déjà démarré (par défaut le Pixel HTTPS). Elle crée sa propre salle avec deux joueurs simulés, contrôle les droits et la reprise, puis ferme sa séquence. Elle ne remplace pas la recette au toucher.

## Préparation depuis la Raspberry

packages/protocol/host-package.js définit le format de données partagé. apps/server-node/host-package.mjs crée et publie le paquet réservé à l’hôte ; tooling/serve-host-package.mjs lance le service temporaire. Sur Android, HostPreparation.java télécharge, vérifie et active les données en SQLite privé, sur la file de cycle de vie de QuizService. QuizHost copie les questions dans une nouvelle salle et sert uniquement l’illustration publique. [P33](archives/essais/P33_PREPARATION_HOTE_RASPBERRY.md) précise les restrictions du laboratoire et la recette restante.

Depuis [P59](archives/essais/P59_PREPARATION_LANCEUR_ANDROID.md), le lanceur porte préparation/progression et création directe ; depuis [P61](archives/essais/P61_REPRISE_LANCEUR_ANDROID.md), il reprend le dernier accès sur la même origine et affiche l’état de l’hébergement. Il ne détient pas les jetons animateur. La source de téléchargement est expérimentale et était indisponible au dernier essai ; ne pas assimiler le paquet classique téléchargé à un catalogue de tous les quiz.
