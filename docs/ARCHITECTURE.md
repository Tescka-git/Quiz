# Kuikuiz — architecture technique

Référence consolidée : **3 décembre 2026**, code 0.48/web59. [PROGRESS.md](../PROGRESS.md) porte le suivi ; [SPECIFICATIONS.md](SPECIFICATIONS.md) les règles ; [QUESTIONS_OUVERTES.md](QUESTIONS_OUVERTES.md) les arbitrages. Les formulations antérieures et leurs réserves sont conservées dans [l’archive](archives/ARCHITECTURE_HISTORIQUE_2026-11-25.md).

## Les deux configurations de jeu

### Internet : serveur distant HTTPS/WSS

```mermaid
flowchart LR
  A["Animateur · navigateur PC ou téléphone"] <-->|"HTTPS / WSS"| B["Livebox · 443 → 8444"]
  J["Joueurs · Wi-Fi ou données mobiles"] <-->|"HTTPS / WSS"| B
  B <--> H["Raspberry · Node.js / moteur commun"]
  H <--> D[(SQLite)]
  H --> L[(Archives privées)]
  N["Nom DDNS + certificat public"] -. "Adresse de connexion" .-> B
```

Le serveur distant traite les commandes et conserve les réponses. Un joueur connecté au point d’accès du Pixel peut encore utiliser ce serveur public : le Wi-Fi emprunté ne détermine pas l’hôte du jeu. HTTPS public reconnu est démontré dans le laboratoire domestique, notamment avec Safari ; ce n’est pas un hébergement de production qualifié.

### Local : Android hôte sur son point d’accès, HTTP/ws

```mermaid
flowchart TB
  S["Source de paquet · optionnelle"] -. "Avant le jeu : copie de données vérifiée" .-> H
  subgraph LAN["Réseau local · Internet peut rester actif"]
    H["Application Android · moteur commun / serveur natif"] <--> D[(SQLite Android)]
    A["Animateur · navigateur"] <-->|"HTTP / ws"| H
    J["Joueurs · navigateurs"] <-->|"HTTP / ws"| H
  end
  H -. "Envoi volontaire des collectes si Internet disponible" .-> R["Récepteur HTTPS Raspberry"]
```

HTTP 8080 et WebSocket 8788 sur l’adresse locale réellement choisie ; aucun basculement automatique vers Internet. Le point d’accès n’a pas à fournir Internet pour jouer. Les quiz peuvent être inclus dans l’APK ; la source de téléchargement actuelle ne concerne qu’un paquet classique expérimental. Un autre appareil peut animer si le réseau lui donne accès à l’hôte et s’il possède les droits. Le réseau habituel partagé est également possible ; le point d’accès n’est pas obligatoire.

### Préparation et lancement : même règle, stockages différents

```mermaid
sequenceDiagram
  participant N as Lanceur Android
  participant H as Hôte
  participant A as Animateur web
  participant J as Joueur web
  N->>N: Vérifier quiz et ressources locaux
  N->>H: Démarrer l’hébergement local
  N->>A: Créer ou retrouver l’accès, selon le geste
  H-->>A: Manifeste public et révision
  H-->>J: Manifeste public et révision
  A->>A: Préparer et relire les ressources
  J->>J: Préparer et relire les ressources
  A->>H: Prêt lié à la connexion et au contrôle
  J->>H: Prêt lié à la connexion et au contrôle
  A->>H: Lancer la question
  H->>H: Vérifier hôte et tous les inscrits
  H-->>A: Lancer ou signaler préparation incomplète
```

En mode Internet, le lanceur ne démarre pas d’hôte sur le téléphone. Le navigateur prépare ses ressources auprès du serveur distant. En HTTPS : cache navigateur/worker en contexte sécurisé ; en HTTP local : mémoire par onglet, sans service worker persistant. Une recharge HTTP exige donc l’hôte accessible. Les réponses déjà confirmées restent en SQLite. Le média de préparation actuel est une illustration technique, pas une preuve de consommation de médias de question.

## Composants actuels

| Source canonique | Responsabilité |
|---|---|
| `packages/engine/src/engine.ts` | Question et quiz, temps injecté, score fixe/dégressif, état sérialisable |
| `packages/buzzer/src/buzzer.ts` | Buzzer hors quiz, collecte des suivants et réarmement manuel |
| `packages/protocol/` | Validation v1, projection autorisée, préparation et protocole des journaux |
| `apps/server-node/mock-server.mjs`, `mock-rooms.mjs` | HTTP(S)/WS, identités, orchestration, préparation et salles |
| `apps/server-node/persistence/` | SQLite Node transactionnel ; sonde question isolée et stockage quiz distincts |
| `experiments/android-local-pwa/android/` | Adaptateur hôte actif : JavaScriptEngine, HTTP/WS, SQLite, service et lanceur |
| `apps/web/mock/` | Application jouable ; temps affiché interpolé, aucune autorité sur les scores |
| `apps/web/layout/` | Maquettes simulées, distinctes des capacités réellement disponibles |
| `tooling/`, `tests/` | Construction, contrôles de portabilité, pannes, charge simulée et parcours |

