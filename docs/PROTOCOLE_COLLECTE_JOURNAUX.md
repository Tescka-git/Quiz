# Collecte groupée des journaux — premier lot laboratoire validé

28 novembre 2026. Collecte laboratoire 0.25 recettée sur Pixel/Redmi, reprise 0.26 confirmée ; fiche et journal serveur 0.27 intégrés mais recette physique restante. Voir [P29](experiments/P29_COLLECTE_LABORATOIRE.md), [P30](experiments/P30_RECONNEXION_RAPIDE.md) et [P31](experiments/P31_CONTEXTE_ESSAIS_JOURNAL_SERVEUR.md). Les exports individuels restent disponibles indépendamment de la collecte.

## Parcours du laboratoire

**Depuis 0.36 :** la case laboratoire des joueurs suit automatiquement l’animateur. Après sauvegarde, l’animateur peut demander « Effacer les journaux de cette partie sur les appareils connectés » ; une confirmation précède l’envoi et les accusés sont affichés par participant. Un absent reste non confirmé. La collecte déjà reçue reste exportable. « Effacer le journal de cet appareil » nettoie le stockage de ce navigateur et de cette origine après confirmation ; les nouveaux événements continuent ensuite à être consignés. Ces commandes ne suppriment aucun fichier JSON déjà téléchargé ou archivé.

**Depuis 0.35 :** activer le mode laboratoire dans Diagnostic avant de créer la partie. Remplir alors la description de l’essai sur l’écran de création ; elle est enregistrée automatiquement avec la salle et affichée dans le journal. Cette préférence active la collecte des nouvelles salles animateur. Ouvrir ensuite Journal pour demander la récupération et exporter. Mise à jour d’interface et vérification/réparation du cache sont grisées hors laboratoire ; l’export individuel reste disponible.

**HTTP local (P42) :** les mêmes commandes passent par ws vers l’hôte Android. Depuis Diagnostic, activer le mode laboratoire ; dans Journal, demander la collecte en pause ou après la partie. « Enregistrer la collecte localement » télécharge le JSON groupé ; « Télécharger le journal de cet appareil » n’exporte que le journal du navigateur courant. Exporter avant arrêt de l’hôte. L’archivage sur serveur est disponible uniquement si l’hôte l’annonce. Depuis Android 0.32 provisionné pour P43, cette action transmet la collecte en HTTPS à la Raspberry ; elle ne sauvegarde pas un fichier sur le Pixel. Sans Internet, exporter localement et relancer l’envoi au retour du réseau, avant arrêt de l’hôte. Il n’y a pas d’envoi automatique ni de file durable.

1. Depuis Diagnostic, l'animateur demande une collecte pour sa salle, de préférence en pause ou après la partie.
2. En mode laboratoire actif, les participants répondent automatiquement à la demande de l'animateur, sans sollicitation ni confirmation individuelle. Un échec de transfert ne bloque pas le jeu ; l'export local reste possible.
3. L'animateur voit par joueur : demandé, accepté, en transfert, reçu, déconnecté ou échec. Un joueur déconnecté n'est jamais annoncé comme ayant fourni son journal.
4. L'animateur exporte un JSON regroupant son journal et les journaux reçus, avec la liste explicite des manquants. Il n'est pas nécessaire de tout recevoir pour exporter.

**Décision du 28 novembre : mode laboratoire exclusivement pour le premier lot.** Son activation est explicite ; les clients savent que la salle est en mode laboratoire. La collecte reste déclenchée manuellement par l'animateur, jamais à chaque chargement ni en continu. Aucune confirmation participant ni procédure de refus individuel n'est ajoutée à ce lot. Hors mode laboratoire, les commandes de collecte groupée doivent être refusées côté serveur ; les exports individuels restent disponibles. Un parcours de partage destiné au produit public sera conçu séparément.

## Limites et séparation

Collecte ponctuelle, aucun envoi continu. Demande réservée à l'animateur authentifié ; un participant ne lit pas les journaux des autres. Les identités et l'appartenance à la salle sont contrôlées côté hôte ; pas de droits supplémentaires liés à la propriété du serveur.

Une collecte porte sur la salle demandée. Définir le filtrage des événements sans salle (connexion, chargement initial) et des anciens chargements ; ne pas transmettre implicitement les événements d'autres parties. Les mêmes listes de champs autorisés et exclusions de secrets restent appliquées au départ et à réception. L'hôte ne doit pas faire confiance à un JSON arbitraire envoyé par un participant.

Le transport actuel limite les messages WebSocket à 4 096 octets. Ne pas augmenter globalement cette limite pour envoyer un journal entier. Prévoir des blocs bornés, une identification de collecte/transfert, des numéros de bloc, un accusé explicite et des limites par fichier/collecte. Des réceptions répétées ne doivent pas doubler les événements ou les statuts. Les valeurs de taille et le séquencement sont des choix d'implémentation à tester, pas des objectifs de latence.

Les journaux ne passent pas dans le moteur TypeScript et ne modifient ni réponses ni scores. Les deux adaptateurs doivent appliquer les mêmes permissions et validations. La persistance des journaux reçus après rechargement de l'animateur ou redémarrage de l'hôte doit être définie avant d'annoncer une réception durable ; distinguer réception en mémoire et sauvegarde effectuée.

## Périmètre du premier lot

Activation laboratoire et demande animateur, états par joueur, collecte bornée et export groupé dans une seule salle. Réutiliser le journal client existant et conserver l'export individuel. Stockage mémoire explicitement retenu pour ce premier lot : pas de garantie après arrêt de l'hôte, export avant arrêt. Aucun service cloud ou compte supplémentaire.

## Validation attendue

Tests de droits (autre salle, faux animateur, faux joueur), validation de contenu et filtrage des secrets, collecte interdite hors laboratoire, client absent, coupure/reprise, doublons et transfert incomplet. Vérifier qu'une collecte échouée ne bloque pas la partie. Exercer ensuite plusieurs clients simulés, puis Pixel/Redmi, avant les essais à dix ou vingt appareils.

Choix tranché : mode laboratoire explicite, réponse automatique à une demande animateur, sans dialogue de confirmation participant. Tailles, transport borné, stockage mémoire et reprise du premier lot sont décrits dans P29. Les recettes physiques Pixel/Redmi de P29/P30 sont positives dans leurs scénarios ; la recette P31 et les essais de charge représentative de la collecte restent à faire.

## Complément 0.27 — exploitation des exports

L’export groupé passe au schéma 2 avec fiche d’essai et journal serveur figés à la demande, téléchargés par messages bornés réservés à l’animateur. Le contexte appareil accompagne les journaux clients. Activer le laboratoire avant les actions à observer, puis enregistrer la fiche avant collecte ; conserver l’export avant arrêt. Le journal serveur est une trace de diagnostic en mémoire, distincte des réponses SQLite. Voir [P31](experiments/P31_CONTEXTE_ESSAIS_JOURNAL_SERVEUR.md).
