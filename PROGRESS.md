# Kuikuiz — suivi du développement

**Mise à jour : 5 décembre 2026.** Phase : prototype de faisabilité jouable. Candidat actif **0.55/web77**, code publié sur GitHub et APK compilé. Dernier déploiement Raspberry documenté : **0.54/web65/v65**. Validation physique de la web77 à faire.

## Situation générale

Deux parcours : serveur Node Internet HTTPS/WSS et hôte Android local HTTP/ws. Même moteur TypeScript compilé, adaptateurs séparés et SQLite. Le jeu reste dépendant d’un hôte accessible ; préparer les ressources ne transforme pas une partie Internet en partie locale. Les règles produit sont dans les [spécifications](docs/SPECIFICATIONS.md). Le périmètre démonstrateur est établi ; un périmètre commercial de MVP complet n’est pas encore délimité.

## Implémenté et vérifié dans les scénarios documentés

- Quiz classique de trois questions, séries musicales de dix et cinq QCM à choix unique et quiz Entre collègues de dix QCM côté Node ; temps autoritaire, pause/reprise, clôture automatique, scores, correction et podium partagé.
- Confirmation après transaction SQLite, dédoublonnage et restauration au dernier checkpoint ; reprise en pause. Scénarios de panne et 30 joueurs simulés côté Node, sans garantie de capacité sur téléphones.
- Artefact moteur autonome sans dépendance d’exécution ; garde-fous d’imports/API/dépendances et même artefact exécuté sur Node/Pixel. [P11](docs/archives/essais/P11_MOTEUR_ANDROID.md), [P14](docs/archives/essais/P14_SQLITE_ANDROID.md), [P16](docs/archives/essais/P16_MAQUETTE_TROIS_QUESTIONS.md).
- Buzzer hors quiz : premier et suivants, collecte bornée, réarmement manuel, reprise fermée. Premier essai tactile Pixel/Redmi ; intégration aux questions distincte. [P32](docs/archives/essais/P32_BUZZER_INTEGRE.md).
- Préparation et intégrité des ressources ; distribution locale HTTP depuis Pixel, jeu Pixel/Redmi isolé déclaré positif en 0.44. [P57](docs/archives/essais/P57_PIXEL_REDMI_SANS_INTERNET.md).
- Lanceur Android : Serveur/Local, choix du quiz, préparation, réseau détecté, lien/QR, création directe, reprise du dernier accès navigateur, état et arrêt de l’hôte. Vérifications par étapes ; [P59](docs/archives/essais/P59_PREPARATION_LANCEUR_ANDROID.md), [P61](docs/archives/essais/P61_REPRISE_LANCEUR_ANDROID.md).
- Journaux locaux, collecte laboratoire, export par lots, archivage Node et envoi natif Android provisionné ; conservation du bilan de latence et du chemin local. [P43](docs/archives/essais/P43_ENVOI_COLLECTE_ANDROID.md), [P53](docs/archives/essais/P53_MESURES_LATENCE.md), [P60](docs/archives/essais/P60_DIAGNOSTIC_CHEMIN_LOCAL.md).
- Serveur public de laboratoire : quiz, Safari iPhone et essais à cinq téléphones documentés ; ces essais étaient hébergés sur Raspberry, y compris via le point d’accès. [P35](docs/archives/essais/P35_JEU_HTTPS_PUBLIC_RASPBERRY.md), [P49](docs/archives/essais/P49_ESSAIS_FAMILLE_5_TELEPHONES.md).

## Partiellement validé, problèmes et dette