Le découpage est modulaire mais ne correspond pas encore à des workspaces npm ni à l’arborescence cible initiale. « mock » désigne un prototype avec de vrais WebSockets/SQLite. L’hôte Android dans `experiments/` n’est pas jetable pour le fonctionnement actuel. Voir [LIRE_LE_CODE.md](LIRE_LE_CODE.md).

## Persistance, confirmations et reprise

Depuis le candidat web76, la commande de réponse accepte aussi une liste d’identifiants. Le moteur traite le QCM multiple comme un ensemble et contrôle la position pour la remise en ordre ou les associations. Le stockage conserve le même schéma SQLite et écrit la sélection et son score dans le JSON de la réponse avant confirmation. Node et Android continuent de vérifier l’empreinte de leur artefact. Ils reconnaissent explicitement l’empreinte précédente pour les salles de l’ancien format, sans réécrire leurs empreintes ni convertir leurs réponses à choix unique.

En web77, le protocole distingue aussi la réponse écrite et la paire de coordonnées normalisées. La projection partagée filtre les corrections avant clôture et garde les réponses personnelles du côté du joueur concerné. Les médias d’essai sont des fichiers embarqués et contrôlés par le manifeste de préparation. La page lit les octets préparés pour la révision de la salle et crée une URL de média locale au document. Elle la révoque au changement de question. La pause mémorise seulement si le lecteur jouait, puis restaure cette lecture si le navigateur l’autorise.

L’hôte injecte son temps monotone et l’identité authentifiée. Le moteur retourne un nouvel état ; `accepted-in-memory` n’est pas un accusé durable. État et registre de réponses sont écrits dans une transaction SQLite ; le résultat est confirmé après commit. Contraintes uniques et vérification de la réponse durable protègent le dédoublonnage. Un échec SQL n’émet pas de confirmation.

Node utilise `node:sqlite` / `DatabaseSync`, Android SQLite natif, avec journal DELETE et synchronisation EXTRA dans les adaptateurs de jeu. Les commandes et contrôles sont sérialisés. Les écritures synchrones et verrous peuvent retarder les échanges ; mesurer avant de modifier cette stratégie. SQLite évite un serveur de base séparé, ses comptes, son réseau et sa dépendance à Internet. Ni MariaDB ni event sourcing retenus.

Au redémarrage, la question active repart du dernier checkpoint durable en pause et sur une nouvelle origine monotone ; une question close ne se rouvre pas. Pas de gel garanti à la milliseconde ni de migration générale de moteur/schéma. L’empreinte de l’artefact est liée aux bases : ne pas éditer une empreinte en base pour contourner un refus.

Le lanceur reprend le dernier accès navigateur sur la même origine, sans porter les jetons natifs. L’adresse locale est mémorisée séparément ; si elle a disparu, pas de repli silencieux. Une reprise ne crée pas de salle, ne change pas le quiz et ne relance pas une pause. Fenêtre de 24 h des accès locaux distincte de toute purge de données. [P61](archives/essais/P61_REPRISE_LANCEUR_ANDROID.md).

## Diagnostic et collecte laboratoire

Le laboratoire est facultatif. Journaux bornés et filtrés, demande manuelle animateur, réponse automatique des joueurs connectés, collecte par salle ; absence signalée et transferts acquittés. Les événements sans salle avant inscription nécessitent l’export individuel. Les journaux ne sont pas un registre métier.

Collectes en mémoire jusqu’à export/archivage ; journal client local limité à cinq chargements de 300 événements. L’export groupé schéma 2 fige fiche, journal serveur et copie animateur ; lecture par lots de vingt événements, quotas conservés. Le nettoyage global des traces des appareils connectés garde les accès, collectes reçues et archives. [Protocole](PROTOCOLE_COLLECTE_JOURNAUX.md).

Node peut archiver dans un répertoire privé hors routes web. Android provisionné peut envoyer volontairement sa collecte vers le récepteur HTTPS, avec clé dédiée privée et filtrage/quota à réception. Aucun envoi continu, file durable Android ou synchronisation automatique. Le mode public refuse la collecte par défaut ; le laboratoire peut l’autoriser explicitement.

Latences : réseau déclaré, horloge monotone client, sondes WS et réponses→confirmation distinctes ; échantillons bornés, pas de mesures aller simple ni de garantie d’équité. « Jeu local vérifié » corrèle adresses, identité HTTP/WS et ressources observables, pas le trafic OS ou le réseau physique. Voir [P53](archives/essais/P53_MESURES_LATENCE.md) et [P60](archives/essais/P60_DIAGNOSTIC_CHEMIN_LOCAL.md).

## Surveillance des connexions

