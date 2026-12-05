# P33 — Raspberry source, Pixel hôte, Redmi et PC joueurs

29 novembre 2026 — préparation 0.29-experiment, cache v20.

## Parcours visé

```text
Raspberry Quizcotte : paquet de données réservé à l'hôte
                         |
                   préparation préalable
                         v
Pixel : copie privée vérifiée + serveur HTTPS/WSS + animateur web
                         |
                 ressources publiques et jeu
                         v
                  Redmi joueur + PC joueur
```

La Raspberry fournit le contenu avant la partie ; le Pixel reste l’autorité de jeu. Le test décisif est de rendre le service source inaccessible après préparation, puis de faire rejoindre les joueurs et terminer le quiz depuis le Pixel. Cela ne démontre pas à lui seul une absence totale d’Internet sur tous les appareils.

## Premier paquet et limites

Trois questions à choix unique et l’illustration existante, sans code exécutable téléchargé. Le format commun `packages/protocol/host-package.js` valide et réduit les données : identifiants, choix, bonne réponse, durée, points et une ressource à chemin imposé. L’enveloppe conserve le JSON canonique comme chaîne et son SHA-256 ; les octets de l’image ont leur propre taille et empreinte.

Le premier lot Android exige que l’illustration corresponde à celle de la version embarquée. Il importe et sert bien la copie téléchargée, mais ne permet pas encore un média arbitraire ou une nouvelle version du code web. Cette restriction garde les manifests des anciennes salles compatibles. Le contenu des questions est figé dans chaque salle à sa création ; les salles existantes ne sont pas remplacées. Aucun changement de l’artefact moteur quiz.

L’interface web demeure embarquée dans l’APK. Les participants préparent l’interface et l’illustration publiques auprès du Pixel ; les énoncés passent par les projections de jeu. Ce lot ne précharge pas un catalogue de toutes les questions sur les joueurs. Les corrections restent dans le paquet hôte privé et dans l’état serveur, jamais dans le manifeste public.

## Activation sur Android

La configuration de source est provisionnée dans `files/host-source.json`, privé à l’application. L’accès ne doit pas être copié dans le dépôt, un URL de joueur ou un journal. Aucun sélecteur de catalogue ou écran public d’association de source dans ce lot de laboratoire.

Arrêter l’hébergement avant de toucher **« Préparer le quiz depuis la Raspberry »**. Téléchargement et validation s’exécutent sur la file de cycle de vie, hors du thread UI et sans concurrence avec le runtime du serveur. Le paquet est borné, les redirections ne sont pas suivies et les données sont validées avant écriture.

SQLite privé `kuikuiz-host-packages.db` active l’enveloppe vérifiée dans une transaction. Une relecture précède le message de réussite. Un échec de téléchargement ou de validation n’active pas le nouveau paquet. Au démarrage de l’hôte, la copie durable est revérifiée ; une copie importée corrompue ne déclenche pas de remplacement silencieux par le quiz embarqué.

Les nouvelles salles copient les questions importées et leur titre. La table additive `mock_room_sources` conserve le titre/provenance pour ces salles. L’état « Quiz préparé sur cet hôte » est distinct de « Quiz embarqué » ; le titre attendu pour cet essai est « Culture générale · Raspberry ». Les images sont servies depuis le paquet privé, les autres ressources depuis les assets de l’application.

## Source de laboratoire sur Quizcotte

Dossier dédié `/home/quiz/kuikuiz-lab/p33-20261129`, processus utilisateur temporaire `node tooling/serve-host-package.mjs private-config.json`, port **4191**. Le jeu et le DNS de P26 ne sont pas remplacés. Pas d’installation système, changement réseau, nouveau certificat ou transfert de clé privée TLS.

La seule route de données est `GET /host-package.json`, avec accès Bearer provisionné à l’hôte. Sans accès : 401 et aucun contenu de quiz. Le paquet et la configuration distants sont en fichiers privés ; ne pas les versionner. Le token n’est pas passé en paramètre d’URL et n’est pas consigné par le serveur. Les exports publics et les routes statiques du Pixel ne servent ni ce paquet ni sa configuration.

**Transport source HTTP, réseau de laboratoire de confiance uniquement.** Le contrôle d’accès ne chiffre pas les corrections ni l’identifiant transmis ; les empreintes détectent les incohérences mais ne sont pas une signature ou une preuve d’identité face à une interception active. Cela ne valide pas le parcours de distribution final. Les échanges de jeu Pixel/joueurs restent en HTTPS/WSS de laboratoire. Le passage de la source à HTTPS avec confiance normale reste à traiter séparément.

