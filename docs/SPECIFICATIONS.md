# Kuikuiz — Cahier des charges et décisions de conception (v0.3)

Décision complémentaire du 29 novembre 2026 pour les essais terrain : la collecte groupée des journaux doit aussi fonctionner sur l’hébergement Internet d’essai, après autorisation de l’hôte et activation explicite par l’animateur de la salle. Les participants répondent automatiquement à sa demande de collecte. Export réservé à l’animateur ; mêmes filtrage, plafonds et limites mémoire que le laboratoire local. Cette autorisation d’essai ne définit pas le partage du produit public final.

**Dernière mise à jour : 3 décembre 2026 — consolidation sans nouvelle règle métier**
**Nom du produit :** Kuikuiz (favori provisoire, disponibilité juridique et commerciale à confirmer)
**Statut :** décisions fonctionnelles et principes d'architecture validés ; faisabilités techniques encore à éprouver.

Ce document décrit la **cible fonctionnelle** : une règle validée ne signifie pas qu’elle est déjà implémentée. Le suivi courant est dans [PROGRESS.md](../PROGRESS.md), le bilan des écarts et preuves dans [l’état des lieux](archives/ETAT_DES_LIEUX.md), les choix techniques dans [l’architecture](ARCHITECTURE.md), les inconnues dans [les questions ouvertes](QUESTIONS_OUVERTES.md). Les preuves détaillées restent dans [les expériences](experiments/README.md).

## Périmètre du prototype et frontière du MVP

Le [plan de faisabilité](archives/PLAN_PROTOTYPE_FAISABILITE.md) a validé un démonstrateur minimal : quelques questions à choix unique, temps, pause, réponse, score, préparation et reprise, avec priorité à la portabilité Android et à la fiabilité. Le code actuel a étendu ce prototype aux séries musicales, au buzzer hors quiz et à son instrumentation. Les maquettes de types supplémentaires ne constituent pas une implémentation.

Les comptes, l’éditeur/catalogue général, les équipes/manches, les types multiples/texte, les médias de question, le buzzer dans les questions, les statistiques et le relais sont des exigences ou suites prévues, pas des capacités toutes livrées. Le dépôt ne fixe pas une frontière complète et acceptée du **MVP produit** ni l’ordre commercial de toutes ces suites : cet arbitrage reste explicite. L’hébergement iOS est une cible confirmée et différée, pas une option abandonnée. Cette clarification ne change aucune règle des sections ci-dessous.

## 1. Principes généraux
- **Plateformes cibles — clarification du 2 décembre 2026 :** Android et iOS/iPhone sont visés pour participer, animer et, à terme, héberger localement une partie. Android est la première plateforme d’expérimentation, pas une restriction du produit final. L’animation dans un navigateur avec serveur distant et l’hébergement local sur le téléphone sont deux capacités distinctes, à tester sur chaque plateforme. L’hébergement et le partage réseau iOS restent à étudier et valider ; aucune faisabilité n’est acquise par cette exigence. Les choix fonctionnels Serveur/Local doivent rester compréhensibles sur les deux plateformes, avec des adaptateurs et permissions propres à chacune plutôt qu’une dépendance générale aux API Android.
- Les créateurs disposent d'un compte ; les joueurs peuvent participer sans compte.
- Créateur et animateur d'une session peuvent être deux personnes différentes.
- Un quiz comporte des manches et des questions isolées, librement alternées.
- Types de questions : QCM, vrai/faux, texte libre, associations, placement de repère sur une image et remise en ordre d’une liste. Médias image, audio et vidéo facultatifs, y compris pour les blind tests.
- Durée de réponse et points maximum configurables par question, y compris 0 point.
- Une réponse soumise est définitive ; réponse tardive ou absente : 0.
- Sessions indépendantes et illimitées pour un même quiz. À l’ouverture de la salle d’attente, l’hôte fige le contenu, les corrections, les réglages et les ressources du quiz enregistré. Cette copie reste inchangée pour toute la partie, y compris après reconnexion ou reprise. Le créateur enregistre son quiz sans avoir à gérer un historique de versions.