Heartbeat hôte 5 s, reconnexion navigateur visible après silence de 8 s, ouverture bloquée renouvelée après 5 s : paramètres expérimentaux, pas des SLA. Les générations écartent les callbacks anciens. Le service Android de premier plan facilite l’hébergement sans garantir sa survie en veille prolongée ; arrêt explicite et absence de redémarrage automatique au boot dans ce prototype.

## Décisions et solutions non retenues

| Choix | Justification et portée |
|---|---|
| Moteurs TypeScript autonomes, adaptateurs séparés | Réutilisation des mêmes règles sans Node embarqué dans Android ; artefacts identiques contrôlés |
| HTTPS/WSS Internet | Certificat public du laboratoire et clients mobiles validés ; configuration privée hors Git |
| HTTP/ws local accepté | Étude HTTPS Pixel seul sans solution praticable retenue pour toutes les contraintes ; pas une preuve d’impossibilité universelle. [P40](archives/essais/P40_REVUE_HTTPS_PIXEL_SEUL.md), [P41](archives/essais/P41_PREPARATION_HTTP_LOCALE.md) |
| Certificats privés et DNS Raspberry | Conservés pour les expériences ; pas le parcours normal du joueur local. Acheter un domaine ne résout pas la résolution hors Internet |
| Pas de PWA HTTPS publique connectée implicitement à un ws privé | Restrictions navigateur à éprouver, pas de désactivation des protections ni de rétrogradation TLS silencieuse |
| SQLite transactionnel | Hôtes autonomes et confirmations durables simples, sans nouvelle infrastructure |
| Pas de serveur sur PC professionnel | Navigateur et réseau autorisé uniquement ; un PC personnel de développement est un autre cas |
| Pas de Synology DS212j comme hôte retenu | Machine très contrainte, Raspberry utilisée pour le laboratoire. [P26](archives/essais/P26_RASPBERRY_JEU_DNS.md) |

## 9. Stratégie de MVP et validation

Le prototype minimal validé vise la faisabilité et les invariants. [Plan historique](archives/PLAN_PROTOTYPE_FAISABILITE.md) : son arborescence et ses candidats ne décrivent pas des modules déjà livrés. Les équipes, l’éditeur, les comptes et les types complexes y sont différés ; aucune délimitation commerciale complète du MVP ne doit être inférée de ce seul document.

Trente joueurs simulés ne prouvent pas trente téléphones ; progression vers quelques appareils, environ dix puis trente réels selon disponibilité et maturité. Une validation physique doit préciser appareils, navigateur, hôte, origine et accès Internet. Échecs et limites restent dans les preuves, même après une exécution positive ultérieure.

## 11. Séparation hôte technique / animateur — décision validée

L’hôte traite et conserve ; l’animateur détient les commandes selon ses droits. Ils peuvent être deux personnes/appareils, y compris un joueur propriétaire de l’hôte. L’usage simultané et prolongé sur ce téléphone reste à éprouver ; héberger n’accorde aucun droit d’animation.

## 12. Animation depuis un PC professionnel — décision validée

Le navigateur du PC professionnel utilise le serveur distant sur le réseau autorisé. Pour projeter une partie Android locale depuis un PC sur un autre réseau, un relais distant de présentation est décidé comme cible, mais non implémenté ; il ne doit ni déplacer l’autorité du jeu ni contourner les règles de l’entreprise. Son choix technique/déploiement reste distinct.

## 13. Hébergement distant de test — à approfondir

Le jeu public de laboratoire sur Raspberry existe ; ne pas le présenter comme une tâche jamais commencée. Disponibilité Wi-Fi historiquement problématique, passage Ethernet et reprise après reboot validés dans [P38](archives/essais/P38_REDEMARRAGE_RASPBERRY_ETHERNET.md). L’état présent du matériel, le renouvellement et les accès privés doivent être vérifiés avant intervention. La chaîne de déploiement complète dépend encore de scripts privés hors Git ; pas de déploiement de production implicite.

## 14. Portabilité du moteur — contraintes permanentes

`engine-build.mjs` analyse AST, dépendances résolues, bibliothèques et artefact ; refuse imports et API d’environnement. Le moteur n’a aucune dépendance d’exécution/transitive autorisée. TypeScript est un outil de build, non une exigence de Node sur l’appareil. Le buzzer possède un build autonome distinct. JavaScriptEngine et les serveurs appartiennent uniquement aux adaptateurs.

Le manifeste généré porte `androidValidated: false` parce qu’un build seul ne prouve pas une exécution Android ; cela n’annule pas les preuves physiques des rapports. Un nouveau runtime/appareil et un nouvel artefact demandent leurs propres vérifications.

Buzzer : le mode hors quiz est intégré ; les 1,5 s de collecte des suivants ne constituent pas un réarmement automatique. Exclusions après mauvaise proposition, jugement, points, tic sonore et pause/floutage des médias dans les questions sont décidés comme cible mais non implémentés. Android est premier hôte ; iOS reste une cible requise pour participer, animer et héberger. Aucun runtime hôte iOS ni choix Next.js n’a été validé.
