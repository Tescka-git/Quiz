# P29 — Collecte groupée en laboratoire

28 novembre 2026. Préparation Android 0.25-experiment, cache v16 ; premier lot intégré aux adaptateurs Node et Android, compilation distincte de la recette physique.

## Parcours

Dans Diagnostic → Journal, l'animateur active explicitement « Mode laboratoire pour cette salle », puis demande « Collecter les journaux ». Les participants répondent automatiquement, sans confirmation, pour leur salle et uniquement lorsqu'ils sont sélectionnés parmi les connexions de leur identité. Le pied de page indique Laboratoire et le journal présente l'information de partage. Pas d'envoi au simple chargement d'une salle hors laboratoire ni de collecte continue.

Une demande est refusée pendant une question ouverte ou expirée en attente de clôture. Préférer pause ou fin de partie. Une collecte déjà lancée peut terminer ses transferts si le jeu reprend ; aucune commande de score n'attend sa réussite. L'animateur voit demandé, en transfert, reçu, déconnecté ou échec. Il exporte un JSON groupé contenant son journal filtré, les journaux reçus et la liste des manquants, sans attendre tous les appareils. Une nouvelle demande remplace la précédente ; l'interface l'annonce.

## Stockage explicitement en mémoire

Une collecte par salle, quatre salles laboratoire maximum par hôte, trente participants maximum dans une collecte, trois cents événements et 128 Kio de contenu validé maximum par participant. Désactiver le mode laboratoire d'une salle abandonnée pour libérer sa place ; exporter avant de la désactiver. Un dépassement est refusé, sans toucher aux réponses de jeu.

Les données restent en mémoire de l'hôte, et la réception n'est pas annoncée comme un commit durable. Recharger l'animateur permet de retrouver la collecte tant que l'hôte reste actif. Arrêter/redémarrer le serveur ou désactiver le laboratoire supprime la collecte ; le mode laboratoire doit alors être réactivé explicitement. Les fichiers JSON déjà téléchargés et les exports locaux des clients restent indépendants.

## Données transmises et filtrage

Le journal local P28 conserve jusqu'à cinq chargements. La collecte sélectionne leurs derniers événements rattachés explicitement à la salle demandée ; événements sans salle, autres parties et détails inconnus sont exclus. Le compteur et la borne de taille peuvent tronquer les plus anciens : ce fait est exporté. La première connexion et les erreurs antérieures à l'identification de salle peuvent donc nécessiter l'export individuel pour le diagnostic.

Métadonnées techniques bornées : version, clientId et navigateur. Les événements gardent runId, séquence et temps locaux, avec champs autorisés. Pas de jeton, mot de passe, clé, réponse choisie ou correction. Le filtrage est appliqué au départ et à réception ; il ne vise pas à empêcher un client volontairement modifié de dissimuler du texte dans un champ normalement autorisé.

Les noms des participants figurent dans l'index du fichier groupé pour identifier les appareils, pas dans les événements. Seul l'animateur authentifié de la salle peut lire les données reçues ; les autres participants ne reçoivent que leur statut de collecte. Héberger n'accorde aucun droit d'animation supplémentaire.

## Protocole et orchestration

Le module pur packages/protocol/log-collection.js est exécuté par Node et le pont Android ; le navigateur l'utilise aussi pour préparer les événements. Aucun ajout au moteur TypeScript ou au registre SQLite des réponses.

Messages : lab-mode, logs-request, logs-begin, logs-item, logs-end, logs-fail et logs-read. Acquittements et données en réponse : logs-ack, logs-data, logs-error. Le serveur identifie la salle depuis la connexion authentifiée ; identifiant de collecte et de transfert, index et compte d'événements évitent les mélanges. Un item accepté répété à l'identique ne double pas les données ; un contenu différent au même index est refusé. Une fin incomplète n'est pas marquée reçue.

Après une reconnexion, un nouveau transfert remplace les fragments non terminés de ce joueur. Parmi plusieurs onglets d'une même identité, une seule connexion est sélectionnée. Il ne s'agit pas de collecter tous les onglets. Une nouvelle collecte annule le travail de l'ancienne côté client ; ses messages retardés ne débloquent pas la nouvelle.

