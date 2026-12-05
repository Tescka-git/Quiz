# Maquettes de structure — 24 novembre 2026

**Première version de structure validée par l'utilisateur le 24 novembre 2026.** Cette validation porte sur la disposition et les interactions illustrées, pas sur une intégration fonctionnelle, une recette physique complète ou une identité graphique définitive. La structure est désormais appliquée au quiz technique, avec présence réelle côté animateur ; voir [P24 — interface intégrée](archives/essais/P24_INTERFACE_INTEGREE.md) pour les preuves et limites. L'atelier décrit ici reste une simulation autonome.

## Ouvrir la maquette

Depuis la racine : `npm.cmd run dev:layout`, puis **http://localhost:4181**.

L’atelier sert le HTML, le CSS, le JavaScript et les médias depuis la même adresse locale. Aucun compte, police distante ou service tiers. Le quiz technique reste séparé sur http://localhost:4180.

La barre « Atelier » permet de choisir rôle, format téléphone/PC, scène, type de réponse, état de connexion simulé et cas d'ex æquo. Elle sert à la revue, pas au produit final. Les deux rôles sont des vues d'une même simulation dans un onglet, pas des clients synchronisés entre navigateurs.

### Jouer tous les formats

Le [suivi des formats](SUIVI_FORMATS_QUESTIONS.md) indique pour chaque exemple ce qui est revu, jouable et encore à décider.

Le bouton **Jouer tous les formats** enchaîne douze exemples jusqu’au podium : QCM unique, vrai ou faux, QCM multiple, associations, remise en ordre, repère sur image, texte libre, verdict IA simulé, buzzer oral, question sur une photo, blind test audio et question avec vidéo. On peut aussi accéder directement à un exemple dans le menu **Réponse**. En mode joueur, une réponse validée passe à la correction puis au bouton **Question suivante**. Pour le buzzer oral, passer d’abord dans la vue animateur pour armer, puis dans la vue joueur pour buzzer et revenir à l’animateur pour juger.

Les associations utilisent des listes de tailles différentes et des menus déroulants arrondis qui empêchent de réutiliser un choix dans la démonstration. La remise en ordre propose des flèches utilisables au toucher et au clavier. Le repère se place sur la photo, avec un score de proximité illustratif. Le QCM multiple affiche les cases justes, oubliées ou erronées. Pour le texte libre avec IA, la vue animateur montre une réponse et un verdict fictif. Le joueur dispose d’un bouton de buzzer oral rond, rouge et centré. Les parcours en réseau, la persistance et la correction IA réelle relèvent du jeu, hors atelier.

Dans la vue animateur du buzzer oral, les commandes indisponibles restent visibles en grisé. « Armer le buzzer » et « Réarmer le buzzer » partagent le même emplacement. « Réarmer pour tous » et « Débloquer Camille » illustrent la levée de l’exclusion temporaire qui suit une mauvaise réponse. « Bonne réponse » et « Mauvaise réponse » s’activent lorsque Camille a la parole. Le blocage pour la partie est un emplacement d’aperçu, dont la portée reste à confirmer dans les [questions ouvertes](QUESTIONS_OUVERTES.md).

