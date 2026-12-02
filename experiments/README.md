# Supports d’expérimentation

Le nom du dossier est historique : une partie de son contenu est encore utilisée par le prototype et par l’exploitation du laboratoire.

| Dossier | Statut |
|---|---|
| `android-local-pwa/android/` | **Application Android active** : lanceur, serveur local, stockage, runtime du moteur et diagnostic ; à conserver |
| `android-local-pwa/web/` | Page de diagnostic distincte du quiz, servie par les sondes ; encore utilisée pour les tests réseau/TLS |
| `engine-portability/` | Scénario commun Node/Android ; consommé par la préparation des ressources du moteur |
| `public-https/` | Démarrage, renouvellement et sonde publique de la Raspberry ; des tâches système en dépendent |
| `raspberry-dns/` | Ancien montage DNS de laboratoire, conservé avec ses conditions ; pas un prérequis du jeu local HTTP actuel |

Les résultats et limites sont dans [l’index des expériences](../docs/experiments/README.md). Les anciennes sondes exécutables isolées sont regroupées dans [tooling/experiments](../tooling/experiments/README.md).

Un déplacement de l’application Android ou des scripts Raspberry demanderait une migration des chemins Gradle, des scripts et des tâches système. Le rangement actuel les laisse en place.