Un événement nettoyé par message, taille JSON bornée ; limite WebSocket de 4 096 octets conservée. Client : une émission à la fois après accusé, espacée de 70 ms ; attente d'accusé limitée à 8 secondes. Ce sont des gardes de ressources du premier lot, pas des objectifs de performance démontrés. L'export groupé lit à son tour les événements reçus par petits messages ; aucune API de téléchargement ne met les jetons dans l'URL.

## Vérifications

Suite complète : 61 tests Node positifs, parcours navigateur avec export groupé et tests de cache/mise à jour positifs, compilation Android 0.25 réussie. Ces résultats ne valident pas encore la recette physique du nouveau lot.

Tests du module : autorisations, refus hors laboratoire et pendant le jeu actif, salle/secret filtrés, taille des messages, données Unicode, acquittements et doublons, reprise de partiel, collecte périmée, volume borné, participant absent et trente journaux simulés indépendants. Cette simulation fonctionnelle ne valide pas trente transferts réseau lourds ni trente téléphones.

Tests réseau Node : activation animateur obligatoire, faux animateur refusé, participant hors salle refusé, lecture interdite aux joueurs, doublons, réception en mémoire conservée après nouvelle connexion animateur, déconnecté toujours manquant, coupure puis transfert neuf sans mélange, redémarrage sans réception ni laboratoire conservés.

Parcours Chrome PC : quiz complet conservé, activation explicite, début de collecte puis remplacement en cours de transfert, réception automatique de deux joueurs et téléchargement JSON groupé, filtrage de salle et absence des champs interdits. Pas de confirmation individuelle demandée. Cache d'écrans et cycle de fermeture/mise à jour retestés.

Un défaut d'arrêt HTTP du serveur Node a été révélé par le test hors ligne (préconnexions HTTP en attente après fermeture WebSocket). L'arrêt explicite ferme désormais les connexions HTTP restantes ; test de non-régression dédié avec connexion sans requête. Les scores et la stratégie de commit ne changent pas.

## À recetter

Installer 0.25, relancer HTTPS/WSS et activer cache v16. Sur Pixel animateur et Redmi joueur : vérifier laboratoire initialement désactivé, activer depuis Journal animateur, collecter après le quiz ou en salle d'attente, attendre reçu, exporter le groupe et identifier les deux journaux. Répéter avec Firefox joueur et un participant momentanément déconnecté ; export partiel puis nouvelle collecte après retour. Ne pas couper le réseau pendant un transfert sans garder la possibilité de récupérer l'export individuel.

À poursuivre ensuite : mesure de débit et de mémoire avec journaux représentatifs et plusieurs appareils ; annulation ou file de demandes plus élaborée si nécessaire. Pas de stockage durable de collecte, pas de collecte générale du produit public et pas de journal natif serveur dans ce lot.

### Mise à disposition

APK 0.25 installé avec succès sur Pixel via mise à jour conservant les données ; versionName vérifiée. Démarrage HTTPS/WSS et recette sur navigateurs encore attendus.

## Première recette physique — 28 novembre 2026

Sur Pixel animateur/hôte et Redmi participant, après activation explicite du laboratoire et demande de collecte, l’utilisateur confirme le statut reçu côté animateur sans action de confirmation sur le Redmi. Puis export groupé téléchargé avec le nom attendu et contenu animateur/participants avec pseudo et événements confirmé. Résultat manuel positif en 0.25. Navigateur exact non relevé pour cette manipulation ; ne pas en déduire une recette Firefox ou une mesure de charge. Déconnexion d’un participant et export partiel restent à recetter physiquement.

### Participant déconnecté — recette manuelle

Après coupure Wi-Fi du Redmi et nouvelle demande de collecte depuis Pixel, l’utilisateur confirme le résultat attendu : participant déconnecté/manquant et aucune ancienne réception annoncée comme reçue pour cette nouvelle collecte. La création d’une nouvelle collecte ne réutilise donc pas silencieusement le journal précédent dans cet essai. Le téléchargement du JSON partiel et la réception après retour Wi-Fi restent des contrôles distincts non encore confirmés ici.

### Retour réseau confirmé

L’utilisateur confirme ensuite la réception après reconnexion Wi-Fi du Redmi. Le délai est jugé trop long, sans mesure précise ; amélioration expérimentale séparée en [P30](P30_RECONNEXION_RAPIDE.md). Le téléchargement de l’export partiel reste à confirmer.
