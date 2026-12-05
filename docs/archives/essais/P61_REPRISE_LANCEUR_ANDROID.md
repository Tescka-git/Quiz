# P61 — Retrouver la partie depuis le lanceur Android

3 décembre 2026 — Kuikuiz 0.48, interface web59, cache v59.

## Parcours

Le lanceur affiche l’état de l’hébergement sur ce téléphone : arrêté, démarrage, actif, arrêt ou échec. Le bouton d’arrêt reste visible lorsque l’hôte tourne, y compris si l’utilisateur sélectionne ensuite Serveur Internet. L’arrêt nécessite toujours une confirmation, déconnecte les clients et conserve les données SQLite.

« Reprendre ma partie » est distinct de la création :

- **Local, hôte actif :** vérifier les ressources puis ouvrir l’accès animateur existant dans le navigateur.
- **Local, hôte arrêté :** vérifier les ressources, redémarrer l’hôte et ouvrir cet accès.
- **Serveur Internet :** ouvrir l’accès animateur sur le serveur distant, sans démarrer d’hôte local.

Le type de quiz, les questions, le laboratoire et la fiche de la salle reprise ne sont pas remplacés par les choix de nouvelle partie affichés dans le lanceur. Retrouver une question en pause ne relance pas son chronomètre. Une partie terminée peut retrouver ses résultats.

## Accès et adresse

Le navigateur conserve les droits ; l’application native ne lit ni ne mémorise de jeton animateur. Elle ouvre `/animateur?resume=1`. La page consomme cette intention et reprend l’accès local enregistré, même si des paramètres contradictoires de création accompagnent l’URL. Aucun POST de création n’est déclenché par la reprise. En l’absence d’accès valide, elle affiche un message explicite et laisse la création à une action manuelle.

Le lanceur mémorise uniquement la dernière adresse locale utilisée après ouverture du navigateur. Pour reprendre, cette adresse doit encore appartenir à un réseau actif du téléphone : aucun repli silencieux sur une autre adresse. Les accès restent liés à leur origine et à leur navigateur. Une nouvelle adresse ne récupère pas automatiquement les droits enregistrés sur l’ancienne. La disponibilité du réseau est contrôlée à nouveau après démarrage.

Pour une première reprise après migration d’une version qui ne mémorisait pas l’adresse, le réseau actuellement sélectionné sert de point de recherche. Il faut donc choisir celui utilisé à la création. Si plusieurs onglets ont créé des parties sur une même origine, l’accès enregistré peut être plus récent que la salle affichée dans un ancien onglet : le bouton retrouve le dernier accès mémorisé, pas une liste de toutes les parties. La durée d’affichage des accès et leurs validations serveur existantes sont conservées.

Les boutons sont bloqués pendant préparation, démarrage et arrêt. L’état natif décrit le service du téléphone ; la joignabilité réelle et le chemin des échanges restent suivis par le diagnostic web de P60.

## Vérifications

- 105 tests automatisés positifs ; moteur et règles de reprise durable inchangés.
- Tests Java de sélection réseau : adresse précédente prioritaire, refus du repli lorsqu’elle a disparu, choix courant utilisé uniquement sans adresse antérieure.
- Parcours navigateur Node temporaire, serveur public et hôte Android : création musicale, joueur inscrit, lancement puis pause, ouverture de l’intention de reprise avec paramètres contradictoires ; même code et question toujours en pause, sans nouvelle requête de création ni modification du laboratoire. Navigateur sans accès : message et formulaire explicites, aucune création automatique.
- Pixel physique/Firefox : reprise à chaud du dernier accès mémorisé ; arrêt confirmé depuis le lanceur, état « Hébergement arrêté », puis reprise avec redémarrage. Salle 1274 retrouvée avant/après ce cycle, sur `http://192.168.1.21:8080`. L’essai matériel porte sur un lobby ; le scénario en question active est couvert séparément par les parcours navigateur.
- Ressources préparées, compilation et installation Android positives. Migration cache v20 vers v59 positive, accès conservés.
- Raspberry : sauvegarde `work/resume48-backup`, bref redémarrage et version vérifiée ; nombres de lignes et empreintes des archives préexistantes inchangés. Les tests de parcours ultérieurs créent leurs propres salles de test.

## Limites

Pas de migration automatique des droits entre adresses ou navigateurs, pas de récupération sans accès animateur, pas de catalogue de toutes les anciennes salles dans le lanceur. Le redémarrage ne promet pas la survie à toute panne matérielle ni le gel au milliseconde exact de l’arrêt ; les garanties et réserves de persistance existantes restent applicables. Aucun nouveau test iPhone ou d’isolement total d’Internet dans ce lot.
