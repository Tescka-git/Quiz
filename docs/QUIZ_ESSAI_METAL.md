# Quiz d’essai — Metal en live

Première partie mixte sur Node : sept QCM et trois questions orales au buzzer (3, 6 et 9). Chaque question vaut jusqu’à 1 000 points, avec 30 secondes et un score dégressif. Le temps retenu pour une réponse orale correcte est celui du buzz reçu par l’hôte, hors pauses et temps de jugement. Les titres ci-dessous servent à poser les questions ; aucun extrait audio n’est requis.

Sur la Raspberry, ouvrir [jeu.ddns.net](https://jeu.ddns.net/animateur?new=1) et choisir **Metal en live**. À partir de l’APK 0.54, le Pixel propose ce quiz en **Serveur Internet** et en **Local**. En Local, les joueurs rejoignent le point d’accès avant de scanner le QR affiché par l’hôte.

Sur le PC, lancer `npm.cmd run dev:mock`, ouvrir `http://localhost:4180` et choisir **J’anime la partie → Metal en live**. Le code et le QR de la salle suivent le parcours habituel. Le test Chrome du parcours s’exécute avec `npm.cmd run test:metal:browser` après préparation des ressources et du moteur.

| Nº | Mode | Question | Choix proposés |
| --- | --- | --- | --- |
| 1 | QCM | Quel groupe a sorti l’album *Paranoid* ? | Black Sabbath · Metallica · Slayer · Pantera |
| 2 | QCM | De quel pays vient Rammstein ? | Suède · Allemagne · Autriche · Finlande |
| 3 | Buzzer | Comment s’appelle la mascotte d’Iron Maiden ? | Réponse orale |
| 4 | QCM | Quel morceau de Metallica ouvre l’album noir de 1991 ? | *One* · *Battery* · *Enter Sandman* · *Fade to Black* |
| 5 | QCM | Quel instrument jouait Lemmy dans Motörhead, en plus de chanter ? | La guitare · La batterie · Le clavier · La basse |
| 6 | Buzzer | Quel groupe français de métal a joué lors de la cérémonie d’ouverture des Jeux olympiques de Paris 2024 ? | Réponse orale |
| 7 | QCM | Quel groupe interprète *Chop Suey!* ? | Korn · Slipknot · System of a Down · Sepultura |
| 8 | QCM | Quel groupe britannique a sorti *Breaking the Law* ? | Judas Priest · Deep Purple · Saxon · Def Leppard |
| 9 | Buzzer | Quel groupe texan a sorti l’album *Vulgar Display of Power* ? | Réponse orale |
| 10 | QCM | Quel accessoire permet de jouer d’une seule grosse caisse avec les deux pieds ? | Double pédale · Métronome · Charleston · Cymbale ride |

**Corrigé animateur** — 1. Black Sabbath · 2. Allemagne · 3. Eddie · 4. *Enter Sandman* · 5. La basse · 6. Gojira · 7. System of a Down · 8. Judas Priest · 9. Pantera · 10. Double pédale.

## Périmètre du premier lot

- **Moteur et stockage** : état de la prise de parole, exclusions, verdicts et score sauvegardés dans une transaction. L’extension compilée séparément conserve les empreintes des moteurs existants. Un joueur exclu retrouve son accès au buzzer après une autre proposition jugée ou après une action explicite de l’animateur.
- **Écrans** : le joueur voit un libellé flouté jusqu’au premier armement. La vraie question et le bouton centré sont ensuite disponibles. L’animateur arme, juge, réarme ou révèle. La correction est consultable depuis un bloc fermé par défaut côté animateur pendant la prise de parole, puis publiée à la clôture.
- **Retours terrain préparés pour la 0.55** : l’animateur peut ouvrir le classement sur tous les écrans après la correction. Le bouton **Débloquer [pseudo]** rétablit l’éligibilité de ce joueur, avant ou après réarmement, indépendamment du chronomètre.
- **Validation** : dix questions et podium dans Chrome avec deux joueurs simulés, dont une reprise après redémarrage pendant la première question orale. Essai physique en hébergement Pixel, collecte terrain, extraits audio et signal sonore restent à faire. Les règles cibles restent dans les [spécifications](SPECIFICATIONS.md#buzzer-intégré-au-quiz).
