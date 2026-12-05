# Formats de questions et de réponses — état au 5 décembre 2026

Ce tableau suit trois choses : les règles décidées, la revue de l’atelier visuel et la validation dans le jeu. Un exemple testé dans Chrome peut encore nécessiter une validation sur téléphone ou une intégration au protocole, au stockage et au moteur. L’accord sur les derniers ajustements visuels porte sur le buzzer oral et la pause. La revue complète des écrans joueur et animateur sur appareils physiques reste ouverte.

Le candidat **0.55/web75** applique au jeu le pied fixe joueur, le bandeau jaune et le floutage pendant la pause des questions classiques, ainsi que la disposition des commandes du buzzer oral. Les temps d’attente et les prises de parole du buzzer gardent leur propre état. Le blocage pour la partie apparaît comme aperçu grisé en mode laboratoire. Les formats et médias sans parcours de jeu complet restent essayables dans l’atelier.

Le candidat **0.55/web76** ajoute trois questions jouables à la série **Répétition — les formats**, qui en compte six. Le score est calculé par l’hôte et enregistré avec la réponse. Les nouveaux formats restent à vérifier sur téléphone et sur la Raspberry.

Le candidat **0.55/web77** étend cette même série à **onze questions**. Il ajoute le texte libre à correction normalisée, le repère sur image et trois QCM accompagnés d’une photo, d’un son ou d’une vidéo. Les ressources embarquées sont vérifiées avant le lancement et lues depuis le stockage préparé du navigateur. Les prochains essais physiques couvrent Android, Safari iOS et la Raspberry.

## Formats de réponse

| Format | Réponse et correction | Maquette | Jeu et travail restant |
|---|---|---|---|
| **QCM à choix unique — points fixes** | Choisir, modifier si besoin, puis valider. Une seule bonne option, score fixe. | Vue commune revue et testée. L’exemple de choix unique de l’atelier envoie au toucher et n’illustre donc pas ce parcours fixe. | **Jouable.** Validation explicite et confirmation durable vérifiées dans la répétition web74 sur Chrome/Node. Aligner la démonstration du choix fixe lors de la prochaine revue. |
| **QCM à choix unique — rapidité** | Toucher une option l’envoie. Le temps de réception côté hôte détermine le score dégressif. | Envoi au toucher et correction illustrés et testés. | **Jouable.** Barème et réception côté hôte déjà mis en œuvre. Le parcours de démonstration de l’atelier attribue des scores fixes simulés. |
| **Vrai ou faux** | Toucher « Vrai » ou « Faux » envoie la réponse. La série actuelle utilise des points fixes. | Exemple testé dans Chrome. Revue sur téléphone à faire. | **Jouable en web74.** Test Chrome/Node/SQLite sur deux affirmations, avec reprise. Intégration dans le candidat Android, essai physique et mise en service Raspberry à faire. |
| **QCM à réponses multiples** | Sélectionner plusieurs options puis valider. Crédit partiel, pénalité pour les mauvaises cases avec plancher à zéro. Sans piège, la pénalité vaut zéro. | Exemple joueur et correction testés dans Chrome, dont 0, 500 et 1 000 points. Revue sur téléphone à faire. | **Jouable en web76.** Score fixe ou dégressif dans le moteur. La série d’essai utilise des points fixes. |
| **Associations** | Relier deux listes, avec autant de choix ou plus d’un côté. Puis valider. | Exemple texte/texte avec menus arrondis et choix sans réutilisation, testé dans Chrome. Variante avec photos et revue sur téléphone à faire. | **Jouable en web76.** Trois associations requises avec quatre choix disponibles, score tout ou rien pour la répétition. Réutilisation et crédit partiel restent des variantes ouvertes. |
| **Remise en ordre** | Réordonner la liste mélangée puis valider. | Flèches tactiles et clavier testées dans Chrome. Revue sur téléphone à faire. | **Jouable en web76.** Ordre complet, score tout ou rien pour la répétition. Ex æquo, ordres équivalents et crédit partiel restent ouverts. |
| **Placement d’un repère sur une image** | Placer ou déplacer un point puis valider. Le score dépend de la distance à la cible en coordonnées relatives à l’image. | Toucher, clavier et score de proximité illustrés dans l’atelier. | **Jouable en web77.** Barème expérimental repris de l’atelier : décroissance linéaire et zéro à un quart de la dimension normalisée. Validation tactile sur appareils physiques à faire. |
| **Texte libre — comparaison normalisée** | Saisir puis valider. Comparaison avec les variantes renseignées, après normalisation de la casse, des accents, des espaces, des tirets et des apostrophes. | Saisie et correction illustrées. L’atelier simple illustre une normalisation plus limitée. | **Jouable en web77.** Réponse personnelle et correction affichées après clôture. Validation du clavier mobile et éventuelles équivalences supplémentaires à faire. |
| **Texte libre — correction manuelle** | Saisir puis valider. L’animateur juge ou corrige un verdict. | Le champ est commun au texte libre. Le parcours complet de jugement manuel sur les réponses de tous les joueurs reste à maqueter. | **Prévu.** Définir la liste des réponses, la révision des verdicts et le recalcul des scores. |
| **Texte libre — correction IA** | Saisir puis valider. Le service traite le lot après clôture, pendant que la manche peut avancer. L’animateur peut passer en manuel. | Réponse et verdict simulé visibles côté animateur, testés dans Chrome. États d’attente, de secours et de révision à maqueter. | **Atelier.** Service Raspberry avec OpenAI en premier fournisseur décidé. Service, vérification avant partie, secours manuel et publication des scores à intégrer. Modèle, quotas et conservation à arbitrer. |
| **Buzzer oral** | L’animateur arme, le premier buzz accepté donne la parole, puis l’animateur juge. Le réarmement est manuel. | Buzzer rond centré et commandes animateur grisées revus et testés dans Chrome. Blocage pour la partie visible en aperçu. | **Jouable** dans le quiz Métal. Les tests de la maquette ne valident pas le jeu sur téléphone. Portée du blocage durable à arbitrer. Buzzer indépendant disponible comme activité distincte. |

