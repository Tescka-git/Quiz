# Collecte groupée des journaux — protocole du prototype

Consolidé le 3 décembre 2026, 0.48/web59. Les exports individuels restent disponibles indépendamment de la collecte. Les premiers lots sont documentés dans P29–P31 ; les preuves ultérieures sont [P43](archives/essais/P43_ENVOI_COLLECTE_ANDROID.md), [P49](archives/essais/P49_ESSAIS_FAMILLE_5_TELEPHONES.md), [P58](archives/essais/P58_EXPORT_COLLECTE_PAR_LOTS.md) et [P60](archives/essais/P60_DIAGNOSTIC_CHEMIN_LOCAL.md). Le suivi courant est dans [PROGRESS.md](../PROGRESS.md), sans extrapoler une recette à tous les appareils.

## Parcours du laboratoire

La case laboratoire des joueurs suit automatiquement l’animateur. Après sauvegarde, l’animateur peut demander « Effacer tous les journaux des appareils connectés » : toutes parties et chargements de cette origine sont concernés côté clients, et le journal serveur de la salle est vidé. Confirmation et accusés par participant ; absent ou ancien client sans accusé compatible restent non confirmés. Collecte déjà reçue, accès et archives conservés. « Effacer le journal de cet appareil » reste individuel. Les nouveaux événements continuent à être consignés. [P46](archives/essais/P46_RINCAGE_GLOBAL_JOURNAUX.md).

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

L’export groupé passe au schéma 2 avec fiche d’essai et journal serveur figés à la demande, téléchargés par messages bornés réservés à l’animateur. Le contexte appareil accompagne les journaux clients. Activer le laboratoire avant les actions à observer, puis enregistrer la fiche avant collecte ; conserver l’export avant arrêt. Le journal serveur est une trace de diagnostic en mémoire, distincte des réponses SQLite. Voir [P31](archives/essais/P31_CONTEXTE_ESSAIS_JOURNAL_SERVEUR.md).

La lecture locale utilise maintenant des lots de vingt événements, avec progression et compatibilité unitaire ; le plafond de 4 096 octets concerne les messages clients entrants, pas une limitation globale identique de toutes les réponses serveur. Les synthèses de latence et le dernier `route.snapshot` sont inclus dans la collecte. L’identifiant d’instance HTTP/WS est diagnostique, non secret et non une attestation matérielle. L’envoi volontaire de journaux vers le serveur est distinct des échanges du jeu local ; ne pas couper Internet uniquement pour l’interdire.

## Téléversement par lots depuis les joueurs

Préparé en 0.55 après observation d’une collecte lente sur téléphones. L’hôte annonce la prise en charge de lots de dix événements maximum. Le client réduit le lot selon sa taille UTF-8 pour rester sous le plafond de 4 096 octets par message et attend l’accusé avant de poursuivre. Le serveur valide le lot entier avant d’ajouter ses événements. Un lot rejoué ne crée pas de doublon et une réception partielle conserve son statut de transfert. Les clients et hôtes plus anciens conservent le transfert unitaire.

Sur Node et Chrome PC, 277 événements d’un joueur simulé sont arrivés en 28 messages de données et 2,4 s, puis l’export groupé et l’archive ont été vérifiés. Avec le transfert unitaire précédent, les pauses de 70 ms à elles seules auraient représenté environ 19 s pour ce volume. La mesure sur plusieurs téléphones reste à faire.

### Envoi au serveur non confirmé

Quand les participants sont marqués « reçu », garder l’hébergement actif et ne pas redemander une collecte. Au retour du statut connecté, enregistrer la collecte localement et vérifier la présence du JSON dans les téléchargements. Avec Internet sur l’hôte, réessayer ensuite l’envoi de cette même collecte et vérifier son accusé. En cas d’arrêt avant export, chercher les journaux individuels dans les navigateurs participants.

Depuis la 0.55/web69, le navigateur attend jusqu’à 45 s pour l’accusé. L’hôte Android remonte un code borné pour les échecs de préparation, de connexion HTTPS ou de réception par le serveur. Le code est consigné sans URL, jeton ni contenu de journal. L’export local est indépendant de l’envoi HTTPS.

En 0.55/web70, l’hôte Android annonce aussi un export par HTTP(S) sur l’adresse locale du quiz. Dans une salle déjà ouverte, la coupure du WebSocket laisse les actions de sauvegarde accessibles tant que les informations de collecte sont affichées. L’export télécharge en une requête authentifiée les journaux déjà reçus et signale les absents. Il reste utilisable pendant l’envoi HTTPS. Il exige que le navigateur puisse joindre l’hôte et que sa collecte soit encore en mémoire. Les hôtes sans cette capacité utilisent toujours la lecture par WebSocket.

Pour enregistrer sur le serveur depuis une salle hébergée par Android, le navigateur demande l’envoi au Pixel sur l’adresse locale du jeu. Le Pixel transmet ensuite la collecte en HTTPS à `jeu.ddns.net` via la connexion réseau disponible sur l’hôte. L’adresse locale visible dans le navigateur correspond au premier échange. La mise à jour de l’interface embarquée, elle, se fait avec l’APK de l’hôte. L’action de mise à jour web applique la version de l’adresse HTTPS depuis laquelle la page est ouverte.

## Comparaison du buzzer automatique

1. Créer une salle en mode **Buzzer** avec le **mode laboratoire** actif. Faire rejoindre les mêmes téléphones par QR et renseigner leur réseau dans **Diagnostic**. Garder les navigateurs au premier plan et les écrans allumés.
2. Armer la première séquence, puis choisir **3** séquences de contrôle ou **20** pour la mesure. Toucher **Lancer le buzzer automatique** côté animateur. Les joueurs gardent la page ouverte.
3. En fin de série, collecter, télécharger le JSON et l’envoyer au serveur si l’accès Internet est disponible. Pour comparer le point d’accès au serveur Internet, répéter avec les mêmes appareils et noter le montage dans la fiche d’essai.

Chaque départ utilise la commande normale du jeu et garde un identifiant de soumission. Le journal de l’hôte contient le départ prévu par séquence et l’horodatage monotone de réception. Le journal joueur contient l’écart du minuteur au départ prévu et une estimation de l’incertitude de synchronisation tirée du meilleur de trois allers-retours. Les échantillons manquants, onglets masqués et minuteurs de plus de 250 ms en retard ne produisent pas de buzz de test. Utiliser uniquement les séquences complètes pour comparer l’ordre, et écarter les écarts inférieurs à l’incertitude combinée des départs concernés. Les données décrivent le trajet navigateur → traitement par l’hôte, sans isoler le Wi-Fi. Le moteur conserve sa règle d’ordre à l’arrivée.
