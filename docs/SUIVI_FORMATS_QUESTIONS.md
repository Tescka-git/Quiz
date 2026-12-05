# Formats de questions et de réponses — état au 5 décembre 2026

Ce tableau suit trois choses : les règles décidées, la revue de l’atelier visuel et la validation dans le jeu. Un exemple testé dans Chrome peut encore nécessiter une validation sur téléphone ou une intégration au protocole, au stockage et au moteur. L’accord sur les derniers ajustements visuels porte sur le buzzer oral et la pause. La revue complète des écrans joueur et animateur sur appareils physiques reste ouverte.

## Formats de réponse

| Format | Réponse et correction | Maquette | Jeu et travail restant |
|---|---|---|---|
| **QCM à choix unique — points fixes** | Choisir, modifier si besoin, puis valider. Une seule bonne option, score fixe. | Vue commune revue et testée. L’exemple de choix unique de l’atelier envoie au toucher et n’illustre donc pas ce parcours fixe. | **Jouable.** Validation explicite et confirmation durable vérifiées dans la répétition web74 sur Chrome/Node. Aligner la démonstration du choix fixe lors de la prochaine revue. |
| **QCM à choix unique — rapidité** | Toucher une option l’envoie. Le temps de réception côté hôte détermine le score dégressif. | Envoi au toucher et correction illustrés et testés. | **Jouable.** Barème et réception côté hôte déjà mis en œuvre. Le parcours de démonstration de l’atelier attribue des scores fixes simulés. |
| **Vrai ou faux** | Toucher « Vrai » ou « Faux » envoie la réponse. La série actuelle utilise des points fixes. | Exemple testé dans Chrome. Revue sur téléphone à faire. | **Jouable en web74.** Test Chrome/Node/SQLite sur deux affirmations, avec reprise. Intégration dans le candidat Android, essai physique et mise en service Raspberry à faire. |
| **QCM à réponses multiples** | Sélectionner plusieurs options puis valider. Proposition de crédit partiel qui pénalise les mauvaises cases, avec plancher à zéro. | Exemple joueur et correction testés dans Chrome, dont 0, 500 et 1 000 points. Revue sur téléphone à faire. | **Atelier.** Décider le cas où toutes les options sont correctes et les règles d’arrondi, puis intégrer sélection, validation, score et persistance. Vérifier la compatibilité des salles existantes. |
| **Associations** | Relier deux listes, par exemple noms et photos, avec autant de choix ou plus d’un côté. Puis valider dans l’atelier. | Exemple texte/texte avec menus arrondis et choix sans réutilisation, testé dans Chrome. Variante avec photos et revue sur téléphone à faire. | **Atelier.** Arbitrer la réutilisation, la validation si une association manque et les points partiels. |
| **Remise en ordre** | Réordonner la liste mélangée puis valider. | Flèches tactiles et clavier testées dans Chrome. Revue sur téléphone à faire. | **Atelier.** Arbitrer les éléments ex æquo, les ordres équivalents et le crédit partiel. |
| **Placement d’un repère sur une image** | Placer ou déplacer un point puis valider. Le score dépend de la distance à la cible. | Toucher, clavier et score de proximité illustré testés dans Chrome. Revue sur téléphone à faire. | **Atelier.** Fixer la mesure de distance, les seuils et le barème. Vérifier qu’un même point donne le même résultat à différentes tailles d’écran. |
| **Texte libre — comparaison normalisée** | Saisir puis valider. Le mode cible accepte les écarts prévus de casse, d’accents et de séparateurs. | Saisie et correction illustrées. L’exemple simple de l’atelier compare essentiellement le texte après retrait des espaces en bordure et mise en minuscules. | **Atelier.** Préciser les variantes acceptées, le niveau de normalisation et les règles d’équivalence avant intégration. |
| **Texte libre — correction manuelle** | Saisir puis valider. L’animateur juge ou corrige un verdict. | Le champ est commun au texte libre. Le parcours complet de jugement manuel sur les réponses de tous les joueurs reste à maqueter. | **Prévu.** Définir la liste des réponses, la révision des verdicts et le recalcul des scores. |
| **Texte libre — correction IA** | Saisir puis valider. Le service traite le lot après clôture, pendant que la manche peut avancer. L’animateur peut passer en manuel. | Réponse et verdict simulé visibles côté animateur, testés dans Chrome. États d’attente, de secours et de révision à maqueter. | **Atelier.** Service Raspberry avec OpenAI en premier fournisseur décidé. Service, vérification avant partie, secours manuel et publication des scores à intégrer. Modèle, quotas et conservation à arbitrer. |
| **Buzzer oral** | L’animateur arme, le premier buzz accepté donne la parole, puis l’animateur juge. Le réarmement est manuel. | Buzzer rond centré et commandes animateur grisées revus et testés dans Chrome. Blocage pour la partie visible en aperçu. | **Jouable** dans le quiz Métal. Les tests de la maquette ne valident pas le jeu sur téléphone. Portée du blocage durable à arbitrer. Buzzer indépendant disponible comme activité distincte. |

