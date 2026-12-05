# P31 — Fiche d’essai, contexte des appareils et journal serveur

28 novembre 2026 — préparation Android 0.27 / cache v18.

## Objectif

Rendre les exports exploitables lors des essais à plusieurs téléphones, sans modifier le moteur, les scores ou les confirmations après commit. Aucun ajout de dépendance.

## Parcours

1. Dans Diagnostic → Journal, chaque testeur peut renseigner un libellé d’appareil, par exemple « Redmi Note 11 ». Il est conservé localement et reste facultatif.
2. L’animateur active le laboratoire **avant les manipulations à observer**. Le journal serveur commence alors pour cette salle ; les actions antérieures ne sont pas reconstituées.
3. Il renseigne le nom de l’essai, le scénario et le réseau utilisé, puis enregistre la fiche. Des modifications non enregistrées bloquent le bouton de nouvelle collecte pour éviter une fiche silencieusement périmée. Ces champs décrivent le contexte déclaré, sans inspection automatique du Wi-Fi.
4. Il lance la collecte en salle d’attente, en pause ou après clôture, puis exporte le JSON groupé.

## Export groupé — schéma 2

- `session` : identifiant de collecte servant d’identifiant d’essai, salle, nombre de joueurs attendus et champs saisis. Plusieurs collectes d’une même salle ont des identifiants distincts.
- `server` : version Kuikuiz, environnement Node/Android, identifiant de processus hôte, événements, nombre d’événements et compteur des événements éliminés.
- `animateur` et `participants` : journaux existants, statuts de réception et contexte appareil (version Kuikuiz, navigateur via user-agent, plateforme déclarée par le navigateur, langue, libellé manuel).

Le modèle précis et la version du système ne sont pas garantis par le navigateur : utiliser le libellé et conserver le user-agent comme information indicative. L’environnement du serveur Android est renseigné par l’adaptateur natif ; celui de Node par l’adaptateur Node. L’hôte technique reste distinct de l’animateur et ne reçoit aucun droit de pilotage supplémentaire.

Le journal serveur et la fiche sont figés lors de la demande de collecte, puis téléchargés par messages bornés. Les journaux clients sont prélevés lorsqu’ils traitent la demande : l’export n’est pas une photographie simultanée de tous les appareils. Les événements ultérieurs exigent une nouvelle collecte.

## Instrumentation et limites

Le serveur consigne authentification et fermeture des connexions, réception et fin de commandes, confirmation de réponse mise en envoi et erreurs génériques. Une commande reçue ne prouve pas un commit. Pour une réponse, `command.completed` avec `confirmed: true` suit le retour du stockage ; `answer.confirmation-sent` signifie mise en envoi, pas réception prouvée sur le téléphone. Le journal client reste nécessaire pour cette dernière observation.

Au maximum 300 événements serveur par salle active en laboratoire, avec compteur de rotation. Les quatre salles laboratoire et les plafonds participants/transferts restent ceux de P29. Le serveur ne journalise ni texte/option de réponse, ni token, clé, correction ou exception brute. Les champs libres de la fiche et le libellé appareil sont explicitement exportés : y saisir des indications de test, sans secrets. Les événements techniques sont filtrés par liste de champs autorisés.

Collecte et journal serveur en mémoire uniquement, purgés à la désactivation du laboratoire et perdus à l’arrêt de l’hôte. Exporter avant l’arrêt. Aucun journal transactionnel supplémentaire, aucun event sourcing ; une erreur de diagnostic ne doit pas changer le résultat métier. Les horloges civiles des appareils ne sont pas supposées synchronisées ; séquences et durées écoulées sont locales à chaque chargement/processus.

Pas encore de synthèse statistique automatique, bouton de signalement, journal serveur durable, collecte de plusieurs essais archivés ou mesure du surcoût sur dix/vingt téléphones. Le test de 30 joueurs habituel n’établit pas ce surcoût en mode laboratoire.

## Vérification

Tests du protocole commun : accès animateur seulement à la fiche et au journal serveur, refus hors laboratoire, rotation, filtrage, photographie figée et purge. Test réseau avec échec SQLite : aucune confirmation journalisée pour l’échec, puis confirmation de la retransmission réussie. Test du journal client : conservation et limite du libellé appareil entre chargements. Test navigateur : saisie de fiche, libellé participant et export schéma 2 complet. Compilation Android requise ; recette physique de ces ajouts à effectuer séparément sur Pixel/Redmi.

### Résultats automatisés

66 tests réussis ; parcours navigateur avec export schéma 2, contrôles du cache v18 et du cycle de mise à jour réussis sur Chrome PC. Compilation APK 0.27 réussie. Empreinte du moteur inchangée : `0bf772f90d20bb846f8b00981a52a5817bb477ffa08fe08a3de84758b3390f10`. Cela ne constitue pas encore une recette du journal serveur natif sur téléphone.

### Mise à disposition

APK 0.27 installé sur le Pixel par mise à jour conservant les données ; versionName vérifiée. Application ramenée au premier plan. Démarrage HTTPS/WSS et recette manuelle Pixel/Redmi encore attendus.
