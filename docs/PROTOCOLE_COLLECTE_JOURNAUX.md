# Collecte groupée des journaux — protocole du prototype

Consolidé le 3 décembre 2026, 0.48/web59. Les exports individuels restent disponibles indépendamment de la collecte. Les premiers lots sont documentés dans P29–P31 ; les preuves ultérieures sont [P43](experiments/P43_ENVOI_COLLECTE_ANDROID.md), [P49](experiments/P49_ESSAIS_FAMILLE_5_TELEPHONES.md), [P58](experiments/P58_EXPORT_COLLECTE_PAR_LOTS.md) et [P60](experiments/P60_DIAGNOSTIC_CHEMIN_LOCAL.md). Le suivi courant est dans [PROGRESS.md](../PROGRESS.md), sans extrapoler une recette à tous les appareils.

## Parcours du laboratoire

La case laboratoire des joueurs suit automatiquement l’animateur. Après sauvegarde, l’animateur peut demander « Effacer tous les journaux des appareils connectés » : toutes parties et chargements de cette origine sont concernés côté clients, et le journal serveur de la salle est vidé. Confirmation et accusés par participant ; absent ou ancien client sans accusé compatible restent non confirmés. Collecte déjà reçue, accès et archives conservés. « Effacer le journal de cet appareil » reste individuel. Les nouveaux événements continuent à être consignés. [P46](experiments/P46_RINCAGE_GLOBAL_JOURNAUX.md).

Activer le laboratoire dans le lanceur Android et y décrire l’essai, ou dans Diagnostic web avant création depuis le navigateur seul. La fiche est enregistrée avec la nouvelle salle. La reprise depuis le lanceur ne modifie pas cette fiche. Ouvrir ensuite Diagnostic → Journal / exporter pour demander la récupération. Mise à jour d’interface et vérification/réparation du cache restent grisées hors laboratoire ; l’export individuel et la lecture du diagnostic de chemin restent disponibles.

**HTTP local (P42) :** les mêmes commandes passent par ws vers l’hôte Android. Depuis Diagnostic, activer le mode laboratoire ; dans Journal, demander la collecte en pause ou après la partie. « Enregistrer la collecte localement » télécharge le JSON groupé ; « Télécharger le journal de cet appareil » n’exporte que le journal du navigateur courant. Exporter avant arrêt de l’hôte. L’archivage sur serveur est disponible uniquement si l’hôte l’annonce. Depuis Android 0.32 provisionné pour P43, cette action transmet la collecte en HTTPS à la Raspberry ; elle ne sauvegarde pas un fichier sur le Pixel. Sans Internet, exporter localement et relancer l’envoi au retour du réseau, avant arrêt de l’hôte. Il n’y a pas d’envoi automatique ni de file durable.

1. Depuis Diagnostic, l'animateur demande une collecte pour sa salle, de préférence en pause ou après la partie.
2. En mode laboratoire actif, les participants répondent automatiquement à la demande de l'animateur, sans sollicitation ni confirmation individuelle. Un échec de transfert ne bloque pas le jeu ; l'export local reste possible.
3. L'animateur voit par joueur : demandé, accepté, en transfert, reçu, déconnecté ou échec. Un joueur déconnecté n'est jamais annoncé comme ayant fourni son journal.
4. L'animateur exporte un JSON regroupant son journal et les journaux reçus, avec la liste explicite des manquants. Il n'est pas nécessaire de tout recevoir pour exporter.

**Décision du 28 novembre : mode laboratoire exclusivement pour le premier lot.** Son activation est explicite ; les clients savent que la salle est en mode laboratoire. La collecte reste déclenchée manuellement par l'animateur, jamais à chaque chargement ni en continu. Aucune confirmation participant ni procédure de refus individuel n'est ajoutée à ce lot. Hors mode laboratoire, les commandes de collecte groupée doivent être refusées côté serveur ; les exports individuels restent disponibles. Un parcours de partage destiné au produit public sera conçu séparément.

