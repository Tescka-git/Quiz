# Outils de développement et d’essai

Exécuter les commandes depuis la racine du dépôt. Les scripts ne sont pas tous interchangeables : certains ciblent un hôte déjà démarré, d’autres un environnement de laboratoire avec certificats ou ADB.

## Entrées usuelles

| Besoin | Commande / fichier |
|---|---|
| Tests moteur, protocole, stockage et intégration Node | `npm.cmd test` |
| Serveur jouable PC | `npm.cmd run dev:mock` |
| Parcours navigateur | `npm.cmd run test:mock:browser` |
| Cache et reprise hors ligne | `npm.cmd run test:mock:offline`, `npm.cmd run test:mock:offline-lifecycle` |
| Préparer les ressources Android | `npm.cmd run prepare:mock-android` |
| Compiler l’APK avec les outils locaux | `build-android-probe.ps1` |
| Tester la sélection réseau Android pure | `npm.cmd run test:android-network` ; JDK local requis |
| Mesures, collecte et archive de test | `npm.cmd run test:latency:browser` ; hôte temporaire par défaut, `KUIKUIZ_ORIGIN` pour un hôte existant |
| Création directe depuis le lanceur, reprise et échec récupérable | `npm.cmd run test:launcher:browser` ; Node temporaire par défaut, `KUIKUIZ_ORIGIN` pour un hôte existant |
| Diagnostic du chemin local et reconnexion | `npm.cmd run test:route:browser` ; Android simulé sur Node par défaut, `KUIKUIZ_ORIGIN` pour Android réel ; IPv4 LAN requise |
| Analyser une collecte | `npm.cmd run analyze:latency -- chemin/collecte.json` |
| Jouer un buzzer de test | `npm.cmd run test:buzzer:browser`, `npm.cmd run test:buzzer:live` |

Les mesures déclarant LTE/Wi-Fi dans un test PC ne constituent pas une comparaison physique de ces réseaux.

## À conserver au niveau principal

- Construction : `engine-build`, `buzzer-build`, `prepare-engine-probe`, `prepare-mock-assets`, `prepare-resource-manifest` et `build-family-guide`. Le dernier nom est historique ; il génère désormais le guide général des essais.
- Serveurs : les fichiers `serve-*`, notamment `serve-public-game.mjs`, et `public-https-probe.mjs`. Les scripts système Raspberry utilisent leurs chemins actuels.
- Essais réutilisables : fichiers `test-*` et `browser-test-laboratory.mjs`. `test-family-browser.mjs` vérifie les séries musicales encore disponibles ; il n’est pas devenu inutile avec l’archivage du guide familial.
- Diagnostic et préparation : `android-doctor`, `ping-websocket`, `check-offline-network`, préparation/provisionnement TLS. Les certificats de laboratoire restent distincts de l’accès public ; ces outils ne doivent pas être lancés au hasard.

## Investigations historiques regroupées

Les cinq anciennes sondes DNS/contexte/permissions sont dans [experiments/](experiments/README.md). Elles restent reproductibles avec leurs conditions originales ; elles ne sont ni des commandes de lancement du jeu ni une preuve de compatibilité générale.

Les rapports se trouvent dans [docs/experiments](../docs/experiments/README.md). Les données privées, binaires et résultats générés restent dans les dossiers ignorés, sans nettoyage automatique.