- La 0.48 n’a pas encore été rejouée entièrement sur Redmi/iPhone et point d’accès isolé. Safari HTTP local, autres constructeurs hôtes, anciens Android et endurance restent ouverts.
- Source de téléchargement classique indisponible lors du dernier essai ; ancien paquet préservé. Musique embarquée dans l’APK, pas de catalogue de téléchargement général. Le candidat web77 utilise les médias préparés, voir les résultats ci-dessous.
- « Jeu local vérifié » contrôle les adresses, la corrélation HTTP/WS et les ressources observables, pas le trafic de tout le téléphone, son interface physique ou une attestation matérielle. Internet peut rester actif.
- Accès de reprise propres à une origine et à un navigateur, fenêtre de 24 h ; pas de transfert de droits ni de sélecteur d’historique. Une carte masquée ne supprime pas la salle sur le serveur.
- Mauvais code avant inscription : message implémenté, anomalie terrain non reproduite ; collecte par salle exclut ces traces. Utiliser l’export individuel. Pause/reprise trop rapprochées : incident documenté et protection ergonomique demandée, non implémentée. [P49](docs/archives/essais/P49_ESSAIS_FAMILLE_5_TELEPHONES.md).
- Collectes en mémoire jusqu’à export/archivage ; pas de file durable Android ni de synthèse automatique des incidents. Coût multi-appareils et pics de latence à approfondir ; aucun seuil de performance validé.
- Code encore sous chemins `mock`/`experiments`, scripts et SDK partiellement liés à Windows, absence de wrapper Gradle/CI/migrations générales. Empreinte moteur liée aux bases ; tout changement d’artefact exige une stratégie de compatibilité. Un timeout de charge dans la première suite propre de consolidation reste à qualifier malgré les relances positives.

## Décisions à conserver

Hôte technique et animateur distincts ; pas de serveur installé sur PC professionnel. Android en premier, mais iOS cible pour participer, animer **et héberger** — hébergement iOS non démontré. HTTPS/WSS public reconnu ; HTTP/ws local accepté après étude HTTPS Pixel seul sans solution praticable retenue. SQLite transactionnel plutôt qu’un serveur de base séparé ou de l’event sourcing. Préparation incomplète bloque le lancement. QCM unique dégressif envoyé au toucher ; QCM unique fixe avec validation explicite en 0.55/web69. Buzzer : aucun réarmement automatique après délai ; les 1,5 s de collecte des suivants ne sont pas un réarmement. Voir les [décisions techniques](docs/ARCHITECTURE.md).

## Travail en cours et état des tests