L’extrait audio synthétique, la vidéo de formes et la photo sont chargés localement. La photo `AS17-148-22727` a été prise par l’équipage d’Apollo 17. Crédit : NASA Johnson Space Center. [Fiche de la photo](https://eol.jsc.nasa.gov/SearchPhotos/photo.pl?frame=22727&mission=AS17&roll=148)

## Structure à examiner

| Vue | Téléphone | PC |
|---|---|---|
| Animateur | Pilotage, classement, participants : trois panneaux verticaux avec onglets | Trois colonnes dans ce même ordre lorsque la largeur le permet |
| Joueur | Question et classement : deux panneaux ; aucune liste de participants ni compteur collectif | Question et classement dans des colonnes distinctes |

Le défilement utilise un alignement souple sur les panneaux. Les onglets offrent une autre navigation. Chaque panneau conserve un défilement interne si son contenu dépasse l'espace : une longue question ou une grande liste ne doit jamais être tronquée. Les fenêtres étroites passent à la disposition téléphone même si le format PC est sélectionné. Ajustement sur vrais appareils encore à effectuer ; aucun format ne garantit toutes les questions sans défilement.

Le rôle et un indicateur de connexion court occupent l'en-tête. La connexion combine symbole, texte et couleur, avec un état intermédiaire « Reconnexion ». Pour l'animateur, les participants portent chacun le même type de repère ; les données sont fictives. « On vous attend » est retiré ; « Jeu en pause » est factuel et « Partie terminée » réservé à la fin du quiz. Aucun titre d'ambiance supplémentaire sous « Espace animateur ».

Le numéro de question n'apparaît qu'au-dessus de son énoncé ; son doublon en bas à droite est supprimé pour les deux rôles.

### Ajustement après revue — priorité téléphone

Salle d'attente animateur : petit symbole et nom du quiz regroupés, code `1234` à côté d'un emplacement QR réservé. Le cadre porte explicitement la mention d'emplacement et n'est pas un QR scannable. La génération du lien et du vrai QR sera ajoutée lors de l'intégration.

Question animateur : compteur et commandes déplacés dans une barre fixe à l'intérieur du panneau, hors de la zone défilante. « Révéler les résultats » est en rouge ; « Mettre en pause » est distinct et reste lisible. Question, espacement et réponses A/B/C/D compactés, avec réponses en deux colonnes côté animateur. Le QCM d'exemple tient sans défilement à 390 × 844 et 320 × 640 ; les contenus plus longs conservent un défilement interne sans déplacer les commandes. Aucun texte n'est tronqué pour forcer artificiellement une page unique. L'atelier de réglages peut défiler séparément sur petit écran ; il ne fait pas partie de l'interface cible.

« Jeu en pause » reprend la typographie du chronomètre sur fond jaune, à côté du temps. L’énoncé et les réponses sont floutés dans les deux rôles et les champs sont verrouillés. L’audio et la vidéo s’arrêtent sur place. À la reprise, un média qui jouait repart à la même position si le navigateur autorise la lecture. Un média mis en pause manuellement reste en pause. Le texte en cours et les sélections sont conservés.

Classement : titre et action suivante restent fixes dans le panneau. Seule la zone des lignes et de leurs compléments défile ; « Question suivante » reste accessible en bas. Après la dernière question, le même emplacement accueille « Afficher le podium ». Après le dévoilement du podium, « Voir le classement complet » utilise également cette barre. Le bouton de pilotage n'est pas proposé au joueur. Test sur liste artificiellement allongée à 390 × 844 et 320 × 640, avec vérification du clic après défilement.

Podium téléphone : une seule fenêtre, avec titre compact et marches dimensionnées dans l'espace restant. Les rappels redondants et la note sur les futures statistiques sont retirés de ce panneau. Le bouton de classement complet reste fixe et visible. Tests de hauteur avant/après dévoilement sur les deux rôles et les formats 390 × 844/320 × 640, avec et sans ex æquo. Pas de découpage ou de masquage des noms pour simuler artificiellement cette tenue ; les vrais noms longs et les groupes d'ex æquo plus nombreux restent à examiner à l'intégration.

Dernier ajustement de navigation : après révélation, l'animateur reste sur la question corrigée. La bonne option bénéficie de la même animation de surlignage vert pour les deux rôles. À la fin de la courte animation, « Voir le classement » est proposé ; aucun défilement automatique vers ce panneau. Les onglets et le geste vertical restent d'autres actions explicites pour le consulter.

Présentation compacte dans les deux rôles, y compris le repli sur écran étroit quand le format PC a été choisi. Choix en deux colonnes, label du champ texte disponible aux lecteurs d’écran, pas d’espace de reçu vide. Les exemples textuels d’origine tiennent sans défilement interne à 390 × 844 et 320 × 640 dans Chrome. Le lecteur audio et les autres médias peuvent demander le défilement du contenu sur petit écran ; les commandes de pilotage restent visibles. Questions longues, zoom, clavier logiciel et médias sur téléphones physiques restent à examiner.

## Réponse et révélation

- Choix repérés A/B/C/D, sauf « Vrai » et « Faux ». Choix unique et vrai/faux : toucher = envoi, puis confirmation simulée. QCM multiple et texte : validation explicite. Le blind test audio utilise un extrait local suivi d’un choix unique.
- « Envoi en cours » est distinct de « Réponse enregistrée ». Le menu Connexion peut interrompre l'envoi simulé ; le même choix est alors conservé et renvoyé uniquement sur action explicite. Cette illustration ne prouve aucune durabilité réelle.
- Au déclenchement manuel ou à l'échéance simulée, la question reste visible, avec la correction et une notification personnelle « Bien joué », « Dommage » ou « Pas de réponse ».
- Après retour de revue : si le joueur a juste, « Bien joué ! » et les points suffisent ; pas de rappel textuel de la bonne réponse dans la notification ni après sa disparition. Le choix reste visuellement indiqué. En cas d'erreur ou d'absence, le rappel de correction reste illustré ; l'éventuelle révélation réservée à l'animateur est une décision encore ouverte. L'animateur conserve son rappel de correction.
- Le classement reste indisponible pendant les **3,5 secondes** de révélation. L'animateur reste ensuite sur la correction et choisit « Voir le classement » ; son action suivante reste fixe dans le panneau de classement. Le joueur reste également sur la correction et peut consulter son classement séparément.
- Le podium final dévoile les places **3, puis 2, puis 1**. Le cas ex æquo utilise 1/2/2/4 : les deux seconds partagent leur place et aucune troisième place n'est inventée. Le classement complet suit ; les statistiques ne sont pas implémentées.
- Les animations sont supprimées avec `prefers-reduced-motion`, en conservant l'ordre et la lisibilité des étapes.

Dans l’exploration libre, les scores du classement sont des exemples. Dans le parcours complet, le classement cumule les points simulés de la partie. Les classements de manche devront rester sous l’autorité de l’hôte lors de l’intégration.

### Vrai ou faux et crédit partiel du QCM multiple

L’atelier propose deux boutons « Vrai » et « Faux » et illustre l’envoi au toucher. Le QCM multiple laisse modifier la sélection jusqu’à « Valider ma réponse ». À la correction, une coche signale une bonne réponse sélectionnée, un cercle une bonne réponse oubliée et une croix un choix erroné. L’animateur voit les bonnes options à la révélation.

La notification QCM multiple illustre la [formule de crédit partiel proposée](SPECIFICATIONS.md#2-déroulement-résultats-et-scores), à points fixes sur 1 000. Avec deux bonnes réponses et deux mauvaises, une seule bonne sélection vaut 500 points et une bonne sélection avec une mauvaise vaut 0. Le classement reste fictif. La règle des cas limites et l’intégration au moteur ne font pas partie de cette maquette.

### Allègement du retour joueur après revue

La dernière revue remplace le reçu visible persistant par le choix coché et verrouillé après enregistrement ; l'annonce « Réponse enregistrée » reste disponible aux lecteurs d'écran. « Envoi en cours » et les incidents restent visibles tant que nécessaire. Après révélation, aucun message d'attente ne subsiste.

La consigne au-dessus des choix change avec l'état de soumission : consigne initiale avant sélection, « Envoi en cours… » pendant l'attente, puis « Réponse envoyée » une fois la confirmation simulée reçue. En cas d'échec, « Réponse non confirmée » remplace la consigne et le renvoi explicite reste possible. Ce libellé occupe l'emplacement existant ; pas de nouveau reçu persistant en bas.

À la révélation, la consigne est supprimée : animation et réponses colorées suffisent. Aucun libellé de soumission ou de saisie n'est maintenu au-dessus des choix après la clôture.

Le bandeau réserve l’espace de la consigne et du statut de pause. Côté joueur, un pied séparé par un trait garde la même hauteur avant et après validation. Il accueille « Valider ma réponse », un éventuel renvoi ou la notification de correction. La question et les réponses défilent au-dessus du pied si elles dépassent la hauteur disponible.

Pour les QCM/vrai-faux/blind test à choix, la bonne option est surlignée en vert : pas de répétition « Bonne réponse : A · Mars » dans un paragraphe ou dans la notification, correcte ou incorrecte. La notification conserve « Bien joué » et les points ou « Dommage »/« Pas de réponse ». Le texte libre conserve une correction textuelle en cas d'erreur, car il n'a aucune option à surligner. Les descriptions précédentes de reçus visibles rendent compte des premières itérations.

Couleurs : avant révélation, un choix sélectionné ou enregistré a un contour bleu, une lettre bleu foncé et un repère bleu. Le vert est réservé aux bonnes options révélées. Le choix erroné apparaît en rouge avec une croix lors de la correction, tout en conservant sa lettre bleu foncé comme repère de sélection initiale. Symboles et libellés accessibles complètent les couleurs.

## Limites et intégration ultérieure

Pas de connexion WebSocket, persistance, présence réseau réelle, reprise après panne ou certification d’accessibilité par cette maquette. La révélation, le classement et le podium sont locaux. Aucun rechargement de page ne reprend cette simulation ; « Recommencer » la réinitialise.

Avant intégration : valider la disposition et les libellés avec l'utilisateur, puis relier les composants aux états autorisés de l'hôte sans révélation prématurée. La présence doit être mesurée côté serveur, pas déduite de cette liste fictive. Pour le vrai quiz, une réponse restera confirmée uniquement après commit, et une reconnexion ne devra pas rejouer systématiquement les animations.

## Vérification locale

Serveur de maquette actif : `npm.cmd run test:layout`.

Le test Chrome parcourt choix unique, QCM multiple, texte, coupure simulée, révélation différée, podium avec ex æquo et navigation à 390 et 320 px. Il contrôle les erreurs JavaScript et CSP, et produit captures et rapport dans `artifacts/layout/` (fichiers générés exclus de Git). `node tooling/test-layout-formats.mjs` vérifie les nouveaux formats et le parcours complet. La revue tactile Android/iOS reste nécessaire.

Pour une salle de jeu réelle, sélectionner **Répétition — les formats** en web74. Cette série contient un QCM unique et deux vrai/faux et se vérifie avec `node tooling/test-formats-quiz-browser.mjs`. Le profil de charge du test d’intégration peut cibler cette série avec `KUIKUIZ_LOAD_QUIZ=formats` et `KUIKUIZ_LOAD_PLAYERS=10`, `20` ou `30`. Exécuter alors `node --test --test-name-pattern "réponses confirmées sans doublon" tests/integration/mock-server.test.mjs` sur la machine à mesurer. Le harnais crée sa propre salle et sa propre base temporaire.