Une configuration Android de build **debug seulement** autorise le HTTP vers l’adresse de Quizcotte, avec refus par défaut ailleurs. Le client borne en outre cette exception à `192.168.1.34:4191/host-package.json`. Aucun relâchement TLS ni autorisation HTTP globale. Référence : [configuration réseau Android](https://developer.android.com/privacy-and-security/security-config).

Pour arrêter le service source, lire son `source.pid`, vérifier que son dossier courant et sa commande correspondent exactement à ce service de P33, puis envoyer SIGTERM à ce processus seulement. Ne pas arrêter le serveur de jeu ou le DNS de P26 et ne pas supprimer les paquets ou bases pour simuler une indisponibilité.

## Vérifications et statut

- Tests PC du format, paquet tronqué, image corrompue, identifiants/choix invalides et chemins arbitraires.
- Test HTTP réel : refus sans accès et avec mauvais accès, envoi valide avec `no-store`, aucune route publique de paquet/configuration.
- 76 tests automatiques positifs, parcours navigateur du quiz positif et APK 0.29 compilé/installé.
- Source Raspberry contrôlée depuis le PC : accès anonyme refusé, trois questions et empreintes vérifiées.
- Première tentative Android non terminée avant ajout de l’exception HTTP ciblée ; aucune réussite de préparation revendiquée à ce stade.

Les confirmations de préparation et de parcours réel figurent ci-dessous. Restent notamment à tester : arrêt brutal pendant l’activation native, import de médias variés, préparation d’un navigateur neuf et parcours entièrement sans Internet. Ne pas assimiler le démarrage du service après téléchargement à un redémarrage complet du téléphone.

## Préparation et reprise locales confirmées

Après installation de la configuration debug ciblée, l’utilisateur confirme « Préparation terminée : Culture générale · Raspberry » ; le journal natif confirme trois questions et l’illustration conservées. Le service source de P33 a ensuite été arrêté après vérification de son PID, de son dossier et de sa commande ; son endpoint est devenu inaccessible depuis le PC. Le jeu et le DNS de P26 restent en place.

L’utilisateur démarre alors HTTPS/WSS sur le Pixel. Contrôles PC positifs : une nouvelle salle porte le titre téléchargé et la provenance « Quiz préparé sur cet hôte », l’illustration attendue est servie, les chemins host-source.json, host-package.json, mock-quiz.json et host-package.js renvoient 404 côté Pixel. Ce démarrage postérieur à la coupure source exerce la relecture du paquet durable. Parcours navigateur PC standard et cache v20 positifs. La partie réelle avec Redmi et PC est encore à réaliser ; aucune coupure globale d’Internet n’a été faite.

## Recette de jeu complète — 29 novembre 2026

Salle **1248**, Pixel hôte et animateur, Redmi et PC joueurs. L’utilisateur confirme la première question avec Mars, 1 000 points chacun et classement ex æquo, puis le parcours Pacifique et Six : **3 000 points chacun**, ex æquo, avec bascule automatique des deux joueurs vers le classement final/podium demandé par l’animateur. Le service source de paquets Raspberry reste arrêté pendant cette recette. Résultat manuel positif en 0.29 ; versions exactes des navigateurs non relevées.

Ce résultat valide le parcours demandé après préparation du Pixel, avec source devenue inaccessible. Il ne démontre ni coupure globale d’Internet, ni trente téléphones, ni téléchargement de médias arbitraires. Le serveur de jeu et le DNS historiques de P26 n’ont pas été arrêtés.

### Confiance Windows pour le joueur PC

Avertissement initial sur PC : la chaîne du Pixel a été vérifiée avec l’autorité publique de laboratoire, mais celle-ci était absente des magasins Windows inspectés. Après accord explicite de l’utilisateur, seul le certificat public **Kuikuiz Local Test CA**, empreinte `2B7381D160D6F67B1CB34711FFEDD5810843314F`, a été installé dans **CurrentUser\\Root**. L’utilisateur confirme ensuite l’accès et la participation du PC. Aucun contournement de l’avertissement, clé privée transférée ou modification de confiance machine globale.

Cette autorité est encore installée pour les essais. Son retrait après les tests reste à effectuer en ciblant précisément cette empreinte ; ne pas supprimer d’autres autorités. Le navigateur de test PC utilise le profil isolé `.tools/host-source-lab/pc-player-profile`.
