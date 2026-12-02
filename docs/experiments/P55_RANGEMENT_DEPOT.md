# P55 — Première passe de rangement du dépôt

2 décembre 2026. Aucun changement de fonctionnalité ni déploiement requis.

## Changements réalisés

- README principal réécrit autour des entrées actuelles ; ancienne version conservée dans [une archive](../archives/README_HISTORIQUE_2026-12-02.md), liens relatifs adaptés.
- Cinq sondes ponctuelles déplacées de `tooling/` vers `tooling/experiments/` : audit SDK 35, DNS de point d’accès, DNS Raspberry, contexte HTTP local, permissions Chrome/CDP. Leur code est conservé ; import du serveur Diagnostic et URL des certificats ajustés pour le déplacement. Les commandes dans P25, P26 et P39 sont mises à jour.
- Index ajoutés dans `tooling/README.md`, `tooling/experiments/README.md` et `experiments/README.md` ; guide de lecture du code actualisé pour le lanceur Android et les mesures.
- Alias npm ajoutés pour les outils existants de latence, analyse de collecte et sélection réseau Android. Les anciennes commandes restent inchangées.

## Pourquoi certains fichiers d’essai restent actifs

`experiments/android-local-pwa/android/` contient l’application Android utilisée aujourd’hui. Sa page web de sonde est encore servie par le diagnostic. Le scénario `experiments/engine-portability/scenario.js` est consommé par la préparation du moteur. Les scripts `experiments/public-https/` interviennent dans le démarrage et le renouvellement de la Raspberry. Les déplacer demanderait une migration distincte des chemins Gradle et des tâches système.

Les tests de stockage, de panne, de TLS et de préparation sont des vérifications réutilisables, pas des fichiers générés. Les deux séries musicales restent utilisées ; le script `test-family-browser.mjs` garde donc son rôle malgré son nom historique. La maquette visuelle `apps/web/layout` possède encore ses commandes dédiées.

## Éléments laissés en place

Pas de suppression de données ou de preuves. `.tools/` peut contenir SDK/JDK/Gradle, clés, certificats, bases, sauvegardes et archives privées ; `artifacts/` contient des résultats et les artefacts vérifiés par la compilation Android. `node_modules/` et les dossiers de build sont générés, mais ne sont pas vidés durant cette passe. Aucune clé ni configuration réseau modifiée.

Pour une réduction ultérieure du volume disque, inventorier séparément ces répertoires et définir précisément ce qui peut être régénéré. Ne pas traiter tout `experiments/` ou `.tools/` comme un cache supprimable.

## Vérifications et limites

Syntaxe des cinq scripts déplacés, existence de leurs imports relatifs, références des commandes npm et liens des nouveaux index/README historique contrôlés. `npm.cmd run test:android-network` positif. Les sondes historiques nécessitant téléphone, DNS ou TLS de laboratoire n’ont pas été relancées sur le réseau réel : aucune nouvelle preuve de faisabilité ne découle du déplacement.

Les règles du moteur et les ressources exécutables du jeu ne sont pas modifiées par ce rangement ; aucune nouvelle version applicative créée pour P55. Les travaux 0.43/0.44 antérieurs restent dans le même état de travail, sans commit automatique.