## Médias et variantes

Les médias accompagnent un format de réponse. Le vrai/faux et les choix uniques, par exemple, peuvent partager la même mécanique de soumission avec ou sans média.

| Variante | Maquette | Jeu et travail restant |
|---|---|---|
| **Image dans l’énoncé** | Photo dans un QCM et dans le repère. | **Jouable en web77** avec la photo embarquée d’Apollo 17. Ajout libre d’images depuis l’éditeur et rendu physique à faire. |
| **Blind test audio** | Extrait local et QCM d’exemple. | **Jouable en web77.** Audio préparé, commande de lecture locale et reprise après pause du jeu si le média jouait. Validation sur appareil et synchronisation du départ entre écrans à faire. |
| **Question avec vidéo** | Vidéo locale et QCM d’exemple. | **Jouable en web77.** Vidéo préparée et même comportement de pause. Validation Safari et Chrome mobiles à faire. |
| **Buzzer avec QCM ou média** | Le buzzer oral et les médias sont illustrés dans des exemples distincts. | La combinaison reste à concevoir et intégrer. Il faut vérifier le masquage de l’indice et l’arrêt à la prise de parole, puis la relance explicite après un buzz. La reprise d’une pause manuelle du jeu est un autre geste. |
| **Quiz par équipes** | Parcours collectif à maqueter. | Variante de jeu prévue avec propositions et vote. Score fondé sur la justesse, sans bonus de rapidité. |

## Vérifications web77

| Vérification | Résultat et portée |
|---|---|
| Moteur et stockage Node | 114 tests réussis, dont le texte normalisé, le score par distance et la réémission idempotente. Un test ciblé supplémentaire vérifie la reprise d’une salle au format web76 avec sa réponse multiple et son score d’origine. |
| Chrome sur PC, cache persistant | Onze questions jouées avec reprise après arrêt de Node. Photo, audio et vidéo lisibles malgré le blocage des requêtes vers leurs fichiers après préparation. Pause et reprise des lecteurs vérifiées. |
| Chrome sur PC, préparation en mémoire HTTP | Onze questions jouées, dont le repère au clavier et au pointeur. Même blocage des requêtes médias après préparation. Lors d’un rechargement sous HTTP, la mémoire d’onglet doit être préparée de nouveau à partir de l’hôte local. |
| Charge Node sur PC | 30 clients WebSocket simulés, onze questions et 330 réponses confirmées puis retrouvées dans SQLite sans doublon. Mesure locale, avant les essais sur appareils physiques. |
| Android | APK compilé, signature de la web76 et médias embarqués vérifiés. Essai sur téléphone à faire. |
| Safari iOS et Raspberry | Essais web77 à faire. |

## Prochaine validation et intégration

1. Revoir sur Android et iPhone l’atelier côté joueur et animateur. Vérifier en priorité le pied de validation, le défilement, la lisibilité de la correction et les médias après pause. Marquer chaque format revu dans le tableau.
2. Valider la série de onze questions du candidat web77 sur Raspberry et Pixel. Vérifier la reprise d’une ancienne salle Android, le toucher, le clavier logiciel et la pause/reprise des médias dans les navigateurs mobiles.
3. Le texte libre à jugement manuel ou par IA, le buzzer combiné aux médias, le mode équipe, l’éditeur et l’import de médias personnalisés restent à intégrer.

Sources de référence : [spécifications](SPECIFICATIONS.md), [atelier et procédure de revue](MAQUETTES_INTERFACE.md), [questions ouvertes](QUESTIONS_OUVERTES.md), [quiz Métal](QUIZ_ESSAI_METAL.md) et [suivi des validations](../PROGRESS.md).
