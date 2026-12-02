# P49 — Deux essais familiaux à cinq téléphones

Analyse du 30 novembre 2026. Lecture des deux archives privées Raspberry et contrôle des réponses dans SQLite ; aucune modification du jeu ni déploiement. Les pseudonymes et les journaux bruts restent hors de ce document.

## Conditions et portée

Cinq téléphones physiques : Pixel animateur et quatre joueurs, dont un iPhone, un Samsung et deux Redmi, avec un Redmi Note 8 déclaré par l’utilisateur.

| Élément | Essai 1 | Essai 2 |
|---|---|---|
| Quiz | Première série musicale, cinq questions | Deuxième série musicale, cinq questions |
| Réseau déclaré | Wi-Fi et/ou données mobiles au choix | Point d’accès du Pixel commun aux participants |
| Hôte autoritaire constaté | Raspberry, Node.js v24.22.3, Kuikuiz 0.39 | Même serveur Raspberry |
| Journaux joueurs reçus | 4 sur 4 | 4 sur 4 |
| Événements serveur / animateur | 98 / 97 | 121 / 120 |
| Réponses confirmées et retrouvées dans SQLite | 20 | 20 |

**Le deuxième essai ne valide pas l’hébergement Android ni le fonctionnement isolé sans Internet.** Le point d’accès décrit le chemin réseau des téléphones ; le serveur qui traite et conserve les réponses est resté sur la Raspberry. Il reste à réaliser une recette distincte avec le serveur local du Pixel et les accès amont coupés, notamment sur Safari et Samsung Internet.

## Archives et intégrité des réponses

Archives privées examinées :

- `collection-9ade514756f9bdc78a5a9197.json`, enregistrée à 21:02:22, heure de Paris ;
- `collection-c25b26172aa4a5d66a9d17ff.json`, enregistrée à 21:20:02, heure de Paris.

Chaque export est filtré par salle. La deuxième archive ne contient donc pas les deux essais, même sans effacement du journal local. Les deux fichiers doivent être conservés pour documenter la séance complète.

Pour chaque salle : cinq questions, quatre réponses par question, vingt couples joueur/question distincts en base. Les vingt confirmations client correspondent aux vingt réponses stockées. Aucun rejet de réponse ni doublon observé. Les quatre journaux participants sont reçus sans troncature signalée ; le compteur serveur d’événements abandonnés est nul. Cela constitue une preuve sur ces deux parcours, pas une garantie générale de charge ou de robustesse.

## Incident de pause : une reprise explicite suit immédiatement

Question 3 du deuxième essai, horloge serveur convertie en heure de Paris :

| Heure | Événement |
|---|---|
| 21:16:56.475 | Commande animateur `pause` reçue |
| 21:16:56.509 | Pause appliquée |
| 21:16:56.639 | Commande animateur `resume` reçue |
| 21:16:56.682 | Reprise appliquée |
| 21:16:59.569 | Dernière réponse reçue, puis clôture de la question |

Le journal animateur confirme aussi deux commandes envoyées à environ 169 ms d’intervalle. La pause a donc fonctionné ; une commande de reprise l’a suivie, avant la dernière réponse. Une réponse joueur n’a pas annulé la pause dans cette trace.

Hypothèse ergonomique : un double toucher a pu atteindre successivement « Pause » puis « Reprendre », au même emplacement après changement d’état. Les traces ne prouvent pas le geste physique. Prévoir une protection des transitions rapides pause/reprise et une recette ciblée ; correction non réalisée dans cette analyse.

## Mauvais code sans message visible

L’essai infructueux n’est pas identifiable dans ces collectes. Avant l’entrée dans une salle, les événements de saisie et d’erreur n’ont pas encore son identifiant ; le filtre de collecte par salle les exclut. L’absence d’erreur dans l’archive ne prouve donc pas l’absence du problème signalé.

Le client comporte déjà un message explicite pour une salle inconnue. Il reste à reproduire le cas et à conserver les traces avant inscription, avec un mécanisme de corrélation adapté ou un export individuel. Une validation native du formulaire empêchant l’envoi est une piste éventuelle, non une cause établie.

## Reconnexions et temps de confirmation

Le deuxième essai contient une interruption du Redmi Note 8 d’environ 19,94 secondes, suivie d’une reprise ; ses cinq réponses sont finalement confirmées et stockées. **Précision ultérieure de l’utilisateur : cette déconnexion était volontaire, pour tester la reconnexion.** Une reconnexion iPhone dure environ 2,45 secondes. Samsung Internet présente aussi des reprises courtes. Ces traces montrent que des interruptions ont été récupérées, sans établir la cause des autres interruptions.

Temps entre envoi de la réponse et réception de sa confirmation, mesuré avec l’horloge monotone de chaque client :

| Mesure | Essai 1 | Essai 2 |
|---|---|---|
| Échantillon | 20 réponses | 20 réponses |
| Médiane | 85 ms | 150 ms |
| Maximum | 188 ms | 338 ms |

Ces durées incluent transport, traitement et stockage ; ce ne sont pas des pings réseau. Deux petits échantillons, des navigateurs différents et des conditions réseau non instrumentées ne permettent pas de conclure à l’équité entre joueurs ni à un effet causal du point d’accès. Les horloges civiles des appareils sont décalées : ne pas soustraire leurs dates entre appareils pour mesurer une latence.

## Navigateurs et versions

- Samsung : Chrome 158 au premier essai, Samsung Internet 31.0 au second, d’après les agents utilisateurs.
- Redmi Note 8 déclaré : Chrome 158 aux deux essais.
- Autre Redmi : Chrome 158 puis Firefox 160, ce dernier déclarant Android 13.
- iPhone : Chrome déclaré par l’utilisateur au premier essai, Safari au second. L’agent utilisateur collecté ressemble à Safari aux deux essais et ne contient pas `CriOS` ; la première attribution à Chrome iOS reste donc à confirmer.
- L’iPhone déclare encore `0.29-experiment-web36` au premier essai, puis `0.39/web50` au second. Le Pixel animateur utilise `0.39/web50` aux deux essais.

Les versions d’OS réelles et les modèles ne doivent pas être déduits des seuls agents utilisateurs, parfois réduits ou compatibles avec d’anciennes versions.

## Suites recommandées

1. Protéger la transition pause/reprise contre une activation rapprochée involontaire, puis la tester.
2. Rendre les erreurs avant inscription exploitables et reproduire le mauvais code sur Redmi.
3. Vérifier les versions des clients avant les prochaines mesures comparatives.
4. Réaliser séparément la recette Pixel hôte local sans Internet ; conserver les deux archives de cette séance comme preuve des parcours Raspberry à quatre joueurs.