**Candidat 0.55/web77 — texte, repère et médias (5 décembre).** La série « Répétition — les formats » passe à onze questions. Texte libre à comparaison normalisée, repère à score de proximité et QCM avec photo, audio ou vidéo jouables. Le manifeste contrôle les ressources d’essai, l’interface les lit depuis la préparation locale et l’audio/vidéo reprend si le lecteur jouait avant la pause. Suite Node **114/114**. Essais de la série dans Chrome avec cache persistant et en mémoire HTTP, avec blocage des requêtes médias après préparation. Migration du cache v20→v77 réussie. Charge Node sur PC : **30 clients simulés et 330 réponses** confirmées puis retrouvées sans doublon. APK assemblé, signature de la web76, moteur, quiz et médias embarqués vérifiés. Aucun essai physique ni déploiement Raspberry sur ce candidat. Voir le [statut par format](docs/SUIVI_FORMATS_QUESTIONS.md#vérifications-web77).

Vérifications de reprise web77 : une salle de test au format web76 retrouve ses six questions, sa sélection multiple et ses 500 points après redémarrage. La resoumission retourne un doublon sans nouveau score. L’atelier local a été relancé après le déplacement des médias et sert les trois fichiers partagés aux types attendus. Les deux parcours Chrome de l’atelier réussissent après ce redémarrage.

Les travaux et résultats des versions précédentes sont conservés dans le [suivi chronologique](docs/archives/SUIVI_CHRONOLOGIQUE_2026-12-05.md).

## Priorités de reprise

Pour le quiz de réunion, valider le [candidat web77 et ses onze questions](docs/SUIVI_FORMATS_QUESTIONS.md) sur Raspberry et Android, puis répéter avec plusieurs téléphones.

1. Si une séance buzzer est organisée, valider le buzzer automatique sur cinq téléphones : contrôle en 3 séquences, puis comparaison de séries de 20 sur Pixel et Raspberry. Mesurer les écarts et signaler les séquences que l’incertitude ne permet pas de départager.
2. Ouvrir le chantier de **création de quiz**. Définir le premier parcours de saisie, de sauvegarde et de sélection d’un quiz personnel. Proposition à valider : un éditeur web de QCM à choix unique qui réutilise le format de paquet et le parcours de préparation existants, avec un essai du même quiz sur Node puis sur Pixel. Le stockage, l’accès à l’édition et la distribution restent à arbitrer. Prévoir les [formats à concevoir](docs/SPECIFICATIONS.md#23-formats-de-questions-à-concevoir) et un [import de questions par tableur](docs/SPECIFICATIONS.md#24-création-par-import-de-questions), avec un modèle documenté utilisable aussi par une IA externe.
3. La conservation durable des collectes sur le Pixel reste une amélioration de diagnostic différée. Garder les exports actuels pour les essais.
4. Poursuivre les validations de robustesse et de capacité : reprise après arrêt, autonomie réseau, extension vers dix puis trente téléphones, et qualification du timeout du harnais s’il réapparaît. Le laboratoire Android/Raspberry exige des éléments privés hors Git.
5. Garder ouverts l’hébergement iOS, les autres types de questions et médias, le blocage durable au buzzer, les équipes, la collaboration et le relais de projection. Les [questions ouvertes](docs/QUESTIONS_OUVERTES.md) recensent les décisions produit à prendre.

## Blocages et arbitrages

L’[atelier de maquettes](docs/MAQUETTES_INTERFACE.md#vrai-ou-faux-et-crédit-partiel-du-qcm-multiple) reste disponible pour la revue des exemples. Le test Chrome de l’atelier vérifie les cas à 1 000, 500 et 0 points et les vues 390/320 px. Le jeu web76 intègre la validation et la correction de ces formats ; le rendu physique reste à vérifier.

Axe de vérification avant l’éditeur : le [cahier des charges](docs/SPECIFICATIONS.md#1-principes-généraux) précise que le quiz enregistré est figé dès l’ouverture de la salle d’attente. Les joueurs préparent cette même copie dès leur arrivée. Aucun historique de versions à gérer dans l’éditeur. Les deux hôtes figent déjà le texte des questions et les réponses dans SQLite à la création. Le paquet actuel protège les corrections côté hôte et vérifie l’intégrité du contenu, avec une seule illustration de laboratoire. Tests ciblés paquet et catalogue Node : 4/4. Reste à vérifier que deux salles ouvertes avant et après la modification d’un quiz personnel gardent chacune leur contenu et leurs médias après reprise.

La [correction IA des réponses libres](docs/SPECIFICATIONS.md#25-correction-des-réponses-libres-par-ia) est prévue sur les questions choisies, en arrière-plan, avec contrôle d’accès avant jeu. Décision révisée : la Raspberry propose le service partagé, avec OpenAI en premier fournisseur derrière une interface commune. L’animateur voit l’état du traitement et décide de passer en manuel. Modèle, quotas, conservation et fournisseurs suivants restent à décider. Aucune intégration IA dans le premier éditeur QCM proposé.

Aucun blocage démontré pour travailler sur Node. Appareils physiques, environnement Apple et accès privés limitent leurs validations respectives. Restent à arbitrer : périmètre et critères d’acceptation du MVP produit, distribution/actualisation des quiz, stratégie d’hébergement iOS, conservation/purge des données, migrations, support navigateurs et objectifs de performance après mesures. Détails : [questions ouvertes](docs/QUESTIONS_OUVERTES.md).

## Pour reprendre

Lire [AGENTS.md](AGENTS.md), puis [README.md](README.md), les spécifications, l’architecture et [le guide du code](docs/LIRE_LE_CODE.md). Vérifier Git et les prérequis, exécuter les tests pertinents et consulter les rapports avant de rouvrir une décision. Ne pas supposer que `.tools/`, `artifacts/`, les appareils, les clés ou l’historique de conversation seront disponibles. Mettre ce fichier à jour après chaque tâche significative, avec les validations réellement exécutées et leurs limites.
