> Archive au 25 novembre 2026, avant simplification du document d'architecture. Les statuts ci-dessous sont historiques et peuvent se contredire au fil des essais. Pour la situation actuelle, lire [l'architecture](../ARCHITECTURE.md) et [l'état des lieux](../ETAT_DES_LIEUX.md). Aucune ancienne attente n'est une nouvelle tâche implicite.

# Kuikuiz — Architecture technique (v0.2)

**25 novembre — podium partagé (préparation 0.18) :** commande animateur après clôture finale, état durable dans la table additive `mock_podium` des deux adaptateurs ; bascule des joueurs au classement et animation locale. Moteur et scores inchangés. 39 tests Node et parcours navigateur positifs, compilation Android réussie ; recette physique différée. Voir [état des lieux](../ETAT_DES_LIEUX.md).

> Ce document sépare les orientations validées des solutions encore expérimentales. La faisabilité n'est pas démontrée à ce stade.

**P24 — interface intégrée :** la structure validée de l'atelier est appliquée au vrai quiz, avec soumission au toucher, présence WebSocket réservée à l'animateur, révélation et podium. Moteur et base v4 inchangés ; Android 0.17 compilé, recette physique restante. Voir [P24](../experiments/P24_INTERFACE_INTEGREE.md).

**24 novembre — maquettes de structure :** [atelier autonome téléphone/PC](../MAQUETTES_INTERFACE.md), servi localement sur 4181. Vues animateur/joueur, panneaux, réponse au toucher, révélation et podium avec ex æquo. Données et connexions simulées ; aucune modification du moteur ni preuve de présence/synchronisation réelle ajoutée. Quiz technique sur 4180 conservé.

**P23 — Firefox Redmi :** [recette manuelle](../experiments/P23_FIREFOX_ANDROID.md) positive sur Firefox 160.0.1 / Wi-Fi maison après activation explicite de la confiance envers les autorités ajoutées dans Android. Page sans exception puis quiz positif ; cache et hors Internet Firefox encore à tester. Codes de maquette à quatre chiffres en préparation 0.16, jetons secrets et moteur inchangés. La stratégie HTTPS/WSS sans installation d'autorité reste ouverte.

**P22 — parcours local 0.14 terminé :** trois questions, révélation automatique avec Tutu sans réponse, reconnexion Redmi sans rafraîchissement et classement final 3 000/0 positifs selon l'utilisateur. Coupures des accès amont des téléphones confirmées avant et après, PC en ligne ; pas de mesure indépendante du trafic. La préparation 0.15 masque le compteur joueur dans les sources, sans installation pendant cet essai. Voir [P22](../experiments/P22_ECHEANCE_ET_PARCOURS_JOUEUR.md).

**P22 — 0.14 sans Internet, recette déclarative :** première question sur Redmi joueur/Pixel hôte, Tutu sans réponse, révélation automatique à 1 000/0 points positive. L'utilisateur vérifie les coupures Wi-Fi amont/données mobiles Pixel et données mobiles Redmi avant et après ; PC maintenu en ligne. Pas de télémétrie indépendante après coupure. Compteur de réponses réservé à l'animateur dans les sources de préparation 0.15, non installé sur téléphone. Voir [P22](../experiments/P22_ECHEANCE_ET_PARCOURS_JOUEUR.md).

**P22 — recette manuelle 0.14 confirmée :** sur Pixel hôte et Redmi joueur, menu de nouvelle inscription, message d'attente après réponse et révélation automatique à l'échéance avec un joueur sans réponse positifs selon l'utilisateur : 1 000 points et 0 pour Tutu. Pas de nouvelle preuve d'isolement Internet dans ce lot. Voir [P22](../experiments/P22_ECHEANCE_ET_PARCOURS_JOUEUR.md).

**P22 — parcours d'accueil corrigé en 0.14 :** « Je participe » exprime une nouvelle inscription et ouvre le formulaire sans utiliser l'ancien accès. L'accès précédent n'est remplacé qu'après inscription réussie ; rafraîchir une page de partie conserve la reprise automatique. Même moteur et base v4 que 0.13, cache v5 ; tests navigateur et cache positifs. Voir [P22](../experiments/P22_ECHEANCE_ET_PARCOURS_JOUEUR.md).

**P22 — échéance et parcours joueur :** [nouvelle règle partagée](../experiments/P22_ECHEANCE_ET_PARCOURS_JOUEUR.md) de clôture à l'échéance autoritaire, persistée par les adaptateurs avant révélation. Message d'attente après confirmation et changement de salle joueur accessibles. 35 tests Node et parcours navigateur/cache positifs ; préparation Android 0.13, base v4 séparée conservant les anciennes bases, cache v4. La reprise manuelle P21 depuis le temps restant et les scores attendus a été confirmée avant ce changement de moteur.

**P21 — interruption avant échéance sur 0.12 :** contrôle automatique après une réponse SQL vérifiée, arrêt forcé estimé à 2,675 s, reprise en pause au checkpoint 2,389 s avec 27,611 s restantes. Réponse et registre inchangés, 1 000 points, temps de pause stable ; HTTPS/WSS vérifiés. L'écart de checkpoint observé est de 286 ms, sans mesure de l'instant exact de mort du processus. Reprise au dernier point durable, pas gel exact à la milliseconde. Confirmation visuelle et reprise depuis Redmi encore attendues ; voir P21.

**Résultat P21 après correction 0.11 :** réponse Redmi/Mars à 1 000 points mesurée dans le snapshot et le registre SQL avant arrêt forcé, puis retrouvée identique après redémarrage HTTPS/WSS. L'utilisateur confirme la récupération et les résultats attendus. Question déjà expirée avant l'arrêt : le gel avant échéance reste à tester. Reconnexion et veille courte Redmi également positives sur 0.10 ; conditions sans Internet non établies pour ces derniers essais. Les compléments ci-dessous conservent la chronologie.

**Suite P21 — redémarrage de l'hôte :** APK 0.11 corrige le démarrage partiel observé après arrêt forcé (HTTPS actif, WSS refusé avec `BindException`) : adresse réutilisable et attente du WebSocket prêt avant lancement HTTP. Trois arrêts forcés/redémarrages HTTPS et WSS vérifiés sur Pixel, même moteur et base v3. Réponse du Redmi après cette interruption encore à confirmer ; voir [P21](../experiments/P21_REDMI_CLOTURE_AUTOMATIQUE.md).

**Suite du 23 novembre :** P21 retrouve manuellement le classement Redmi à 3 000 points après retour sur le bon point d'accès et rechargement, puis après veille et rechargement. Reconnexion automatique après veille non établie. Le client pouvait conserver une alerte réseau malgré un état reçu sur la même question : correctif testé sur Chrome PC et cache versionné v2, non encore installé sur Pixel. Voir [le détail P21](../experiments/P21_REDMI_CLOTURE_AUTOMATIQUE.md).

**Complément du 23 novembre 2026 :** [P21](../experiments/P21_REDMI_CLOTURE_AUTOMATIQUE.md) est aussi positif en recette manuelle avec Redmi joueur sur le point d'accès du Pixel, accès Internet des téléphones coupés selon confirmation utilisateur : trois questions, clôture automatique et 3 000 points. PC maintenu en ligne pour l'échange, sans rôle de serveur. Autorité de laboratoire existante ; pas de nouvelle preuve de cache hôte arrêté, de reconnexion ou d'endurance Redmi.

**Complément P21, 22 novembre 2026 :** [Redmi et clôture automatique](../experiments/P21_REDMI_CLOTURE_AUTOMATIQUE.md). Premier retour manuel positif avec Redmi joueur et Pixel hôte sur Wi-Fi habituel, autorité de laboratoire installée. APK 0.9 : clôture dans le moteur commun après les réponses de tous les joueurs initiaux, persistée avec la dernière réponse ; question suivante manuelle. Tests Node et parcours WSS strict Pixel positifs, contrôle tactile de cette évolution encore à faire. Bases v3 séparées, anciennes bases v2 conservées sans migration.

**État expérimental au 22 novembre 2026 :** [P16](../experiments/P16_MAQUETTE_TROIS_QUESTIONS.md) assemble trois questions sur Node et Pixel hôte avec le même moteur compilé, SQLite et commandes partagées. Le client Chrome Pixel a aussi joué sur Node HTTPS/WSS. L'hôte Android sert pour l'instant en HTTP/ws sur réseau de test ; cela ne valide ni WSS Android ni le parcours PWA HTTPS préchargé sans Internet. Les choix d'enveloppe restent expérimentaux et le relais distant n'est pas implémenté.

Le parcours HTTP/ws complet depuis le PC client du point d'accès Android a réussi sans Internet après coupure des accès amont et désactivation Ethernet. Cette preuve d'autonomie du jeu local ne remplace pas les essais PWA sécurisée, téléphones clients supplémentaires, veille prolongée ou charge physique.

**Complément P17, même date :** [HTTPS/WSS Android de laboratoire](../experiments/P17_HTTPS_WSS_ANDROID.md) est positif sur le Wi-Fi habituel, avec clients Node stricts et Chrome du Pixel. Le certificat existant couvre `192.168.1.21` seulement ; pas de validation WSS du point d'accès ni de cache PWA par cette expérience. Clés hors APK dans les fichiers privés de l'application, aucun changement de confiance Windows ; aucune solution de certificats pour les utilisateurs finaux sélectionnée.

**Complément P18, même date :** [cache de l'interface sur PC](../experiments/P18_CACHE_INTERFACE_PC.md) testé avec arrêt réel du serveur. Le service worker conserve uniquement l'interface et la configuration de connexion, jamais les réponses ou confirmations. Le jeu reste sous l'autorité de l'hôte ; un retour de celui-ci récupère la réponse durable et l'état en pause. Ressources manquantes, réparation et mise à jour incomplète sont testées. Android 0.8 compile ces ressources ; validation physique du cache encore à faire.

Le complément P18 vérifie la réouverture complète de Chrome PC avec son profil de test conservé et serveur arrêté. Une mise à jour complète reste en attente tant que l'ancienne interface est ouverte, puis remplace son cache après fermeture des clients, sans supprimer les autres caches.

**Complément P19, même date :** [cache sur Pixel](../experiments/P19_RECETTE_CACHE_PIXEL.md) positif par automatisation Chrome en HTTPS, avec l'hôte sur ce même téléphone : rechargement serveur arrêté, réponse confirmée retrouvée après reprise gelée, 3 000 points et réparation ciblée. APK 0.8 installé ; parcours tactile terminé selon l'utilisateur. L'ergonomie sera retravaillée après les risques techniques, hors défauts bloquant les essais. Pas de deuxième téléphone, d'arrêt forcé de Chrome, d'installation PWA ou de test WSS hors Internet ajoutés par ce résultat.

## 8. Architecture et modes réseau — décisions récentes

**Complément P20, 22 novembre :** [HTTPS/WSS sur point d'accès sans Internet](../experiments/P20_WSS_POINT_ACCES_SANS_INTERNET.md) est positif dans le laboratoire. Une nouvelle feuille signée par la même autorité couvre le Wi-Fi habituel et l'adresse du point d'accès, avec clé serveur conservée et anciens fichiers source intacts. Tests stricts Node et jeu réussis sur le PC isolé ; parcours Chrome Pixel manuel terminé à 3 000 points après correction de l'adresse. Les mesures PC et le retour utilisateur sur le téléphone restent distingués. La stratégie d'adressage et de confiance pour les utilisateurs finaux reste ouverte : cette méthode exige une autorité de laboratoire approuvée et des adresses explicitement couvertes.
- Moteur de jeu commun écrit en **TypeScript**, indépendant du mode d'hébergement ; partage des règles métier et du protocole, avec adaptateurs spécifiques selon l'environnement.
- Hébergement distant sur serveur **Node.js** pour les joueurs connectés par LTE/4G/5G et Internet.
- Hébergement local visé sur **téléphone Android de l'animateur**, avec composant serveur/adaptateur approprié ; faisabilité à vérifier expérimentalement.
- Android reste la cible hôte du premier prototype. L'hébergement local sur iOS/iPhone est une piste différée, sans solution sélectionnée ni faisabilité démontrée. Les joueurs sur iPhone restent visés par la PWA ; ils n'ont pas besoin de l'application hôte Android. Voir `QUESTIONS_OUVERTES.md`.
- Trois configurations : (1) point d'accès Wi-Fi du téléphone Android animateur sans Internet ; (2) routeur Wi-Fi externe sans Internet avec téléphone Android hébergeur ; (3) LTE/Internet avec serveur distant.
- Communication temps réel par **WebSocket** ; attention aux restrictions des navigateurs pour une PWA HTTPS vers une adresse locale ws:// et à l'exigence de contexte sécurisé pour les service workers.
- Les joueurs acceptent de **charger Kuikuiz une première fois avec Internet** avant une partie locale hors ligne. **Installation PWA recommandée mais facultative** ; contrôle automatique de préparation hors ligne.
- Rejoindre une session locale via **QR code**, avec saisie manuelle en secours ; fonctionnement inter-navigateurs à valider.
- En salle d'attente, préchargement des médias et contenus de la session depuis le serveur local ; état « prêt ».
- Le diagnostic réseau est **non bloquant** : mesure de la latence, de la stabilité, des pertes/retards et des déconnexions, avant et pendant la partie ; avertissement explicite, suggestion d'un autre mode de connexion si pertinent, décision finale laissée à l'animateur.

## 9. Stratégie de MVP et validation
- Priorité à la **validation de l'autonomie locale, de la connectivité et du temps réel**, et non à une simple réduction du périmètre fonctionnel.
- Tests de charge automatisés avec **30 joueurs simulés**. Validation physique progressive : Pixel + PC, quelques Android/iPhone, puis environ **dix téléphones** accessibles. Un essai éventuel avec **30 téléphones physiques** est différé jusqu'à maturité suffisante et disponibilité des collègues ; il ne bloque pas le développement initial. Tester les trois modes réseau et ne pas extrapoler les capacités physiques non mesurées.
- Mesurer d'abord les performances réelles avant de fixer les seuils d'acceptation de latence et de reconnexion.
- Mesures : latence, jitter, pertes de messages, écarts de synchronisation, temps de reconnexion, stabilité, comportement en pause et après restauration.
- Invariants de fiabilité : **aucune réponse confirmée ne doit être perdue ni comptabilisée deux fois**. Ces invariants sont distincts des objectifs de performance à fixer après mesure.
- Une expérience Android/PWA locale indépendante et une expérience de portabilité du moteur commencent dès le départ, sans attendre la fin du prototype Node.js. Voir `PLAN_PROTOTYPE_FAISABILITE.md`.
- Risques à valider : nombre réel de clients admis par le point d'accès Android, exécution du moteur TypeScript sur Android, cycle de vie/veille Android, accès HTTPS/WSS local et cache PWA sur Android/iOS, fonctionnement hors Internet.

## 11. Séparation hôte technique / animateur — décision validée
- **Hôte technique** : appareil Android qui exécute le serveur local et le moteur de jeu.
- **Animateur** : personne qui pilote la session depuis son propre téléphone ou un PC ; seul l'animateur initial détient les commandes en v1.
- Les deux rôles peuvent être portés par **deux appareils et deux personnes distincts**.
- Héberger la session ne donne aucun droit d'animation ; les permissions dépendent de l'identité autorisée de la commande.
- L'hôte technique peut être le téléphone **d'un joueur**, à condition de vérifier que son interface joueur et le serveur peuvent fonctionner simultanément et durablement.
- En mode routeur Wi-Fi externe, le téléphone hôte n'a pas besoin d'assurer lui-même le point d'accès.
- Points de validation : maintien du serveur pendant l'utilisation de l'interface joueur, verrouillage de l'écran, veille, coupure réseau, batterie et restauration de la partie.

## 12. Animation depuis un PC professionnel — décision validée
- Un PC d'entreprise fortement verrouillé n'est **pas destiné à héberger le serveur de jeu localement**.
- L'animateur y utilise **une interface web dans le navigateur**, connectée à un **serveur distant** via le réseau autorisé par l'entreprise.
- Aucun besoin prévu d'installer Node.js, Docker ou un exécutable serveur sur ce PC.
- L'accès au serveur distant reste soumis aux règles de filtrage réseau de l'entreprise ; aucun contournement de ces règles n'est prévu.
- L'idée d'un serveur Windows portable sur PC d'entreprise est **écartée du périmètre retenu**.

### Variante validée : jeu local et projection via un relais distant

Le PC peut aussi servir uniquement d'écran de projection pour une partie hébergée localement sur Android. Ce relais de projection est distinct du serveur distant qui héberge une partie Internet.

```text
Téléphones joueurs -- Wi-Fi du point d'accès --> Android : moteur et serveur local
                                                        |
                                                  Internet mobile
                                                        |
                                                        v
                                                Relais de projection
                                                        ^
                                                        |
                                              Internet entreprise
                                                        |
                                                PC web --> Projecteur
```

- L'hôte publie uniquement l'état autorisé pour l'écran commun ; pas de réponses individuelles destinées à être traitées par le relais, pas de règles métier ni de calcul des scores dans le relais.
- Les échanges de projection sont sécurisés en HTTPS/WSS ; mécanismes d'accès, association à la session et protocole restent à choisir. Le rôle de projection ne donne aucun droit d'animation.
- L'adaptateur de publication et le relais sont séparés du moteur. Une panne de publication ne bloque ni traitement local ni confirmation des réponses.
- Prévoir un état de projection versionné et une resynchronisation vers le dernier état autorisé après reconnexion, sans réaffichage d'un état ancien reçu en retard. Signaler la perte de connexion côté écran.
- Valider simultanément point d'accès Wi-Fi, serveur Android, connexion mobile sortante et accès depuis le navigateur d'entreprise, sans contournement des politiques réseau.
- Ce scénario ajoute un relais Internet au besoin démontré, sans choisir d'hébergeur ni autoriser de déploiement. Il ne remplace pas les essais locaux sans Internet et ne garantit pas l'égalité des latences entre joueurs.

## 13. Hébergement distant de test — à approfondir
- Aucun hébergeur ni serveur distant définitif n'est choisi à ce stade.
- Le NAS personnel **Synology DS212j (256 Mo)** n'est **pas retenu** comme serveur de test : plateforme trop ancienne et limitée, particulièrement pour une exposition sur Internet.
- Vérifier ultérieurement si le Raspberry Pi disponible est un **modèle 3 ou 4**, puis tester sa capacité à héberger le serveur Node.js et une trentaine de joueurs.
- Étudier l'accès Internet sécurisé (HTTPS/WSS, nom DNS, connectivité et protection du réseau domestique) et comparer avec un petit hébergement cloud.
- Ce choix **ne bloque pas** le développement initial sur PC personnel.

## 14. Portabilité du moteur — contraintes validées, faisabilité à démontrer

- Le moteur TypeScript ne possède **aucune dépendance d'exécution externe**, directe ou transitive. TypeScript et les outils de compilation/test sont des dépendances de développement, absentes de l'artefact exécuté.
- Le moteur utilise un sous-ensemble explicite de JavaScript standard dont le support sera vérifié sur le runtime Android retenu. Ni le runtime ni le niveau ECMAScript cible ne sont encore sélectionnés.
- Il définit ses commandes et résultats métier et ne dépend pas du protocole réseau. Les adaptateurs traduisent les messages vers les commandes métier. Zod, `ws`, SQLite, les pilotes natifs et les outils web restent hors du moteur.
- Son contrat est une transformation : état + commande + contexte déterministe → nouvel état + résultat métier. Le temps logique autoritaire et les identifiants sont fournis ; tout hasard nécessaire est explicitement contrôlé.
- Les API Node.js, navigateur et Android restent dans les adaptateurs. Le moteur n'utilise pas `process`, `Buffer`, `require`, `node:*`, `window`, `document`, `fetch`, `WebSocket`, les stockages navigateur ou les ponts Android. Il ne lit pas directement `Date.now()`, `Math.random()` et ne programme pas de temporisateur.
- Les états sont des données sérialisables, sans fonction ni objet natif. Les tris, départages et calculs définissent leurs règles sans dépendre implicitement de la locale ou de l'ordre des données.
- L'orchestrateur sérialise les commandes d'une session et distingue résultat métier et confirmation durable : une réponse n'est confirmée au joueur qu'après commit. SQLite transactionnel est privilégié, avec adaptateurs Node.js et Android à vérifier ; pas d'event sourcing général.
- Premier adaptateur Node expérimental : `node:sqlite`, état JSON et réponses dans une transaction, contraintes d'unicité, confirmation après commit. Les tests de réouverture, d'arrêt applicatif et d'échec de commit sont positifs sur PC ; voir `experiments/P12_SQLITE_NODE.md`. SQLite Android et confirmation réseau de bout en bout restent à valider.
- Depuis P13, la reprise gelée au dernier checkpoint est testée sur Node/SQLite et les mêmes règles sont exécutées sur Pixel via le même artefact. Une nouvelle instance SQLite exige `recover` avant les commandes ; `resume` reste explicite. Précision/fréquence des checkpoints, SQLite Android et confirmation réseau de bout en bout restent ouverts. Voir `experiments/P13_REPRISE_GELEE.md`.
- Depuis P14, un adaptateur SQLite natif Android a conservé une réponse après arrêt forcé post-commit de la sonde sur Pixel 7. Pause restaurée, retransmission unique et rollback après erreur SQL injectée sont vérifiés. Cette preuve isolée n'intègre pas le stockage au serveur WebSocket et ne couvre pas un arrêt en pleine transaction Android ni une coupure électrique. Voir `experiments/P14_SQLITE_ANDROID.md`.

### Contrôles automatiques à implémenter

- Configuration TypeScript du moteur sans DOM ni types Node.js.
- Analyse syntaxique des imports et références globales : refus des imports hors moteur, imports dynamiques, `require`, chargements construits et API interdites.
- Analyse du graphe résolu, incluant alias et réexportations, et contrôle du manifeste/fichier de verrouillage : aucune dépendance d'exécution externe directe ou transitive.
- Inspection de l'artefact pour détecter imports résiduels, helpers et polyfills implicitement ajoutés.
- Tests négatifs prouvant qu'une violation directe ou indirecte fait échouer les contrôles.
- Exécution sur Android du même artefact en complément des contrôles statiques.

### Jalon : même artefact sur Node.js et Android

Compiler une seule fois un artefact JavaScript autonome, puis charger exactement les mêmes octets sur Node.js et dans un runtime JavaScript Android **sans Node.js**. Comparer les empreintes SHA-256 et exécuter les mêmes scénarios JSON avec temps, identifiants et ordre des commandes imposés. Les enveloppes chargent le moteur et échangent les données, sans réécrire les règles en Kotlin.

Les résultats après chaque commande doivent être identiques après normalisation et conformes aux résultats métier attendus. Les scénarios couvrent réponses correctes/incorrectes/tardives, secondes soumissions et retransmissions, pause/reprise, score, ex aequo, sérialisation et poursuite après rechargement de l'état.

Ce jalon démontre l'exécution des règles testées, leur déterminisme et le passage des données sur l'appareil/runtime testés. Il **ne démontre pas** WebSocket, HTTPS/WSS local, stockage durable, maintien en arrière-plan, PWA hors ligne ou capacité à 30 joueurs. Ces validations restent indépendantes.

### Risques de portabilité encore ouverts

Runtime et pont Android, support réel des API ECMAScript, format de l'artefact et dépendances implicitement ajoutées restent à vérifier. Transformer la syntaxe ne fournit pas les API standard manquantes. Deux compilations différentes ne prouvent pas l'exécution du même artefact. Une réussite dans une WebView au premier plan ne prouve pas la continuité en arrière-plan. Tout futur ajout de dépendance d'exécution impose une révision explicite de cette contrainte et une nouvelle vérification.



---

## Architecture avant consolidation du 3 décembre 2026

> Copie conservée lors de la consolidation du 3 décembre 2026. Les statuts ci-dessous sont historiques ; consulter [PROGRESS.md](../../PROGRESS.md) pour le suivi courant.

# Kuikuiz — Architecture technique

État de référence : 29 novembre 2026. Ce document décrit les orientations et contraintes actuelles, pas le journal des essais.

- [État des lieux et reste à faire](../ETAT_DES_LIEUX.md)
- [Cahier des charges](../SPECIFICATIONS.md) : règles fonctionnelles validées, dont le buzzer à développer.
- [Questions ouvertes](../QUESTIONS_OUVERTES.md) : inconnues actuelles regroupées ; chronologie conservée dans une archive séparée.
- [Guide de lecture du code](../LIRE_LE_CODE.md) : points d’entrée, chemin d’une réponse et conventions de commentaires.
- [Parcours Android intégré](../experiments/P59_PREPARATION_LANCEUR_ANDROID.md) : préparation dans le lanceur, vérification native sur le moteur partagé et création directe dans le navigateur ; limites du téléchargement actuel.
- [Contrôle du chemin local](../experiments/P60_DIAGNOSTIC_CHEMIN_LOCAL.md) : identité d’instance corrélée entre HTTP/WS, ressources et observation navigateur ; aucune attestation matérielle ou du trafic OS.
- [Reprise depuis le lanceur](../experiments/P61_REPRISE_LANCEUR_ANDROID.md) : état du service, redémarrage local et accès conservé dans le navigateur, sans transfert natif de droits.
- [Historique archivé de l'architecture](ARCHITECTURE_HISTORIQUE_2026-11-25.md) et [index des expériences](../experiments/README.md) : preuves, incidents et limites détaillés.

## Les deux configurations de jeu

Les schémas Mermaid ci-dessous représentent les chemins du jeu. L’animateur pilote ; l’hôte technique exécute le moteur et conserve les réponses. Ces rôles peuvent appartenir à des personnes différentes.

### Internet : serveur distant HTTPS/WSS

```mermaid
flowchart LR
  A["🎛 Animateur<br/>Navigateur PC ou téléphone"]
  J["📱 Joueurs<br/>Wi-Fi ou données mobiles"]
  subgraph Maison["Hébergement de test à domicile"]
    B["Livebox<br/>443 public → 8444 Raspberry"]
    S["Raspberry · Node.js<br/>Moteur TypeScript partagé"]
    D[("SQLite<br/>Réponses et scores")]
    L[("Archives privées<br/>Collectes de journaux")]
    B <--> S
    S <--> D
    S --> L
  end
  A <-->|"Internet · HTTPS : écrans et ressources<br/>WSS : commandes, états, journaux"| B
  J <-->|"Internet · HTTPS : écrans et ressources<br/>WSS : réponses et confirmations"| B
  N["jeu.ddns.net<br/>DNS public + certificat reconnu"] -. "Adresse de connexion" .-> B
  classDef client fill:#e0f2fe,stroke:#0284c7,color:#0c4a6e
  classDef host fill:#dcfce7,stroke:#16a34a,color:#14532d
  class A,J client
  class S,D,L host
```

Tous les clients doivent pouvoir joindre le serveur Internet. Le préchargement ne déplace pas le moteur sur les téléphones. Ce montage a été testé avec Safari iPhone ; le PC d’entreprise reste un client navigateur, sous réserve des accès autorisés par son réseau.

### Local : Android hôte sur son point d’accès, HTTP/ws

```mermaid
flowchart TB
  R["📦 Source du quiz · Raspberry<br/>Accessible pendant la préparation"]
  subgraph Local["Wi-Fi du point d’accès Android · jeu local"]
    H["📡 Pixel · application hôte<br/>Copie locale du quiz<br/>Moteur TypeScript partagé"]
    D[("SQLite Android<br/>Réponses et scores")]
    A["🎛 Animateur navigateur<br/>Sur Pixel ou autre appareil autorisé"]
    J["📱 Joueurs navigateurs<br/>Connectés au point d’accès"]
    H <--> D
    A <-->|"HTTP : interface et ressources<br/>ws : commandes et états"| H
    J <-->|"HTTP : interface et ressources<br/>ws : réponses et confirmations"| H
  end
  R -. "Avant la partie : téléchargement<br/>et vérification du paquet" .-> H
  X["Internet non requis pendant le jeu<br/>Pas de relais automatique vers le serveur public"]
  H --- X
  classDef client fill:#e0f2fe,stroke:#0284c7,color:#0c4a6e
  classDef host fill:#dcfce7,stroke:#16a34a,color:#14532d
  class A,J client
  class H,D host
```

Exemple de l’essai P41 : `http://10.186.21.94:8080`, WebSocket sur `8788`. L’adresse dépend du point d’accès et doit être vérifiée à chaque montage. Les clients ouvrent directement cette origine HTTP ; ce n’est pas une page HTTPS publique qui ouvre un WebSocket non sécurisé. Aucun DNS ni certificat n’est nécessaire pour cet accès par IP. Les échanges ne sont pas chiffrés. Le parcours Pixel animateur et Redmi joueur est validé sur les trois questions texte ; Safari local reste à tester. Un PC sur un autre réseau ne peut pas projeter cette partie sans chemin réseau autorisé ; le relais de projection décrit plus bas reste à développer.

### Préparation et lancement : même règle, stockages différents

**Détection réseau Android 0.42 :** `AndroidHotspotDiscovery` observe les interfaces de partage Wi-Fi avec l’API publique 36 et `ACCESS_NETWORK_STATE`, tandis que `ConnectivityManager` distingue les réseaux Wi-Fi/Ethernet connectés. La classe API 36 est isolée derrière un contrôle de version ; les autres systèmes gardent un choix manuel. `LocalNetworkSelection` porte la politique de sélection pure ; `HostingActivity` présente les rôles et garde les IP/interfaces dans les détails repliés. Aucun préfixe IP ou nom `wlanN` n’est interprété comme une preuve du point d’accès. SDK de compilation 36, minimum/target inchangés ; moteur et interface web inchangés. Cette capacité Android n’est pas un prérequis du futur adaptateur iOS. Voir [P52](../experiments/P52_DETECTION_RESEAU_ANDROID.md).

**Sélection de l’hôte, version 0.41 :** `HostingActivity` devient l’activité ouverte par l’icône Android et porte le choix Serveur/Local ; l’ancien écran de sondes est accessible par Diagnostic. Le mode Serveur ouvre l’animation publique ; Local démarre `QuizService` en HTTP/ws et ouvre le navigateur sur une IPv4 LAN sélectionnée. La maquette web ne propose plus ce choix : `hosting.js` vérifie seulement l’hôte réellement ouvert via `connection.json` et reprend les paramètres non secrets du lanceur. Le lien applicatif `kuikuiz://host` reste accepté pour compatibilité, sans bouton de transfert dans la nouvelle page web. Aucun jeton de salle ou serveur arbitraire n’est transmis. Le QR reprend l’origine réellement ouverte. Pas de connexion HTTPS publique vers un ws local, de migration de partie ni de modification automatique des réglages du point d’accès. Historique du premier parcours dans [P50](../experiments/P50_CHOIX_HEBERGEMENT_LOCAL.md), évolution dans [P51](../experiments/P51_ENTREE_APPLICATION_ANDROID.md).

```mermaid
sequenceDiagram
  participant Source as Source du quiz
  participant H as Hôte technique
  participant A as Animateur
  participant J as Joueur
  participant DB as SQLite de l’hôte
  Source-->>H: Avant la partie : paquet disponible et vérifié
  A->>H: Créer la salle
  J->>H: Charger l’interface et rejoindre avant lancement
  H-->>J: Manifeste et ressources de préparation
  J->>J: Vérifier tailles, SHA-256 et relecture
  J->>H: Signaler prêt pour cette révision
  A->>H: Demander le lancement
  H->>J: Demander une vérification finale
  J->>H: Préparation confirmée
  alt Hôte et tous les inscrits prêts
    H-->>A: Lancement accepté
    H-->>J: Question et temps autoritaire
    J->>H: Réponse avec identifiant stable
    H->>DB: Transaction : réponse et score
    DB-->>H: Commit réussi
    H-->>J: Réponse confirmée
  else Préparation incomplète
    H-->>A: Lancement bloqué, préparation à reprendre
  end
```

L’animateur est aussi un client à préparer. En HTTPS, les ressources utilisent le cache navigateur disponible en contexte sécurisé ; en HTTP local, l’adaptateur les garde en mémoire par onglet. Recharger en HTTP nécessite donc de retrouver l’hôte pour servir et préparer de nouveau l’interface. Une réponse déjà confirmée reste dans SQLite. Le prototype ne prouve pas encore la consommation de médias de question préchargés. Le chronomètre et la clôture sont décidés par l’hôte ; les animations sont locales.

### Rapatrier les journaux d’un essai

L’animateur active la collecte pour sa salle puis la demande. Les joueurs connectés transmettent leurs journaux par le même WebSocket que le jeu, avec limites et acquittements ; l’hôte rassemble aussi son journal serveur. L’animateur télécharge le JSON groupé avant arrêt de l’hôte. Sur Node configuré pour l’archivage, il peut aussi l’enregistrer dans le répertoire privé du serveur. Depuis Android 0.32 provisionné pour P43, l’application peut aussi transmettre la collecte en HTTPS au serveur d’archives ; l’export local reste disponible. Les journaux ne remplacent pas les transactions SQLite.

[P43](../experiments/P43_ENVOI_COLLECTE_ANDROID.md) prépare l’envoi natif Android vers le serveur HTTPS lorsque celui-ci est joignable : accès animateur local, clé de dépôt privée dans l’application, filtrage et quotas à réception, confirmation après écriture durable. L’activation distante et le provisionnement ont été autorisés pour l’essai, puis vérifiés en ligne. Aucun envoi automatique ni file persistante n’est ajouté ; l’export local et la collecte ws fonctionnent indépendamment de ce transfert Internet.

## Étude de distribution sécurisée

[P40](../experiments/P40_REVUE_HTTPS_PIXEL_SEUL.md) clôt la revue bornée des pistes HTTPS pour les contraintes actuelles : aucune voie supportée identifiée pour le Pixel standard seul, sans DNS manuel ni autorité privée et sans Internet. Conclusion pratique, pas preuve d’impossibilité universelle. Le repli HTTP/ws autorisé est expérimenté dans [P41](../experiments/P41_PREPARATION_HTTP_LOCALE.md) : préparation en mémoire avec contrôle partagé des empreintes, moteur et SQLite inchangés. Le parcours Chrome PC avec hôte Pixel via son point d’accès est positif (trois questions, 3 000 points, recharge), accès amont coupés selon l’utilisateur et Ethernet PC conservé. Ni cache PWA persistant HTTP ni compatibilité Safari locale ne sont démontrés.

**Priorité validée :** poursuivre HTTPS/WSS pour le Pixel seul, avec une investigation bornée du nom et du DNS sur Android ordinaire, notamment la surface publique actuelle API 37 du Pixel relevé. HTTP/ws est autorisé en repli explicite pour le local si aucune solution praticable n’est trouvée, sans changer HTTPS sur Internet. Ce repli exigera un adaptateur de préparation compatible avec les API disponibles en HTTP ; moteur et protocole métier resteront communs. Voir [la décision fonctionnelle](../SPECIFICATIONS.md#43-transport-local--décision-du-29-novembre-2026).

[P39](../experiments/P39_PIXEL_LOCAL_HORS_LABORATOIRE.md) complète l’étude pour le Pixel seul : audit du SDK public 35 et documentation actuelle, sans réglage DNS de hotspot identifié dans les surfaces examinées. Ce résultat n’est pas une preuve d’impossibilité universelle. Une sonde DNS et un protocole sont prêts ; validation physique, résolution automatique sans Internet et confiance TLS sans autorité privée restent nécessaires avant de choisir le provisionnement par hôte. Aucun changement de l’hébergement public.

[P25](../experiments/P25_HTTPS_WSS_HORS_LABORATOIRE.md) compare les options hors laboratoire. Domaine et certificat public propres à l'hôte avec résolution locale sont proposés à l'étude ; les permissions réseau local modernes méritent une sonde distincte mais ne chiffrent pas ws. Une sonde publique HTTPS/WSS distincte du jeu est validée sur la Raspberry avec jeu.ddns.net et Let’s Encrypt : voir [P34](../experiments/P34_HTTPS_PUBLIC_RASPBERRY.md). Le jeu expérimental est ensuite publié selon [P35](../experiments/P35_JEU_HTTPS_PUBLIC_RASPBERRY.md), avec profil public optionnel dans l’adaptateur Node, limites d’essai et collecte laboratoire refusée. La distribution locale sans Internet reste à démontrer ; certificats de laboratoire conservés séparément.

## Préparation et autonomie — cible du 28 novembre

Les [spécifications](../SPECIFICATIONS.md#42-préparation-commune-et-modes-de-connexion--validé-le-28-novembre-2026) distinguent Internet, local autonome et connexion limitée, avec une préparation commune. Les ressources lourdes sont préchargées ; le serveur reste autoritaire et joignable pendant le jeu. Le lancement est bloqué si l'hôte ou un joueur inscrit n'a pas terminé sa préparation ; l'exclusion préalable d'un joueur non prêt reste possible. [P27](../experiments/P27_PREPARATION_RESSOURCES.md) intègre le contrôle dans les adaptateurs Node/Android : manifeste public à empreintes, préparation par connexion et vérification finale numérotée avant lancement. Parcours 0.22 validé sur Chrome et Firefox Redmi avec hôte Pixel ; exclusion des joueurs non prêts encore à implémenter. Un premier accès sans Internet exige que l'hôte serve aussi l'interface. Un réseau mobile implique un chemin vers un serveur accessible, pas une connexion directe supposée au serveur privé du Pixel. Aucun adaptateur ou relais nouveau n'est choisi ici.

## Diagnostic et collecte laboratoire

**Instrumentation 0.43 :** `latency.js` porte les compteurs bornés et calculs sur horloge injectée ; `latency-ui.js` adapte visibilité, préférence de réseau déclarée et panneau Diagnostic. Les hôtes Node/Android traitent `latency-probe` après identification et contrôle du laboratoire, sans moteur ni transaction métier. Les événements de synthèse passent par le filtrage commun `log-collection.js`, qui recalcule le bilan des collectes et archives. L’export fige les mesures avec le journal correspondant ; aucun transfert continu vers la Raspberry. Voir [P53](../experiments/P53_MESURES_LATENCE.md).

**Évolution 0.36 (P45) :** les clients joueurs suivent le mode laboratoire annoncé par leur salle, et l’animateur dispose d’un nettoyage explicite des traces de cette partie sur les clients connectés. La commande et les accusés passent par le protocole de diagnostic partagé ; les absents ne sont pas annoncés comme effacés. Les collectes déjà reçues et les archives privées sont conservées. Le journal local peut aussi être vidé sur demande confirmée, sans toucher aux accès ni aux caches.

Les accès mémorisés à l’accueil sont masqués après 24 heures sans utilisation et peuvent être oubliés manuellement. Cette durée s’applique aux pointeurs du navigateur : elle ne définit pas la conservation des données SQLite sur l’hôte. Un ancien pointeur sans date reçoit une seule fenêtre de migration ; les contrôles d’identité serveur restent nécessaires pour reprendre un accès récent.

**Présentation des versions :** un libellé principal simple (« Kuikuiz 0.34 »), puis des détails techniques repliables : révision de l’interface, cache attendu par cette interface, cache réellement annoncé par le worker qui contrôle la page et version de l’hôte lorsqu’elle est communiquée. L’absence de worker en HTTP local ne doit pas être présentée comme un cache actif ; un ancien worker ne répondant pas à la sonde reste « version non identifiée ». La version d’une page en cache et celle de l’hôte peuvent différer. Le journal garde la révision web pour analyser les essais.

Le journal client local borné et son export individuel sont intégrés ([P28](../experiments/P28_JOURNAL_DIAGNOSTIC.md)). La collecte groupée, activée explicitement par l’animateur pour une salle d’essai, provoque une réponse automatique des participants à sa demande ([P29](../experiments/P29_COLLECTE_LABORATOIRE.md)). Aucune collecte au chargement ou en continu. À la demande de l’utilisateur le 29 novembre, le serveur Internet d’essai peut aussi l’autoriser par configuration explicite allowPublicCollection ; le profil public la refuse par défaut. Les droits, plafonds et limites mémoire restent identiques ; ce n’est pas une activation générale pour le produit public.

L’export schéma 2 ajoute une fiche d’essai, le contexte des appareils et un journal serveur borné à 300 événements par salle ([P31](../experiments/P31_CONTEXTE_ESSAIS_JOURNAL_SERVEUR.md)). Le protocole pur partagé filtre et fige les données ; les adaptateurs injectent horloge et environnement. Les événements serveur, la fiche et les journaux reçus sont en mémoire et purgés à l’arrêt ou à la désactivation du laboratoire. Export réservé à l’animateur, transferts bornés sous la limite de messages existante de 4 Kio. Une émission n’est pas une réception prouvée et le journal ne remplace jamais le registre transactionnel des réponses.

La 0.27 est compilée et installée ; les nouveaux ajouts P31 restent à recetter sur téléphone. Les acquis manuels P28–P30 et les limites de chaque essai sont résumés dans l’état des lieux, sans être reportés ici comme tâches non commencées.

Le 29 novembre, l’utilisateur demande aussi un archivage direct des collectes sur la Raspberry : [P36](../experiments/P36_ARCHIVAGE_JOURNAUX_RASPBERRY.md). Option de l’adaptateur Node, hors moteur et hors routes statiques, avec droits animateur, quotas et confirmation après synchronisation des fichiers. Cet archivage privé persiste au redémarrage, contrairement à la collecte en mémoire ; le téléchargement reste disponible. Pas d’équivalent Android ajouté dans ce lot.

## Surveillance des connexions

Les adaptateurs contrôlent les sockets silencieuses (intervalle serveur 5 s) et le navigateur au premier plan renouvelle une connexion sans message depuis 8 s ; une ouverture bloquée est renouvelée après 5 s. La collecte choisit la dernière connexion authentifiée du participant. Ce sont des réglages expérimentaux, pas des délais garantis ni une preuve de maintien en arrière-plan. Voir [P30](../experiments/P30_RECONNEXION_RAPIDE.md) pour les mesures manuelles.

## Composants actuels

| Composant | Responsabilité |
|---|---|
| Moteur TypeScript | Règles déterministes, état sérialisable ; aucune dépendance d'exécution externe |
| Protocole et projection communs | Validation des messages, traduction des commandes, vues autorisées selon le rôle |
| Adaptateur Node.js | Serveur WebSocket/HTTP, orchestration et stockage SQLite sur PC de développement |
| Adaptateur Android | Runtime JavaScript embarqué, serveur local et SQLite natif ; même artefact moteur |
| Interface web jouable | Vues animateur/joueur, accès mémorisés, reconnexion et cache de l'interface |
| Atelier visuel | Simulation autonome pour discuter les écrans ; ne prouve pas de capacité métier supplémentaire |
| Tests et sondes | Portabilité, transactions, reprise, charge simulée et recettes sur appareils |

Le prototype joue trois questions à choix unique. SQLite conserve les scores et réponses ; les confirmations suivent le commit. La reprise se fait au dernier checkpoint durable, en pause. Le cache PWA ne remplace pas le serveur et ne confirme aucune réponse.

La présence provient des connexions authentifiées, avec un retard possible de détection. Le podium partagé est un état de présentation durable dans une table additive, sans changement des règles de score. HTTPS/WSS et certificats restent une solution de laboratoire. Le premier mode Buzzer est intégré aux salles en 0.28 ; l’intégration aux questions et le relais distant restent à développer.

Les numéros de sections ci-dessous sont conservés pour faciliter la continuité avec les références existantes.

## 8. Architecture et modes réseau — décisions récentes

Les essais HTTPS/WSS locaux restent conditionnés par la confiance de laboratoire et les adresses couvertes par le certificat. Voir [P20](../experiments/P20_WSS_POINT_ACCES_SANS_INTERNET.md) pour le protocole et les preuves.

- Moteur de jeu commun écrit en **TypeScript**, indépendant du mode d'hébergement ; partage des règles métier et du protocole, avec adaptateurs spécifiques selon l'environnement.
- Hébergement distant sur serveur **Node.js** pour les joueurs connectés par LTE/4G/5G et Internet.
- Hébergement local du prototype sur **Android**, via une application hôte native et un runtime JavaScript embarqué sans Node.js. L'hôte peut appartenir à l'animateur ou à un joueur ; l'endurance et la diversité des appareils restent à valider.
- Android reste la cible hôte du premier prototype. **iOS/iPhone est aussi une plateforme cible pour l’animation et l’hébergement local**, confirmé le 2 décembre : son implémentation est différée, mais ce n’est pas une simple option du périmètre produit. Aucune solution d’hébergement/partage réseau iOS n’est encore sélectionnée ni démontrée. Distinguer sa recette d’animation web sur serveur distant de celle d’un iPhone hôte local. Garder moteur et protocole partagés ; découverte réseau, lancement de l’hôte et permissions relèvent des adaptateurs Android/iOS. Une API Android ne doit pas devenir un prérequis commun. Voir `QUESTIONS_OUVERTES.md`.
- Trois configurations : (1) point d'accès Wi-Fi du téléphone Android animateur sans Internet ; (2) routeur Wi-Fi externe sans Internet avec téléphone Android hébergeur ; (3) LTE/Internet avec serveur distant.
- Communication temps réel par **WebSocket** ; attention aux restrictions des navigateurs pour une PWA HTTPS vers une adresse locale ws:// et à l'exigence de contexte sécurisé pour les service workers.
- **Préparation commune, décision du 28 novembre :** les ressources sont préchargées dans tous les modes ; l'installation PWA reste recommandée et facultative. L'hôte local préparé doit aussi pouvoir fournir l'interface à un premier joueur sans Internet avant lancement. Cela remplace l'hypothèse d'un premier chargement Internet obligatoire ; cette capacité et son parcours HTTPS/DNS restent à démontrer.
- Rejoindre une session locale via **QR code**, avec saisie manuelle en secours ; fonctionnement inter-navigateurs à valider.
- En salle d'attente, préchargement des médias et contenus de la session depuis le serveur local ; état « prêt ».
- Le diagnostic réseau est **non bloquant** : mesure de la latence, de la stabilité, des pertes/retards et des déconnexions, avant et pendant la partie ; avertissement explicite, suggestion d'un autre mode de connexion si pertinent, décision finale laissée à l'animateur.

## 9. Stratégie de MVP et validation
- Priorité à la **validation de l'autonomie locale, de la connectivité et du temps réel**, et non à une simple réduction du périmètre fonctionnel.
- Tests de charge automatisés avec **30 joueurs simulés**. Validation physique progressive : Pixel + PC, quelques Android/iPhone, puis environ **dix téléphones** accessibles. Un essai éventuel avec **30 téléphones physiques** est différé jusqu'à maturité suffisante et disponibilité des collègues ; il ne bloque pas le développement initial. Tester les trois modes réseau et ne pas extrapoler les capacités physiques non mesurées.
- Mesurer d'abord les performances réelles avant de fixer les seuils d'acceptation de latence et de reconnexion.
- Mesures : latence, jitter, pertes de messages, écarts de synchronisation, temps de reconnexion, stabilité, comportement en pause et après restauration.
- Invariants de fiabilité : **aucune réponse confirmée ne doit être perdue ni comptabilisée deux fois**. Ces invariants sont distincts des objectifs de performance à fixer après mesure.
- Une expérience Android/PWA locale indépendante et une expérience de portabilité du moteur commencent dès le départ, sans attendre la fin du prototype Node.js. Voir `PLAN_PROTOTYPE_FAISABILITE.md`.
- Risques à compléter : nombre réel de clients admis par le point d’accès Android, diversité des appareils exécutant le moteur déjà éprouvé sur Pixel, cycle de vie/veille, compatibilité HTTPS/WSS et cache selon navigateur, et parcours hors Internet hors laboratoire.

## 11. Séparation hôte technique / animateur — décision validée
- **Hôte technique** : appareil Android qui exécute le serveur local et le moteur de jeu.
- **Animateur** : personne qui pilote la session depuis son propre téléphone ou un PC ; seul l'animateur initial détient les commandes en v1.
- Les deux rôles peuvent être portés par **deux appareils et deux personnes distincts**.
- Héberger la session ne donne aucun droit d'animation ; les permissions dépendent de l'identité autorisée de la commande.
- L'hôte technique peut être le téléphone **d'un joueur**, à condition de vérifier que son interface joueur et le serveur peuvent fonctionner simultanément et durablement.
- En mode routeur Wi-Fi externe, le téléphone hôte n'a pas besoin d'assurer lui-même le point d'accès.
- Points de validation : maintien du serveur pendant l'utilisation de l'interface joueur, verrouillage de l'écran, veille, coupure réseau, batterie et restauration de la partie.

## 12. Animation depuis un PC professionnel — décision validée
- Un PC d'entreprise fortement verrouillé n'est **pas destiné à héberger le serveur de jeu localement**.
- L'animateur y utilise **une interface web dans le navigateur**, connectée à un **serveur distant** via le réseau autorisé par l'entreprise.
- Aucun besoin prévu d'installer Node.js, Docker ou un exécutable serveur sur ce PC.
- L'accès au serveur distant reste soumis aux règles de filtrage réseau de l'entreprise ; aucun contournement de ces règles n'est prévu.
- L'idée d'un serveur Windows portable sur PC d'entreprise est **écartée du périmètre retenu**.

### Variante validée : jeu local et projection via un relais distant

Le PC peut aussi servir uniquement d'écran de projection pour une partie hébergée localement sur Android. Ce relais de projection est distinct du serveur distant qui héberge une partie Internet.

```text
Téléphones joueurs -- Wi-Fi du point d'accès --> Android : moteur et serveur local
                                                        |
                                                  Internet mobile
                                                        |
                                                        v
                                                Relais de projection
                                                        ^
                                                        |
                                              Internet entreprise
                                                        |
                                                PC web --> Projecteur
```

- L'hôte publie uniquement l'état autorisé pour l'écran commun ; pas de réponses individuelles destinées à être traitées par le relais, pas de règles métier ni de calcul des scores dans le relais.
- Les échanges de projection sont sécurisés en HTTPS/WSS ; mécanismes d'accès, association à la session et protocole restent à choisir. Le rôle de projection ne donne aucun droit d'animation.
- L'adaptateur de publication et le relais sont séparés du moteur. Une panne de publication ne bloque ni traitement local ni confirmation des réponses.
- Prévoir un état de projection versionné et une resynchronisation vers le dernier état autorisé après reconnexion, sans réaffichage d'un état ancien reçu en retard. Signaler la perte de connexion côté écran.
- Valider simultanément point d'accès Wi-Fi, serveur Android, connexion mobile sortante et accès depuis le navigateur d'entreprise, sans contournement des politiques réseau.
- Ce scénario ajoute un relais Internet au besoin démontré, sans choisir d'hébergeur ni autoriser de déploiement. Il ne remplace pas les essais locaux sans Internet et ne garantit pas l'égalité des latences entre joueurs.

## 13. Hébergement distant de test — à approfondir
- Aucun hébergeur ni serveur distant définitif n'est choisi à ce stade.
- Le NAS personnel **Synology DS212j (256 Mo)** n'est **pas retenu** comme serveur de test : plateforme trop ancienne et limitée, particulièrement pour une exposition sur Internet.
- Le Raspberry **Quizcotte** est un **Pi 3 Model B Rev 1.2**, système Lite 64 bits aarch64. Le jeu Node/SQLite a été testé sur le LAN en HTTP/ws ([P26](../experiments/P26_RASPBERRY_JEU_DNS.md)) ; cela ne valide ni trente téléphones, ni une exposition Internet sécurisée.
- Étudier l'accès Internet sécurisé (HTTPS/WSS, nom DNS, connectivité et protection du réseau domestique) et comparer avec un petit hébergement cloud.
- Ce choix **ne bloque pas** le développement initial sur PC personnel.

## 14. Portabilité du moteur — contraintes permanentes

- Le moteur TypeScript ne possède **aucune dépendance d'exécution externe**, directe ou transitive. TypeScript et les outils de compilation/test sont des dépendances de développement, absentes de l'artefact exécuté.
- Le moteur utilise un sous-ensemble explicite de JavaScript standard dont le support sera vérifié sur le runtime Android retenu. Le prototype utilise AndroidX JavaScriptEngine ; les versions et paramètres effectifs sont décrits par les fichiers de compilation. La preuve sur Pixel ne couvre pas tous les appareils Android.
- Il définit ses commandes et résultats métier et ne dépend pas du protocole réseau. Les adaptateurs traduisent les messages vers les commandes métier. Zod, `ws`, SQLite, les pilotes natifs et les outils web restent hors du moteur.
- Son contrat est une transformation : état + commande + contexte déterministe → nouvel état + résultat métier. Le temps logique autoritaire et les identifiants sont fournis ; tout hasard nécessaire est explicitement contrôlé.
- Les API Node.js, navigateur et Android restent dans les adaptateurs. Le moteur n'utilise pas `process`, `Buffer`, `require`, `node:*`, `window`, `document`, `fetch`, `WebSocket`, les stockages navigateur ou les ponts Android. Il ne lit pas directement `Date.now()`, `Math.random()` et ne programme pas de temporisateur.
- Les états sont des données sérialisables, sans fonction ni objet natif. Les tris, départages et calculs définissent leurs règles sans dépendre implicitement de la locale ou de l'ordre des données.
- L'orchestrateur sérialise les commandes d'une session et distingue résultat métier et confirmation durable : une réponse n'est confirmée au joueur qu'après commit. SQLite transactionnel est privilégié, avec adaptateurs Node.js et Android intégrés et scénarios de panne à compléter ; pas d'event sourcing général.

### Contrôles automatiques à conserver

- Configuration TypeScript du moteur sans DOM ni types Node.js.
- Analyse syntaxique des imports et références globales : refus des imports hors moteur, imports dynamiques, `require`, chargements construits et API interdites.
- Analyse du graphe résolu, incluant alias et réexportations, et contrôle du manifeste/fichier de verrouillage : aucune dépendance d'exécution externe directe ou transitive.
- Inspection de l'artefact pour détecter imports résiduels, helpers et polyfills implicitement ajoutés.
- Tests négatifs prouvant qu'une violation directe ou indirecte fait échouer les contrôles.
- Exécution sur Android du même artefact en complément des contrôles statiques.

### Jalon : même artefact sur Node.js et Android

Compiler une seule fois un artefact JavaScript autonome, puis charger exactement les mêmes octets sur Node.js et dans un runtime JavaScript Android **sans Node.js**. Comparer les empreintes SHA-256 et exécuter les mêmes scénarios JSON avec temps, identifiants et ordre des commandes imposés. Les enveloppes chargent le moteur et échangent les données, sans réécrire les règles en Kotlin.

Les résultats après chaque commande doivent être identiques après normalisation et conformes aux résultats métier attendus. Les scénarios couvrent réponses correctes/incorrectes/tardives, secondes soumissions et retransmissions, pause/reprise, score, ex aequo, sérialisation et poursuite après rechargement de l'état.

Ce jalon démontre l'exécution des règles testées, leur déterminisme et le passage des données sur l'appareil/runtime testés. Il **ne démontre pas** WebSocket, HTTPS/WSS local, stockage durable, maintien en arrière-plan, PWA hors ligne ou capacité à 30 joueurs. Ces validations restent indépendantes.

### Risques de portabilité encore ouverts

Les essais sur Pixel valident le runtime et le pont retenus pour les scénarios exécutés. Le support sur d'autres appareils et les dépendances implicitement ajoutées lors de futures évolutions restent à vérifier. Transformer la syntaxe ne fournit pas les API standard manquantes. Deux compilations différentes ne prouvent pas l'exécution du même artefact. Une réussite dans une WebView au premier plan ne prouve pas la continuité en arrière-plan. Tout futur ajout de dépendance d'exécution impose une révision explicite de cette contrainte et une nouvelle vérification.

## Mode Buzzer intégré — préparation 0.28

Le choix Quiz/Buzzer réutilise salles, accès, préparation et interfaces web. Un moteur TypeScript pur distinct, packages/buzzer, conserve le moteur quiz et son empreinte. L’artefact buzzer est vérifié et chargé à l’identique sur Node/Android ; ses API d’environnement et dépendances externes sont refusées au build. Table additive mock_buzzer avec état et empreinte ; les anciennes salles sans ligne restent des quiz. Les buzz sont confirmés après commit, un par joueur et séquence, avec retransmission idempotente ; une reprise ferme la séquence active sans perdre l’ordre enregistré et attend le réarmement manuel. Projection partagée et ordre hôte, sans horloge client. [P32](../experiments/P32_BUZZER_INTEGRE.md) décrit le réglage expérimental de collecte et les recettes restantes.

## Préparation de l’hôte depuis une source — 0.29

[P33](../experiments/P33_PREPARATION_HOTE_RASPBERRY.md) ajoute un paquet de données privé publié par la Raspberry et activé sur Android après contrôles et transaction SQLite. Pas de code téléchargé ; questions copiées dans les nouvelles salles, corrections hors manifeste public. Premier lot borné à l’illustration existante, interface encore embarquée. Source HTTP avec accès réservé pour le laboratoire, sans garantie de confidentialité du transfert ; production HTTPS non résolue. Les parties et certificats existants sont conservés.