## 2. Déroulement, résultats et scores
- **Interaction affinée le 4 décembre :** les QCM à choix unique et à points fixes demandent **Valider ma réponse**. Le joueur peut changer sa sélection avant validation. Les QCM de rapidité à score dégressif envoient la réponse au toucher. Le QCM multiple et le texte conservent une validation explicite. L’envoi reste distinct de l’accusé durable de l’hôte. Une retransmission après incident porte la même réponse et demande une action explicite.
- **Présentation validée le 24 novembre :** question principale séparée des panneaux de classement ; participants avec état de connexion réservés à l'animateur. Révélation personnelle animée environ 3–4 secondes avant présentation du classement autorisé et action suivante. Fin de partie : podium du troisième au premier, respectant les ex æquo, puis classement complet ; statistiques détaillées différées. Première illustration dans [les maquettes de structure](MAQUETTES_INTERFACE.md), puis intégration aux trois questions à choix unique du prototype dans [P24](archives/essais/P24_INTERFACE_INTEGREE.md). Les autres types illustrés restent à implémenter.
- Correction révélée après chaque question, avec possibilité de la différer pour les questions corrigées par IA en manche. Pendant une manche, scores et classement restent masqués ; affichage animé des scores de manche et du classement cumulé en fin de manche, après validation des corrections.
- Une question isolée affiche sa correction et ses résultats immédiatement. Classement final animé en fin de quiz.
- L'animateur choisit animation automatique (intervalle paramétrable) ou progression manuelle, synchronisée avec les écrans joueurs.
- Égalités : ex aequo et classement de compétition (1er, 1er, 3e).
- Avancement manuel ou automatique paramétrable par manche. Décision du 22 novembre 2026, complétée le 23 : la question est clôturée et sa correction révélée dès que tous les joueurs admis au démarrage ont une réponse enregistrée, correcte ou incorrecte, ou dès l'expiration du temps autoritaire de réponse. La liste initiale reste figée malgré les déconnexions ; aucun délai de grâce supplémentaire lorsque tous ont répondu. À l'échéance, une absence de réponse vaut 0 point. La clôture manuelle reste possible. Une pause gèle le temps ; la maquette conserve le lancement de la question suivante par l'animateur.
- En individuel : points fixes ou dégressifs selon la rapidité. Pour réponse entièrement correcte dans les délais, score = Pmax × (1 − 0,7 × t/T), puis 0 après expiration. Coefficient de justesse C entre 0 et 1 pour crédit partiel : score = Pmax × C × (1 − 0,7 × t/T). Le temps de réception côté hôte/serveur fait foi.
- QCM multiréponses : crédit partiel avec pénalités pour mauvaises sélections. C = max(0, bonnes sélectionnées / bonnes totales − mauvaises sélectionnées / mauvaises totales). Si toutes les options sont correctes, la pénalité vaut zéro. Une proposition doit contenir au moins une sélection et aucun doublon. Le prototype garde la précision du calcul côté hôte, comme pour le score dégressif à choix unique.
- En équipe : aucun bonus de rapidité, score fondé sur la justesse.
- Texte libre : correction automatique normalisée, correction par IA sur les questions choisies, ou correction manuelle. L’animateur peut revoir le verdict. Voir [le parcours de correction](#25-correction-des-réponses-libres-par-ia).
- Toutes les corrections doivent être achevées avant publication des scores/classements.
- Une correction peut être révisée après publication : recalcul automatique, notification discrète, journal des modifications, sans animation imposée.

### 2.1. Podium partagé

Le déclenchement du podium par l’animateur bascule automatiquement les joueurs vers leur onglet Classement et lance le dévoilement. Ce choix est conservé pour les clients reconnectés. La durée des animations reste une présentation locale, sans garantie de synchronisation à la milliseconde.

### 2.2. Accès animateur au classement

Dès la clôture autoritaire (toutes les réponses initiales fournies, échéance ou révélation manuelle), le bouton de classement est disponible pour l’animateur. Les 3,5 secondes de correction concernent le joueur et ne bloquent pas les commandes animateur. Si le podium est demandé pendant cette correction, le joueur termine son animation avant d’afficher le podium partagé.

Après clôture, ouvrir le classement depuis le bouton ou l’onglet animateur le présente aussi aux joueurs à la fin de leur correction. Chaque ouverture explicite est prise en compte une seule fois par écran. Les joueurs conservent ensuite leur liberté de navigation.

### 2.3. Formats de questions à concevoir

- **Associations.** Le créateur prépare deux colonnes et définit les correspondances attendues, par exemple entre des noms et des photos. Le joueur relie les éléments correspondants. Les colonnes peuvent contenir le même nombre d’éléments ou proposer davantage de choix d’un côté. La réutilisation d’un élément dans plusieurs liens, les modalités de validation et le crédit partiel restent à préciser.
- **Placement de repère sur une image.** Le créateur définit l’emplacement correct sur une image. Le joueur place un repère, par exemple pour localiser un détail sur une photo. Les points dépendent de la distance entre les deux emplacements. Le calcul du score et les seuils restent à préciser. Le même emplacement doit être interprété de la même façon quelle que soit la taille d’affichage de l’image.
- **Remise en ordre.** Le créateur fournit une liste, indique le critère de tri et définit l’ordre attendu. Le joueur reçoit la liste mélangée et replace les éléments dans le bon ordre, par exemple des événements du plus ancien au plus récent. La gestion des ex æquo, des ordres équivalents et du crédit partiel reste à préciser.

Ces formats rejoignent la cible de l’éditeur et du jeu. Leur ordre d’intégration reste à décider.

Le lot d’essai web76 applique un barème tout ou rien à la remise en ordre et aux associations. Une association est demandée pour chaque élément de gauche et chaque choix de droite ne peut être utilisé qu’une fois. L’essai inclut un choix de droite supplémentaire. Les variantes d’appariement, les ordres équivalents et le crédit partiel restent ouverts pour le produit.

Le lot d’essai web77 reprend le barème de repère de l’atelier. L’hôte mesure la distance euclidienne entre deux points rapportés aux dimensions de l’image, accorde tous les points à la cible et décroit linéairement jusqu’à zéro à une distance normalisée de 0,25. Ce seuil est expérimental. Le texte libre à correction normalisée compare les variantes saisies par le créateur après suppression des accents, passage en minuscules et rapprochement des séparateurs. Les changements d’ordre des mots, les synonymes et la tolérance aux fautes restent hors de ce mode.

### 2.4. Création par import de questions

- Proposer un modèle tabulaire documenté que le créateur peut remplir dans un tableur, avec une ligne par question pour les formats compatibles. Prévoir des colonnes pour le type de question, l’énoncé, les propositions, les bonnes réponses et les réglages de durée et de score. Le choix du format initial, CSV ou fichier Excel, et la liste exacte des colonnes restent à préciser.
- Couvrir d’abord des formats simples et prévoir des références facultatives vers les images, les sons et les vidéos. Définir comment joindre ces fichiers ou les retrouver pour que l’hôte puisse les préparer avant une partie locale.
- Valider le fichier à l’import, indiquer les erreurs par ligne et permettre de relire puis corriger le quiz dans l’éditeur avant de le lancer.
- Fournir un exemple et un prompt réutilisable pour une IA externe. Le créateur peut dicter ses questions et demander à l’IA de produire le fichier conforme au modèle. Ce fichier passe par le même import et les mêmes vérifications qu’un fichier rempli à la main. Le parcours doit rester disponible sans service d’IA.

### 2.5. Correction des réponses libres par IA

- Dans l’éditeur, le créateur choisit le mode de correction par question et renseigne les réponses attendues et les critères. Quand le mode IA est actif, toutes les réponses à cette question sont soumises directement à l’IA, sans comparaison normalisée préalable. L’IA peut accepter des formulations équivalentes, par exemple les deux mêmes noms présentés dans un ordre différent si l’énoncé ne demande aucun ordre. La comparaison normalisée reste un mode autonome et peut servir de secours. Elle couvre notamment la casse, les accents et les séparateurs.
- Dans le premier parcours, la Raspberry fournit le service de correction avec un accès API OpenAI configuré par l’exploitant. L’animateur utilise ce service depuis Kuikuiz sans configurer de compte IA personnel. Un contrat de correction commun (énoncé, critères, réponses et verdict par réponse) permet d’ajouter ou de remplacer un fournisseur par un adaptateur. L’accès API reste côté service et ses secrets ne figurent ni dans le quiz ni dans les interfaces ou les journaux. Le fournisseur reçoit les éléments nécessaires à la correction, sans pseudo ni identifiant de joueur. Le choix du modèle, les fournisseurs suivants, les quotas et la conservation des données restent à arbitrer.
- Lorsque le Pixel héberge la partie, l’appel au service de correction reste distinct du trafic de jeu local. La correction distante nécessite un accès Internet depuis l’hôte. L’hôte de jeu conserve l’autorité sur les réponses et les scores.
- Avant de lancer une partie avec des questions configurées pour l’IA, vérifier que l’accès choisi fonctionne. En cas d’indisponibilité, prévenir l’animateur et lui proposer une correction de secours sans IA ou le report du lancement.
- Pendant la question, l’hôte enregistre les réponses. À la clôture, il les rend disponibles dans l’espace animateur et lance leur correction en arrière-plan via le service. L’interface de l’animateur affiche l’état de la correction et les verdicts par réponse.
- Dans une manche, permettre d’enchaîner avec une autre question pendant la correction. L’éditeur peut suggérer de placer une question sans IA après une question à correction IA, pour laisser du temps au traitement. L’enchaînement reste un choix de création et de pilotage. La correction restant en attente à la fin de la manche est signalée à l’animateur.
- Un résultat ambigu ou un échec est signalé à l’animateur, qui peut modifier un verdict ou choisir **Interrompre et corriger manuellement**. L’attente seule ne déclenche pas la bascule. Un verdict IA reçu après ce choix ne peut pas écraser la correction manuelle. Les scores et classements concernés attendent les corrections. La durée du traitement de l’IA n’entre pas dans le temps de réponse du joueur.

## 3. Mode équipe
- Mode individuel ou équipe fixé pour l'ensemble du quiz.
- Constitution des équipes avant la partie : choix des joueurs, répartition automatique ou affectation par l'animateur ; tailles inégales possibles ; composition figée au démarrage.
- Espace collaboratif privé : propositions multiples par joueur, limite paramétrable ; nuage de mots en temps réel par défaut, visibilité différable par le créateur.
- Regroupement des propositions équivalentes (casse, accents, espaces, petites fautes) ; regroupement sémantique IA facultatif, arbitrage des cas douteux par l'animateur, conservation des propositions originales et fonctionnement sans IA.
- Une personne compte une fois par proposition équivalente.
- Vote secret : une voix par joueur pour une proposition regroupée, durée paramétrable, clôture anticipée si tous les éligibles ont voté avec grâce de 5 secondes.
- Majorité relative ; abstentions ignorées ; égalité : second vote rapide entre propositions ex aequo, puis tirage au sort si nouvelle égalité. Aucun vote : 0 point.
- Résultats collectifs visibles, jamais les votes individuels, même dans le rapport final.

## 4. Participation et médias
- Chaque joueur choisit « Sur place » ou « À distance » en rejoignant ; changement uniquement entre questions. Équipes mixtes possibles.
- Sur place : son sur le seul appareil de l'animateur et diffusion collective ; images/vidéos sur écran commun et téléphones, vidéos locales muettes.
- À distance : médias et son sur le téléphone du joueur. Synchronisation légère avec chronomètre commun ; priorité à la fluidité plutôt qu'à la synchronisation à la milliseconde ou à l'anti-triche.
- Dès leur arrivée dans la salle d’attente, les joueurs préchargent les ressources de la copie figée qui leur sont destinées. Ils voient une barre de progression et un état « prêt ».
- Pas de nouveau joueur après lancement ; reconnexion autorisée pour les joueurs déjà admis.
- L'animateur peut exclure les joueurs dont le préchargement est incomplet avant le lancement ; ils ne peuvent plus rejoindre après le début.
- Ambiances prédéfinies et effets sonores facultatifs, uniquement sur l'appareil de l'animateur ; coupure possible à tout moment.

### 4.1. Projection sur un PC connecté au réseau d'entreprise

**Besoin et principe validés le 21 novembre 2026 ; faisabilité technique à démontrer.**

- En salle de réunion, les joueurs se connectent au point d'accès Wi-Fi du téléphone Android de l'animateur, qui héberge le serveur de jeu local. Le PC reste connecté au réseau d'entreprise et projette une page web de résultats en lecture seule.
- Les réponses passent par le réseau local ; le téléphone reste l'autorité pour le chronomètre, les réponses et les scores. Le Wi-Fi commun évite de dépendre des connexions mobiles individuelles, sans garantir des délais identiques entre joueurs.
- Un relais distant transmet au navigateur du PC l'état destiné à la projection. Le téléphone utilise sa connexion Internet mobile pour alimenter ce relais ; le PC y accède via le réseau autorisé par l'entreprise.
- La projection respecte les règles de révélation : aucun score ou classement masqué pendant une manche ne doit être transmis prématurément à la page de projection.
- Le relais ne traite pas les réponses des joueurs et ne calcule pas les scores. Sa disponibilité ne conditionne pas le déroulement local de la partie.
- En cas de coupure Internet ou du relais, la partie locale continue ; la page signale un affichage non actualisé. Au rétablissement, elle récupère le dernier état de projection autorisé.
- Cette variante nécessite Internet pour la projection distante, mais conserve le jeu local autonome. La page ne commande pas la session ; le pilotage depuis le PC via le relais reste hors du périmètre validé.
- Aucun contournement des règles réseau de l'entreprise, aucune installation de serveur sur le PC. Le choix et le déploiement du relais nécessitent un accord explicite distinct.

### 4.2. Préparation commune et modes de connexion — validé le 28 novembre 2026

Une phase de préparation des ressources est prévue dans tous les modes. Elle réduit les téléchargements pendant le quiz et permet de contrôler la disponibilité des contenus avant le lancement. Cette organisation est une cible fonctionnelle, pas une capacité entièrement démontrée par le prototype.

| Mode | Préparation | Échanges pendant le jeu |
|---|---|---|
| Internet | Ressources de la session préchargées | Commandes, réponses, confirmations et résultats via un serveur Internet joignable |
| Local autonome | Hôte préparé à l'avance ; interface et ressources distribuables aux joueurs depuis cet hôte, même sans Internet | Réseau local entre clients et serveur hôte, sans dépendance au service Internet |
| Connexion limitée | Ressources préchargées avant le lancement | Échanges de faible volume via un serveur accessible en Wi-Fi ou réseau mobile ; pas de téléchargement de médias à la demande comme fonctionnement nominal |

La préparation comporte la disponibilité de la version complète du quiz sur l'hôte, la récupération par chaque client de ce dont son écran aura besoin, une vérification locale et un état « Prêt » visible par l'animateur. Le contrôle effectif de la présence des ressources doit être distingué du seul indicateur de connexion.

Pour le premier accès entièrement hors Internet avant lancement, l'hôte doit pouvoir servir l'interface Kuikuiz elle-même et les ressources nécessaires. Avoir ouvert le site public auparavant n'est donc pas une condition obligatoire du mode local cible. Cette exigence complète les hypothèses initiales de PWA préchargée avec Internet ; son parcours HTTPS/DNS reste à éprouver. Les données sensibles, notamment corrections, bonnes réponses et résultats non révélés, restent sous le contrôle du serveur jusqu'à leur publication autorisée ; le préchargement ne doit pas les dévoiler.

Les échanges pendant le jeu restent nécessaires : préchargement ne signifie pas jeu sans serveur accessible. La connexion mobile ne rend pas directement accessible un serveur privé du téléphone hôte ; un serveur Internet ou un relais approprié serait nécessaire, avec ses droits et sa responsabilité métier à définir. Aucun relais supplémentaire n'est sélectionné ou déployé par cette décision.

Hôte technique, fournisseur du point d'accès et animateur sont des rôles distincts ; l'hôte peut appartenir à un joueur. Un PC personnel peut être étudié comme hôte, sans réintroduire d'installation serveur sur les PC professionnels verrouillés. Le PC qui anime ou projette doit disposer d'un chemin réseau vers le service correspondant ; la projection distante déjà prévue garde sa dépendance à Internet sans imposer celle-ci au jeu local.

Après démarrage de la partie, aucune nouvelle inscription n'est admise. Un joueur déjà inscrit peut reprendre sa session : dans le mode Internet, il doit retrouver l'accès au serveur Internet ; dans le mode local, il doit retrouver l'hôte local, avec ressources préparées ou récupérables sur place. La continuité hors réseau n'est pas promise pour une session Internet dont le client n'a pas préparé ses ressources.

**Lancement bloqué si la préparation est incomplète — validé le 28 novembre :** la session ne peut démarrer que lorsque les ressources nécessaires à son déroulement sont disponibles sur l'hôte et que chaque joueur inscrit est déclaré prêt après vérification effective de sa préparation. Cette règle vaut pour tous les modes. L'animateur voit les préparations incomplètes et peut attendre, faire reprendre la préparation ou exclure les joueurs non prêts avant lancement. Après exclusion, la préparation des joueurs restants doit être complète ; aucun forçage du lancement ne contourne ce contrôle. Un cache incomplet doit être complété avant le jeu, pas compensé par un téléchargement de secours pendant la partie. Le premier mécanisme de vérification et de réparation est intégré au prototype ; l’exclusion avant lancement et l’extension aux médias restent à réaliser. Voir [P27](archives/essais/P27_PREPARATION_RESSOURCES.md) pour les preuves et limites.

### 4.3. Transport local — décision du 29 novembre 2026

**Choix explicite de l’hôte — validé le 30 novembre :** à la création, présenter dans cet ordre le mode de la partie (Quiz/Buzzer), le mode de fonctionnement (Serveur Internet/Local), puis le choix du quiz. Le mode Serveur utilise l’hôte distant ; le mode Local démarre l’hébergement dans l’application Android installée et ouvre l’animation sur l’adresse locale de cet hôte. Le lien et le QR code joueurs désignent cette adresse, jamais le serveur Internet par défaut. La disponibilité d’Internet ne doit pas déplacer la partie. Le point d’accès et l’hôte technique restent des rôles distincts ; ce premier parcours simplifie le cas où le téléphone choisi héberge lui-même. Pas de migration d’une partie existante entre hôtes.

**Entrée par l’application — clarification du 2 décembre :** le choix Serveur/Local se fait dans l’application hôte, directement à son ouverture, et n’est plus dupliqué dans la maquette web. L’application ouvre ensuite l’animation sur l’hôte choisi, en conservant le type de partie et le quiz sélectionnés. Les réglages du réseau local ne sont affichés qu’en mode Local ; les sondes de développement restent accessibles dans un écran Diagnostic distinct. Le navigateur seul continue d’animer sur le serveur de l’adresse ouverte. Ce parcours Android précède son équivalent iOS à étudier.

**Préparation et création intégrées — 2 décembre :** l’animateur doit pouvoir préparer le quiz depuis cette entrée, voir sa progression et son état, puis créer la salle sans ressaisir ses choix dans un second formulaire web. Une préparation locale non vérifiée bloque ce parcours. Les réglages de laboratoire et la description de l’essai peuvent être transmis depuis l’application ; ils restent facultatifs pour jouer. Première intégration Android dans [P59](archives/essais/P59_PREPARATION_LANCEUR_ANDROID.md), limitée aux quiz présents et au téléchargement classique déjà configuré ; elle ne constitue pas encore un catalogue général.

**Diagnostic du chemin local — 3 décembre :** Internet peut rester actif pendant une partie locale. Prévoir un état « Jeu local vérifié » fondé sur la destination réelle des échanges applicatifs, l’identité corrélée de l’hôte et les ressources vérifiées ; recalcul après reconnexion, absence de preuve signalée sans basculement automatique vers Internet. Conserver ce résultat dans les journaux des essais. Ce contrôle distingue les échanges du jeu de l’envoi volontaire de journaux ; il ne garantit pas l’absence de trafic Internet des autres applications ni le réseau physique utilisé par le système. Première intégration et limites dans [P60](archives/essais/P60_DIAGNOSTIC_CHEMIN_LOCAL.md).

**Reprise depuis l’application — 3 décembre :** afficher l’état de l’hébergement et distinguer « Reprendre ma partie » de la création. La reprise retrouve le dernier accès animateur valide conservé dans le navigateur pour l’hôte choisi ; elle ne crée pas de salle, ne change pas le quiz ni les paramètres de l’essai et ne relance pas une question en pause. L’hôte local peut être redémarré si nécessaire, avec conservation des données. Absence d’accès ou changement d’adresse non résolu : message explicite, sans attribution de droits native ni migration silencieuse. Première intégration et limites dans [P61](archives/essais/P61_REPRISE_LANCEUR_ANDROID.md).

**Choix du réseau local — 2 décembre :** présenter le rôle du réseau avec un libellé compréhensible plutôt que son IP ou son nom d’interface. Présélectionner le point d’accès du téléphone lorsqu’il est identifié sans ambiguïté ; conserver un choix manuel en secours et ne pas remplacer silencieusement un réseau choisi devenu indisponible. Garder les adresses et interfaces dans les détails techniques. La détection utilise les capacités de chaque plateforme ; l’absence d’API ou l’impossibilité de lire le nom Wi-Fi réel ne doit pas empêcher le choix manuel.

HTTPS/WSS reste la piste prioritaire pour le montage « Pixel seul », afin de conserver autant que possible les mêmes mécanismes de préparation et de communication que le mode Internet. Cette priorité n’est pas une exigence absolue de chiffrement pour le réseau local.

Si l’investigation ne trouve pas de solution praticable avec une application Android ordinaire et les navigateurs joueurs, HTTP/ws est accepté comme repli explicite pour le mode local. Ce choix demande une validation de fonctionnement et l’adaptation de la préparation des ressources ; il ne doit pas désactiver silencieusement TLS sur une connexion qui échoue. Le mode Internet conserve HTTPS/WSS.

Le montage Pixel seul ne doit nécessiter ni routeur/Raspberry supplémentaire, ni root, ni autorité de laboratoire installée chez les joueurs, ni réglage DNS manuel de chaque joueur. Une préparation de l’hôte avec Internet est permise ; le fonctionnement doit ensuite être éprouvé sans Internet, y compris après réouverture du navigateur. La capacité de premier chargement depuis l’hôte préparé reste une cible distincte à vérifier.

Quel que soit le transport, garder le moteur, les règles, le protocole métier et les invariants de confirmation durable et de dédoublonnage partagés. Adapter réseau et préparation sans créer deux implémentations du jeu.

## 5. Robustesse et contrôle de session

**Parcours laboratoire — validé le 30 novembre 2026 :** activation dans le menu Diagnostic, mémorisée par navigateur. Les boutons de mise à jour de l’interface et de vérification/réparation du cache sont grisés hors laboratoire. Pour l’animateur, ce mode active la collecte sur les nouvelles salles ; droits et refus éventuels restent contrôlés par l’hôte. La description facultative de l’essai (nom, scénario, réseau) est renseignée avant création de la partie et jointe aux journaux de la salle en laboratoire ; elle quitte le formulaire du journal. L’animateur déclenche toujours explicitement la récupération et l’export des journaux : aucun transfert permanent ni collecte continue. L’export individuel reste disponible hors laboratoire.

**Complément du 30 novembre :** les joueurs suivent automatiquement le mode laboratoire annoncé par l’animateur pour leur salle ; leur case reflète cet état et ne pilote pas la salle. Le nettoyage est une action explicite confirmée : journal local du navigateur courant, ou traces de la partie sur animateur et joueurs connectés, avec accusés et signalement des absents. Les traces d’autres parties, les collectes déjà reçues et les fichiers exportés/archivés ne sont pas effacés par le nettoyage de salle. La journalisation reprend avec les nouvelles actions. L’accueil masque les accès après 24 heures sans utilisation et propose un oubli manuel immédiat ; ceci n’autorise pas une suppression automatique des parties ou réponses côté serveur.

**Clarification du nettoyage, 0.37 :** l’effacement demandé à l’animateur et aux joueurs connectés doit vider tous les journaux de leurs navigateurs sur cette origine, toutes parties et tous chargements conservés confondus. Cette règle remplace le filtre par partie côté clients décrit ci-dessus. La demande reste réservée à l’animateur de la salle et ne peut joindre les appareils absents. Le journal serveur vidé est celui de cette salle uniquement ; la commande ne donne pas de droits sur les autres salles du serveur. Les copies déjà collectées, téléchargées et archivées, les préférences, caches et accès sont conservés. Une ancienne interface qui ne confirme pas explicitement cet effacement global n’est pas annoncée comme entièrement nettoyée.
- Sur déconnexion : avertissement visible côté joueur, tentatives de reconnexion, chronomètre continuant sauf pause ; côté animateur : notification avec identité et durée, nombre de connectés et notification de retour.
- Identifiant de session conservé localement, réponses acceptées et scores préservés.
- Brouillon de réponse conservé pendant déconnexion ; envoi seulement après reconnexion et avant échéance, jamais automatiquement.
- Pause manuelle possible à tout instant : gel des chronomètres et médias à leur position ; blocage des réponses, propositions et votes ; brouillons et réponses acceptées conservés. Reprise à l'état exact.
- Déconnexion animateur : si son téléphone héberge, pause du jeu (à valider techniquement) ; si serveur indépendant, questions automatiques continuent et phases manuelles attendent.
- Seul l'animateur initial contrôle la session en v1 ; pas de reprise de contrôle par un autre animateur.
- Sauvegarde persistante automatique aux événements importants ; restauration après plantage/redémarrage avec temps gelé : reprendre la question interrompue ou la recommencer (effacement de ses réponses, remise à zéro du temps, conservation des scores précédents), en avertissant les joueurs.
- Contenu et paramètres du quiz figés au démarrage. L'animateur peut annuler ou rejouer une question même après publication : effacement des réponses/points concernés, recalcul des classements, historique conservé.

### 5.1. Diagnostic et journaux d'essai — besoin validé le 28 novembre 2026

Pendant le développement, conserver l'accès compact « Diagnostic » et la version de l'interface/cache. Éviter d'y répéter le statut « Connecté à la partie », déjà visible dans l'écran. Prévoir un lien « Journal » vers une vue consultable et un export téléchargeable, accessibles aux animateurs et aux participants.

Le journal doit permettre de comprendre les actions réalisées dans l'application et les problèmes rencontrés : inscription/reprise, changements d'écran utiles, début/fin/échec de préparation, ressources absentes ou invalides, commandes de jeu, envoi de réponse et accusé reçu, perte de connexion, tentatives et réussite de reconnexion, erreurs, révélation et podium. Distinguer action demandée, réception/acceptation par l'hôte et résultat affiché : une simple émission réseau ne prouve pas un enregistrement durable.

La récupération du journal animateur est prioritaire pour les essais à dix puis vingt téléphones ; prévoir également l'export local des journaux participants, y compris si leur serveur est injoignable. **Collecte groupée — premier lot laboratoire validé le 28 novembre :** lorsqu'une salle est explicitement en mode laboratoire, l'animateur peut déclencher la récupération des journaux participants ; les clients répondent automatiquement, sans confirmation individuelle. Aucune collecte au simple chargement ou en continu. Le serveur refuse cette fonction hors mode laboratoire. Les journaux manquants ou les échecs ne bloquent pas le jeu. Cette décision ne définit pas le partage du produit public. Le premier lot est intégré ; voir [le protocole](PROTOCOLE_COLLECTE_JOURNAUX.md) et [P29](archives/essais/P29_COLLECTE_LABORATOIRE.md) pour les limites et preuves. Les journaux clients peuvent contenir des observations absentes du journal serveur : ce dernier ne les remplace pas.

Orientation de conception : événements structurés exportables en JSON, version de l'application, rôle, navigateur/système, identifiant d'essai/session non secret, identifiant local de client, numéro de séquence et temps écoulé depuis le début du journal. L'heure civile peut faciliter le rapprochement, mais ne suffit pas à ordonner les événements entre appareils dont les horloges diffèrent. Le premier lot utilise des journaux locaux bornés et une collecte en mémoire ; leur dimensionnement sur plusieurs téléphones et la conservation durable des collectes restent à étudier ; l'instrumentation ne doit pas bloquer le jeu ni créer un trafic permanent coûteux.

Ne pas consigner les jetons d'accès, mots de passe, clés privées ou messages réseau bruts contenant des secrets. Privilégier les types d'événements et identifiants de corrélation nécessaires au diagnostic plutôt que le texte des réponses ou les données personnelles. Ne pas publier de corrections non révélées dans les journaux accessibles aux joueurs. Le journal de diagnostic est distinct du registre transactionnel des réponses et n'est pas une garantie de leur conservation.

Le bouton « Vérifier / réparer le cache des écrans » concerne uniquement l’interface hors ligne. La préparation des ressources de session est un mécanisme distinct : ni l’un ni l’autre ne remplace la connexion à l’hôte pour jouer.

### 5.2. Exploitation des essais

**Mesures validées le 2 décembre :** en laboratoire, permettre de déclarer le réseau par appareil et conserver l’hôte et le transport réellement utilisés. Mesurer séparément la sonde aller-retour applicative et l’attente entre envoi et confirmation d’une réponse, sur une même horloge client. Fournir effectifs, médiane, p95, maximum et échecs dans les collectes, avec des séries bornées et les participants manquants signalés. Ces mesures n’imposent aucun seuil de performance, ne conditionnent pas le jeu et ne modifient pas les invariants de confirmation durable/dédoublonnage. Comparer les scénarios avec leurs conditions ; ne pas prétendre mesurer un délai aller simple ou une équité parfaite. Voir [P53](archives/essais/P53_MESURES_LATENCE.md).

Premier lot : fiche de session d’essai (nom, scénario, réseau déclaré, identifiant et nombre de joueurs), contexte navigateur/système disponible avec libellé appareil manuel facultatif, et journal serveur technique intégré à l’export groupé. Hôte technique et animateur restent distincts. Les horloges des téléphones ne sont pas supposées synchronisées. Les mesures automatiques détaillées, le bilan synthétique et le bouton de signalement sont des suites proposées, pas des fonctionnalités déjà disponibles. Mise en œuvre et limites mémoire dans [P31](archives/essais/P31_CONTEXTE_ESSAIS_JOURNAL_SERVEUR.md).

## 6. Rapports et personnalisation
- Rapport détaillé de fin de partie : classement, scores totaux et par manche/question isolée, réponses, corrections, statistiques ; en équipe, seulement réponses collectives, jamais votes individuels.
- Rapport enregistré localement sur l'appareil du joueur et consultable hors ligne ; comptes joueurs et historique multi-appareils envisageables ultérieurement, avec import éventuel des résultats locaux.
- Carte de résultat partageable en image, personnalisable par le créateur (logo, couleurs, nom de l'événement). Identité visuelle commune pour interfaces, classements et cartes ; thème par défaut.

## 7. Collaboration sur les quiz — priorité basse
- Rôles envisagés : propriétaire (tous droits), éditeur (modifie), animateur (consulte et lance), lecteur (consulte).
- Seul le propriétaire invite, change les droits, révoque et restaure les anciennes versions.
- Verrou d'édition par question, libéré en fin d'édition ou après délai d'inactivité/déconnexion ; indication de l'éditeur actif.
- Historique auteur/date/modifications ; restauration d'une ancienne version sans suppression de l'historique ni modification des sessions passées.
- Méthode d'invitation des collaborateurs encore à décider.

## 15. Statut et règles de lecture du document
- **Validé** : choix fonctionnels explicitement décidés lors des échanges.
- **À valider techniquement** : hypothèses d'architecture et comportements non encore démontrés sur appareils réels.
- **À approfondir** : choix reportés, notamment l'hébergement distant et les certificats HTTPS/WSS locaux.
- Les exemples de technologies (Kotlin, SQLite, PostgreSQL, etc.) ne constituent **pas** des choix imposés lorsqu'ils sont présentés comme pistes.
- La conception fonctionnelle est considérée comme **suffisamment définie pour lancer les prototypes**, sans être figée définitivement.

## Mode buzzer — règles validées le 25 novembre 2026

Statut : buzzer autonome disponible depuis la 0.28. Premier [quiz mixte avec jugement oral et score](QUIZ_ESSAI_METAL.md) testé dans Chrome, déployé sur la Raspberry et embarqué avec le même moteur dans l’APK 0.54. Essai physique en hébergement Android, médias et tic sonore restent à faire.

### Buzzer intégré au quiz

- Activation pour toute la partie ou pour une question donnée ; utilisable pour questions ouvertes, QCM, blind tests et questions de rapidité.
- L'animateur arme le buzzer. Le premier buzz accepté par le serveur donne la parole au joueur et bloque la prise de parole des autres.
- L'ordre est celui de réception par le serveur hôte, sans utiliser les heures déclarées par les téléphones. Un réseau Wi-Fi commun ne garantit pas des latences identiques.
- La prise de parole suspend le chronomètre éventuel et la lecture audio/vidéo ; une image est masquée ou floutée. Il s'agit d'une suspension de l'interface, sans garantie d'arrêt simultané à la milliseconde sur tous les appareils ni protection absolue contre la triche.
- Le mode peut fonctionner sans chronomètre ou avec une durée longue configurable. La reprise après un buzz est une action explicite de l'animateur ; aucun redémarrage automatique du média ou du chronomètre.
- Un léger signal sonore répétitif configurable indique le temps écoulé depuis le buzz pendant la prise de parole. Il n'impose pas de délai de déblocage.
- L'animateur juge la réponse. Une bonne réponse entraîne l'attribution des points prévus et la révélation ; une mauvaise réponse rend temporairement ce joueur inéligible.
- Après une mauvaise réponse, le joueur redevient éligible lorsqu'un autre joueur a proposé une réponse, ou lorsque l'animateur le réarme manuellement. Un autre buzz seul ne suffit pas.
- **Aucun déblocage automatique après un délai.** Si personne ne propose de réponse ou si tous les joueurs sont bloqués, l'animateur garde la main pour réarmer.
- Une proposition orale en mode buzzer est distincte d'une réponse soumise définitive en mode classique. Une reconnexion ne doit pas effacer une exclusion ni créer une seconde prise de parole.

### Buzzer autonome hors quiz

- Une salle avec animateur et joueurs, sans questions ni scores obligatoires. Choix « Quiz » ou « Buzzer » à la création ; mêmes accueil, code, préparation et parcours pour rejoindre. Dans l’interface, le libellé est simplement « Buzzer » ; panneau Buzzer à la place de Question et pas de classement de scores.
- Affichage côté animateur du premier buzz et de l'ordre des buzz arrivés dans la foulée, pendant une courte séquence de collecte.
- Réarmement par l'animateur pour la séquence suivante. La collecte des buzz suivants n'accorde pas plusieurs prises de parole simultanées dans le mode quiz.

### Développement progressif et points techniques ouverts

Le premier lot partage un moteur TypeScript de buzzer entre Node et Android, avec stockage dans les salles existantes. La collecte des suivants dure expérimentalement 1,5 seconde après le premier buzz ; ce réglage n’est pas un délai de réarmement et sera confronté aux essais. Le réarmement reste manuel. Voir [P32](archives/essais/P32_BUZZER_INTEGRE.md). Restent à concevoir : intégration aux questions, signal explicite de proposition orale, points propres aux quiz buzzer, exclusions après mauvaise réponse, signal sonore et synchronisation des médias. Aucune nouvelle infrastructure n’est choisie.

### Préparation de l’hôte — parcours d’essai validé le 29 novembre

Raspberry comme source du quiz, Pixel comme hôte et animateur, Redmi et PC comme joueurs. Le Pixel prépare une copie vérifiée du quiz et de ses ressources, puis peut les servir et mener la partie même si la source est devenue inaccessible. Le rôle de source ne lui donne pas autorité sur les réponses. Le premier prototype de ce parcours est borné et documenté dans [P33](archives/essais/P33_PREPARATION_HOTE_RASPBERRY.md) ; il ne constitue pas une solution de distribution publique.
