# Kuikuiz — questions ouvertes

Référence consolidée : **3 décembre 2026**. [PROGRESS.md](../PROGRESS.md) donne les priorités, [SPECIFICATIONS.md](SPECIFICATIONS.md) les règles acquises et [ETAT_DES_LIEUX.md](archives/ETAT_DES_LIEUX.md) les écarts de l’audit. Les formulations précédentes restent dans [l’archive](archives/QUESTIONS_OUVERTES_HISTORIQUE_2026-11-25.md).

## Ne pas rouvrir comme des sujets jamais traités

- Moteur TypeScript autonome exécuté sur Node et Pixel, SQLite et confirmations transactionnelles : implémentés, avec des preuves bornées. Généralisation à d’autres appareils et pannes matérielles encore ouverte.
- Jeu Internet HTTPS/WSS sur Raspberry et Safari iPhone : recettés ; l’hôte iOS et Safari HTTP sur hôte Pixel restent distincts.
- HTTP/ws local accepté après étude HTTPS Pixel seul ; ne pas imposer de certificat privé/DNS manuel aux joueurs ni annoncer une impossibilité universelle de HTTPS.
- Vrai QR code généré, cache d’écrans HTTPS et préparation HTTP en mémoire, collecte et archivage : existent. Leur distribution générale et leur coût à plusieurs appareils ne sont pas acquis.
- iOS est une cible pour participer, animer et héberger. « Next.js » était une transcription corrigée en « iOS/iPhone », pas un choix de framework.
- Buzzer hors quiz disponible, réarmement manuel. Le [premier quiz mixte](QUIZ_ESSAI_METAL.md) avec jugement et exclusion est validé en Chrome, déployé sur la Raspberry et intégré à l’APK 0.54. Le parcours physique sur un hôte Android reste à valider.

## Arbitrages produit à obtenir

| Sujet | Décidé | Encore ouvert |
|---|---|---|
| MVP | Prototype minimal et priorité faisabilité, fiabilité avant performances | Frontière du MVP produit, fonctionnalités indispensables et critères d’acceptation |
| Quiz et distribution | Préparation vérifiée commune ; hôte local capable de servir les clients | Catalogue, édition/import, mises à jour et provenance ; source classique de laboratoire à rétablir/qualifier |
| Types et scores | Choix unique à points fixes avec validation, choix unique dégressif au toucher, réponse finale et temps de l’hôte. QCM multiple avec crédit partiel et pénalité nulle sans piège. Remise en ordre et associations à score tout ou rien pour la répétition web76. Texte libre : correction IA optionnelle, contrôle avant lancement, secours et verdict modifiable ; service Raspberry avec OpenAI en premier | Crédit partiel pour ordre et associations, ordres équivalents, réutilisation d’un choix, normalisation du texte et précision d’affichage des points ; modèle OpenAI, quotas, conservation et interface de révision |
| Buzzer dans les questions | Aucun déblocage automatique par délai ; réarmement animateur ; déblocage après une autre proposition | Commandes de jugement/proposition orale, points, audio/vidéo/image et tic sonore. Suggestion de l’essai à cinq joueurs : permettre à l’animateur d’interdire à un joueur de buzzer malgré les réarmements. Portée à confirmer entre question, partie et mode Buzzer indépendant. |
| Conservation des données | Fenêtre de 24 h des accès navigateur, pas une purge ; suppression de données sur accord | Archivage des salles, quotas, rétention/purge, récupération d’accès et sélecteur d’historique |
| Connexion et publication | Deux transports du prototype acceptés ; pas de publication de production autorisée | Distribution hors laboratoire, support navigateurs et versions minimales, packaging/stores |
| Nom et collaboration | Kuikuiz provisoire, comptes/éditeur différés | Disponibilité du nom, comptes/invitations et priorités de collaboration |

## Faisabilités et validations restantes

- **iPhone hôte local :** runtime du même moteur, serveur, SQLite, partage réseau, permissions et cycle de vie ; pas d’implémentation ni de chaîne Apple retenue. L’animation web distante demande sa propre recette, distincte du joueur Safari déjà testé.
- **Safari HTTP local :** premier accès, préparation, quiz et reprise depuis le point d’accès du Pixel, sans certificat privé ni DNS manuel. Puis Samsung Internet/Firefox et versions récentes dans le même montage.
- **Android hôte :** autres constructeurs, anciennes versions et runtime JavaScriptSandbox réellement disponible. `minSdk=26` ne garantit pas cette disponibilité. Repli manuel réseau, disparition du point d’accès, verrouillage et longue veille à étendre.
- **Charge et équité :** cinq téléphones observés sur Raspberry et 30 clients simulés ne prouvent pas 30 téléphones sur point d’accès. Mesurer pertes/retards, débit et nombre de clients admis ; aucun seuil produit fixé. L’échec par timeout relevé pendant la consolidation doit rester visible même après une relance positive.
- **Vrais médias :** démontrer qu’une question consomme un média effectivement préparé ; la simple illustration technique ne suffit pas. Préparer l’exclusion d’un joueur non prêt avant lancement sans contourner le blocage de préparation.
- **Durabilité :** interruptions en transaction Android, disque plein, panne électrique, checkpoints et migrations de moteur/schéma. Ne pas promettre un gel à l’instant exact du crash.
- **Journaux :** coût à dix/vingt clients, conservation durable sur Android, file d’envoi au retour réseau, événements avant inscription et synthèse des incidents. Réception mémoire et archivage confirmé restent différents.
- **Projection :** relais distant de présentation d’une partie locale décidé, mais technologie et implémentation absentes ; aucun contournement du PC d’entreprise.

## Incidents non clos par une nouvelle décision

1. Pause puis reprise très rapprochées : protection ergonomique demandée après P49, pas encore implémentée. Ne pas attribuer l’annulation de pause à une réponse joueur : les traces montrent une commande de reprise.
2. Mauvais code sans message visible : message correct déjà implémenté et testé, incident terrain pas reproduit. Export individuel nécessaire pour les événements sans salle.
3. Source de paquet indisponible : la copie précédente est conservée ; distinguer service arrêté, adresse ancienne et configuration privée avant toute correction. Ne pas modifier un secret pour « réparer » l’essai.
4. Réseau Raspberry : incident Wi-Fi antérieur, puis passage Ethernet et reboot validés. Endurance et disponibilité actuelle à surveiller, sans présenter le reboot comme toujours non testé.

## Reprise d’environnement

Un clone propre permet le socle Node mais ne contient pas SDK, navigateur, clés, configurations privées, données ou accès aux appareils. Wrapper Gradle, CI, portabilité des scripts Windows et livraison distante reproductible restent des dettes ; aucune nouvelle infrastructure choisie. Voir les [prérequis](../README.md) et le [bilan d’audit](archives/ETAT_DES_LIEUX.md).

Ne transformer aucune hypothèse de cette liste en exigence ni remplacer une décision validée sans justification et validation appropriée.