## Limites et séparation

Collecte ponctuelle, aucun envoi continu. Demande réservée à l'animateur authentifié ; un participant ne lit pas les journaux des autres. Les identités et l'appartenance à la salle sont contrôlées côté hôte ; pas de droits supplémentaires liés à la propriété du serveur.

Une collecte porte sur la salle demandée. Le filtre actuel exclut les événements sans cette salle et ceux des autres parties ; les anciens chargements pertinents sont bornés par le journal local et le paquet. Les champs autorisés et exclusions de secrets sont contrôlés au départ et à réception. L’hôte ne fait pas confiance au JSON arbitraire d’un participant. Les incidents avant inscription exigent donc un export individuel.

Les messages clients sont limités à 4 096 octets. L’envoi utilise une identité de collecte/transfert, des index et accusés explicites, avec limites par rapport ; la fin n’est acceptée qu’après réception complète. Une retransmission identique ne double pas les événements. Ces bornes et leur séquencement sont des choix d’implémentation, pas des objectifs de latence ; ne pas augmenter la limite globale pour envoyer un journal entier.

Les journaux ne passent pas dans le moteur TypeScript et ne modifient ni réponses ni scores. Les deux adaptateurs utilisent le protocole de permissions et de filtrage partagé. La copie animateur figée survit à la recharge via son stockage de session, mais les journaux reçus dans l’hôte restent en mémoire jusqu’à export/archivage. Un accusé de réception de collecte n’est pas un accusé de sauvegarde durable.

## Périmètre du premier lot

Activation laboratoire et demande animateur, états par joueur, collecte bornée et export groupé dans une seule salle. Réutiliser le journal client existant et conserver l'export individuel. Stockage mémoire explicitement retenu pour ce premier lot : pas de garantie après arrêt de l'hôte, export avant arrêt. Aucun service cloud ou compte supplémentaire.

## Régressions à conserver et validations restantes

Tests de droits (autre salle, faux animateur, faux joueur), validation de contenu et filtrage des secrets, collecte interdite hors laboratoire, client absent, coupure/reprise, doublons et transfert incomplet. Vérifier qu'une collecte échouée ne bloque pas la partie. Exercer ensuite plusieurs clients simulés, puis Pixel/Redmi, avant les essais à dix ou vingt appareils.

Choix tranché : mode laboratoire explicite, réponse automatique à une demande animateur, sans dialogue de confirmation participant. Tailles, stockage mémoire et reprise du premier lot sont décrits dans P29. Les recettes Pixel/Redmi et les quatre journaux joueurs de P49 sont des preuves bornées ; coût à dix/vingt appareils, pertes avant inscription et collecte après longue suspension restent à mesurer.

## Complément 0.27 — exploitation des exports

L’export groupé passe au schéma 2 avec fiche d’essai et journal serveur figés à la demande, téléchargés par messages bornés réservés à l’animateur. Le contexte appareil accompagne les journaux clients. Activer le laboratoire avant les actions à observer, puis enregistrer la fiche avant collecte ; conserver l’export avant arrêt. Le journal serveur est une trace de diagnostic en mémoire, distincte des réponses SQLite. Voir [P31](experiments/P31_CONTEXTE_ESSAIS_JOURNAL_SERVEUR.md).

La lecture locale utilise maintenant des lots de vingt événements, avec progression et compatibilité unitaire ; le plafond de 4 096 octets concerne les messages clients entrants, pas une limitation globale identique de toutes les réponses serveur. Les synthèses de latence et le dernier `route.snapshot` sont inclus dans la collecte. L’identifiant d’instance HTTP/WS est diagnostique, non secret et non une attestation matérielle. L’envoi volontaire de journaux vers le serveur est distinct des échanges du jeu local ; ne pas couper Internet uniquement pour l’interdire.