## Médias et variantes

Les médias accompagnent un format de réponse. Le vrai/faux et les choix uniques, par exemple, peuvent partager la même mécanique de soumission avec ou sans média.

| Variante | Maquette | Jeu et travail restant |
|---|---|---|
| **Image dans l’énoncé** | Photo dans un QCM et dans le repère, testée dans Chrome. | Une illustration sert déjà à éprouver la préparation des ressources. La définition d’une image par question et le parcours de jeu avec médias à distribuer restent à intégrer. |
| **Blind test audio** | Extrait local et QCM d’exemple, avec pause et reprise de lecture testées dans Chrome. | Préparer et vérifier les fichiers sur l’hôte et les joueurs, puis valider lecture mobile et synchronisation. |
| **Question avec vidéo** | Vidéo locale et QCM d’exemple, avec pause et reprise de lecture testées dans Chrome. | Même chantier de préparation. Valider aussi le rendu vidéo sur Safari et Chrome mobiles, écran animateur compris. |
| **Buzzer avec QCM ou média** | Le buzzer oral et les médias sont illustrés dans des exemples distincts. | La combinaison reste à concevoir et intégrer. Il faut vérifier le masquage de l’indice et l’arrêt à la prise de parole, puis la relance explicite après un buzz. La reprise d’une pause manuelle du jeu est un autre geste. |
| **Quiz par équipes** | Parcours collectif à maqueter. | Variante de jeu prévue avec propositions et vote. Score fondé sur la justesse, sans bonus de rapidité. |

## Prochaine validation et intégration

1. Revoir sur Android et iPhone l’atelier côté joueur et animateur. Vérifier en priorité le pied de validation, le défilement, la lisibilité de la correction et les médias après pause. Marquer chaque format revu dans le tableau.
2. Valider le vrai/faux déjà intégré dans une vraie partie web74 sur Raspberry et Pixel. Pour la réunion, répéter le scénario sur la Raspberry avec des joueurs simulés, puis avec les téléphones disponibles.
3. Intégrer le **QCM multiple** par tranche complète après arbitrage des cas limites : paquet, protocole, validation et score dans le moteur, confirmation durable, reprise et affichage. Vérifier sur Node et Android, dont les parties stockées avant le changement. Les associations et la remise en ordre sont des candidats pour la tranche suivante. L’éditeur et l’import pourront réutiliser les formats qui auront été validés.

Sources de référence : [spécifications](SPECIFICATIONS.md), [atelier et procédure de revue](MAQUETTES_INTERFACE.md), [questions ouvertes](QUESTIONS_OUVERTES.md), [quiz Métal](QUIZ_ESSAI_METAL.md) et [suivi des validations](../PROGRESS.md).
