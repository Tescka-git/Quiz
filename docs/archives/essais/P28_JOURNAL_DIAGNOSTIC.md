# P28 — Journal local de développement

28 novembre 2026. Préparation Android 0.23-experiment, cache d'interface v14. Journal client intégré ; aucune collecte distante, aucun journal natif serveur ajouté et aucune donnée de score modifiée.

## Usage

Diagnostic conserve la version et propose « Journal / exporter ». La fenêtre affiche les événements et permet un export JSON, sans avoir besoin du serveur au moment de l'export si l'interface est déjà disponible. Chaque animateur et participant dispose de son journal dans son navigateur. Les partages et récupérations de fichiers restent manuels.

Le bouton de cache est renommé « Vérifier / réparer le cache des écrans ». Il reste distinct de la préparation des ressources de session. Le statut technique host-status subsiste pour les contrôles internes, mais n'est plus affiché ni annoncé en double dans Diagnostic ; l'indicateur de connexion principal reste présent.

## Événements et corrélation

Chargement/page masquée, demande d'inscription/création, tentatives de connexion, ouverture/fermeture/erreur, perte et retour réseau signalés par le navigateur, commandes envoyées ou non envoyées, états de jeu reçus, préparation commencée/vérifiée/échouée, accusés de réponse, erreurs du serveur, changements de panneau et podium. Côté animateur : présence/préparation des joueurs et compte de réponses reçus du serveur. Les événements réseau online/offline ne prouvent pas l'accès à Internet.

Les exports comportent version, rôle, user-agent, identifiant aléatoire local de client, identifiant propre à chaque chargement, séquence et heure civile accompagnée d'un temps écoulé local. Identifiants de salle/question/soumission présents lorsque connus, sans noms ou textes de réponses. Une commande envoyée ne prouve pas son acceptation ; l'événement answer.receipt conserve séparément le booléen de confirmation et le statut retourné.

Le journal n'est pas une capture de tous les gestes ni des paquets réseau : il consigne des événements applicatifs sélectionnés. Les erreurs runtime sont comptées sans leur message brut ; pour une cause navigateur profonde (comme Firefox 1006), une console externe peut rester nécessaire.

## Stockage et limites

localStorage, clé propre à chaque chargement sous kuikuiz.debug.journal.*, 300 événements maximum par chargement avec compteur des événements écartés. Les cinq chargements les plus récents sont conservés dans le fonctionnement ordinaire ; deux onglets simultanés écrivent des clés distinctes pour éviter de s'écraser. Une ouverture concurrente de nombreux onglets peut temporairement dépasser cette limite jusqu'au rangement lors d'un nouveau chargement. L'export inclut le chargement actuel et au plus quatre précédents.

Écritures regroupées toutes les 500 ms et vidage à pagehide. Une coupure brutale peut perdre les derniers événements non écrits ; le journal ne remplace pas le registre SQLite transactionnel. Si le stockage est interdit ou plein, le journal continue en mémoire et la fenêtre l'indique. Exporter avant fermeture dans ce cas. Les autres clés d'accès et caches ne sont pas supprimés par la rotation.

Les journaux sont propres au navigateur et à l'origine : une autre IP, un autre navigateur ou un profil privé ne partage pas automatiquement l'historique ni l'identifiant de client. Le temps civil de deux appareils n'est pas supposé synchronisé ; pas d'ordre global à déduire de ces seules dates.

## Données exclues

Liste explicite de champs structurés autorisés ; pas de jetons d'accès, mots de passe, clés privées, pseudos, options ou texte des réponses, corrections, ni message réseau brut. Les métadonnées exportées restent locales tant que l'utilisateur ne partage pas le fichier. Le fichier contient néanmoins des informations techniques de diagnostic (navigateur et identifiants de corrélation) ; éviter d'en faire un artefact public par défaut.

## Validation et suite

Tests Node : conservation entre chargements, filtrage des secrets et réponses, limite de 300, rotation sans effacer les accès de partie, quota refusé et export mémoire. Le parcours Chrome contrôle aussi l'événement de préparation échouée au moment du défaut, la vue Journal, le téléchargement JSON après rechargements, la présence d'accusés confirmés et l'absence des champs interdits. L'ancien événement de préparation peut sortir des cinq chargements retenus : cela fait partie de la rotation, pas d'une garantie d'historique exhaustif.

La préparation des ressources inclut journal.js et diagnostic.js, portant le manifeste à onze fichiers. Les deux adaptateurs servent ces ressources ; moteur et SQLite v4 inchangés. Recette physique de 0.23 et collecte de fichiers de plusieurs participants restent à faire. La collecte automatique regroupée, l'envoi vers l'animateur et les journaux natifs sont des travaux séparés, non ajoutés dans ce lot.

## Recette 0.23 et noms d’export 0.24

L’utilisateur confirme la vue Journal et des événements de chargement/ouverture sur Pixel et Redmi en 0.23. Export de fichier et conservation physique après recharge pas encore confirmés. À sa demande, la préparation 0.24 nomme les exports kuikuiz-journal-animateur-<date>.json ou kuikuiz-journal-joueur-<pseudo>-<date>.json. Pseudo utilisé uniquement pour le nom du fichier, caractères nettoyés et longueur limitée ; fallback joueur avant identification. Les événements JSON n’ajoutent pas le pseudo. Les exports pouvant contenir plusieurs chargements, le nom décrit le rôle courant au moment de l’export. Cache v15, recette 0.24 restante.

### Noms de fichiers 0.24 validés — 28 novembre

L’utilisateur confirme le nom accueil lors d’un export depuis l’accueil, puis les noms animateur et joueur-<pseudo> après les exports demandés depuis les espaces correspondants. Recette manuelle positive pour le nommage en 0.24. Cela ne valide pas à lui seul la relecture complète du JSON ni sa conservation après fermeture du navigateur sur téléphone.

### Conservation après rechargement validée — 28 novembre

L’utilisateur confirme retrouver dans le journal les événements du chargement précédent après rechargement de la page sur téléphone. Recette manuelle positive ; cela ne démontre pas une fermeture forcée, une coupure matérielle ou la conservation au-delà de la rotation bornée.
