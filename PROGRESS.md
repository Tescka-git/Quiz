# Kuikuiz — suivi du développement

**Mise à jour : 4 décembre 2026.** Phase : prototype de faisabilité jouable, essai entre collègues. Raspberry de laboratoire **0.54/web65/v65** ; APK Android **0.54** compilé et téléchargeable, installation physique à confirmer. Le `0.0.0` des paquets npm n’est pas la version de l’application.

## Situation générale

Deux parcours : serveur Node Internet HTTPS/WSS et hôte Android local HTTP/ws. Même moteur TypeScript compilé, adaptateurs séparés et SQLite. Le jeu reste dépendant d’un hôte accessible ; préparer les ressources ne transforme pas une partie Internet en partie locale. Les règles produit sont dans les [spécifications](docs/SPECIFICATIONS.md). Le périmètre démonstrateur est établi ; un périmètre commercial de MVP complet n’est pas encore délimité.

## Implémenté et vérifié dans les scénarios documentés

- Quiz classique de trois questions, séries musicales de dix et cinq QCM à choix unique et quiz Entre collègues de dix QCM côté Node ; temps autoritaire, pause/reprise, clôture automatique, scores, correction et podium partagé.
- Confirmation après transaction SQLite, dédoublonnage et restauration au dernier checkpoint ; reprise en pause. Scénarios de panne et 30 joueurs simulés côté Node, sans garantie de capacité sur téléphones.
- Artefact moteur autonome sans dépendance d’exécution ; garde-fous d’imports/API/dépendances et même artefact exécuté sur Node/Pixel. [P11](docs/experiments/P11_MOTEUR_ANDROID.md), [P14](docs/experiments/P14_SQLITE_ANDROID.md), [P16](docs/experiments/P16_MAQUETTE_TROIS_QUESTIONS.md).
- Buzzer hors quiz : premier et suivants, collecte bornée, réarmement manuel, reprise fermée. Premier essai tactile Pixel/Redmi ; intégration aux questions distincte. [P32](docs/experiments/P32_BUZZER_INTEGRE.md).
- Préparation et intégrité des ressources ; distribution locale HTTP depuis Pixel, jeu Pixel/Redmi isolé déclaré positif en 0.44. [P57](docs/experiments/P57_PIXEL_REDMI_SANS_INTERNET.md).
- Lanceur Android : Serveur/Local, choix du quiz, préparation, réseau détecté, lien/QR, création directe, reprise du dernier accès navigateur, état et arrêt de l’hôte. Vérifications par étapes ; [P59](docs/experiments/P59_PREPARATION_LANCEUR_ANDROID.md), [P61](docs/experiments/P61_REPRISE_LANCEUR_ANDROID.md).
- Journaux locaux, collecte laboratoire, export par lots, archivage Node et envoi natif Android provisionné ; conservation du bilan de latence et du chemin local. [P43](docs/experiments/P43_ENVOI_COLLECTE_ANDROID.md), [P53](docs/experiments/P53_MESURES_LATENCE.md), [P60](docs/experiments/P60_DIAGNOSTIC_CHEMIN_LOCAL.md).
- Serveur public de laboratoire : quiz, Safari iPhone et essais à cinq téléphones documentés ; ces essais étaient hébergés sur Raspberry, y compris via le point d’accès. [P35](docs/experiments/P35_JEU_HTTPS_PUBLIC_RASPBERRY.md), [P49](docs/experiments/P49_ESSAIS_FAMILLE_5_TELEPHONES.md).

## Partiellement validé, problèmes et dette

- La 0.48 n’a pas encore été rejouée entièrement sur Redmi/iPhone et point d’accès isolé. Safari HTTP local, autres constructeurs hôtes, anciens Android et endurance restent ouverts.
- Source de téléchargement classique indisponible lors du dernier essai ; ancien paquet préservé. Musique embarquée dans l’APK, pas de catalogue de téléchargement général. Illustration technique préparée, pas encore de vraie question image/audio/vidéo consommant ses médias préparés.
- « Jeu local vérifié » contrôle les adresses, la corrélation HTTP/WS et les ressources observables, pas le trafic de tout le téléphone, son interface physique ou une attestation matérielle. Internet peut rester actif.
- Accès de reprise propres à une origine et à un navigateur, fenêtre de 24 h ; pas de transfert de droits ni de sélecteur d’historique. Une carte masquée ne supprime pas la salle sur le serveur.
- Mauvais code avant inscription : message implémenté, anomalie terrain non reproduite ; collecte par salle exclut ces traces. Utiliser l’export individuel. Pause/reprise trop rapprochées : incident documenté et protection ergonomique demandée, non implémentée. [P49](docs/experiments/P49_ESSAIS_FAMILLE_5_TELEPHONES.md).
- Collectes en mémoire jusqu’à export/archivage ; pas de file durable Android ni de synthèse automatique des incidents. Coût multi-appareils et pics de latence à approfondir ; aucun seuil de performance validé.
- Code encore sous chemins `mock`/`experiments`, scripts et SDK partiellement liés à Windows, absence de wrapper Gradle/CI/migrations générales. Empreinte moteur liée aux bases ; tout changement d’artefact exige une stratégie de compatibilité. Un timeout de charge dans la première suite propre de consolidation reste à qualifier malgré les relances positives.

## Décisions à conserver

Hôte technique et animateur distincts ; pas de serveur installé sur PC professionnel. Android en premier, mais iOS cible pour participer, animer **et héberger** — hébergement iOS non démontré. HTTPS/WSS public reconnu ; HTTP/ws local accepté après étude HTTPS Pixel seul sans solution praticable retenue. SQLite transactionnel plutôt qu’un serveur de base séparé ou de l’event sourcing. Préparation incomplète bloque le lancement. Réponse unique au toucher, validation explicite pour les futurs types appropriés. Buzzer : aucun réarmement automatique après délai ; les 1,5 s de collecte des suivants ne sont pas un réarmement. Voir les [décisions techniques](docs/ARCHITECTURE.md).

## Travail en cours et état des tests

**Choix de réseau simplifié (4 décembre 2026).** Les nouveaux formulaires affichent « Réseau mobile ». Les préférences précédentes 2G/3G et LTE/4G/5G sont reconnues comme mobiles au chargement ; les archives existantes conservent leurs catégories. Parcours Chrome Diagnostic → mesures → archive et migration de cache v20 vers v66 vérifiés. Ce changement est préparé pour la prochaine livraison ; la 0.54 déjà distribuée reste en web65.

**Catalogue complet sur hôte Pixel et affichage buzzer (4 décembre 2026).** APK 0.54 : cinq quiz embarqués en Local et accessibles en Serveur, dont « Entre collègues » et « Metal en live ». La question orale est remplacée par un libellé flouté côté joueur jusqu’au premier armement, puis le bouton est centré. Projection, transition et moteur expérimental communs à Node et Android, empreinte comparée dans l’APK signé. Chrome a validé le masquage, le centrage, les 10 questions et la reprise post-redémarrage ; 108/108 tests automatisés, cache v20→v65 et compilation Gradle réussis. Raspberry sauvegardée et mise à jour, accès HTTPS, ressources et intégrité du téléchargement 24 h vérifiés. **Partie au buzzer sur un hôte Android physique encore à vérifier.**

**Déploiement Métal 0.53 (4 décembre 2026).** « Metal en live » est activé sur la Raspberry. Le lanceur Android 0.53 le propose en mode Serveur Internet. Le parcours du lien transmis par le lanceur, jusqu’au podium après redémarrage, est vérifié sous Chrome sur Node. Compilation APK hors ligne réussie, signature identique à la 0.52 et quiz Musique local de dix questions vérifié dans le paquet. Sauvegarde Raspberry, conservation des données et archives, contrôle HTTPS des 24 ressources et vérification SHA-256 du téléchargement 24 h effectués. Essai physique et prise en charge du buzzer mixte sur hôte Pixel restent à faire.

**Quiz métal et buzzer intégré (4 décembre 2026).** [Sept QCM, trois questions au buzzer et corrigé](docs/QUIZ_ESSAI_METAL.md) jouables dans la maquette Node locale, web64. Commandes réservées aux rôles attendus, score et état persistés ensemble. Parcours Chrome à deux joueurs : dix questions, reprise après redémarrage pendant la prise de parole, podium et 17 réponses durables. Parcours QCM classique complet et migration du cache v20 vers v64 réussis. Suite générale : première exécution 107/108 (ancienne attente de cinq questions pour Musique 1), puis 108/108 après correction de cette attente. Les empreintes des moteurs existants sont conservées. Activation Raspberry, essai sur téléphones, adaptation à l’hôte Android et médias restent à faire.

**Deux quiz de dix questions pour l’essai (4 décembre 2026).** Musique 1 passe à dix QCM à points fixes sur Node et dans l’APK 0.52 ; Entre collègues conserve le score dégressif. Le test Chrome Musique a validé trois joueurs à 10 000 points, reprise et collecte. Cache v20 vers v63 validé. Raspberry sauvegardée et redémarrée, données et archives vérifiées. Raccourci Diagnostic vers la section de la fiche du jour contrôlé sur le site. APK compilé hors ligne, signature identique à l’APK 0.48 local de référence, dix questions embarquées vérifiées. Téléchargement HTTPS de laboratoire vérifié par SHA-256, valable 24 h à compter du dépôt. Installation et partie sur point d’accès physique restent à confirmer.

**Interface et fiche terrain du 4 décembre.** La Raspberry sert la 0.51 : refus d’inscription pour code inconnu ou partie lancée masqué après cinq secondes, lien vers le guide dans Diagnostic, pause signalée au-dessus des choix floutés. Test Chrome complet à deux joueurs et migration du cache v20 vers v62 réussis. Sauvegarde faite, données et archives vérifiées après redémarrage, page et guide publics contrôlés. [Fiche des deux parties](docs/FICHE_ESSAI_MULTI_TELEPHONES.md#essai-improvisé-entre-collègues). Les corrections seront embarquées au prochain build Android ; aucun APK installé pour cette tâche.

**Score dégressif (4 décembre 2026).** Activé dans les nouvelles salles du quiz « Entre collègues » sur la Raspberry, avec le barème existant et un affichage arrondi à l’unité. Parcours Chrome à dix questions sur Node 0.50 : chaque score SQLite correspond au temps reçu, total affiché après recharge, collecte archivée avec dix confirmations. Tests moteur 18/18, persistance 12/12, migration v20 vers v61 réussie. Déploiement sauvegardé, données et archives vérifiées après redémarrage, HTTPS public et empreintes des 24 ressources contrôlés. Essai sur téléphones à venir.

**Préparation de l’essai entre collègues (3 décembre 2026).** [Dix QCM à choix unique et corrigé](docs/QUIZ_ESSAI_COLLEGUES.md) intégrés au catalogue Node. En local, le Pixel propose ses séries embarquées habituelles. [Déroulé et collecte](docs/FICHE_ESSAI_MULTI_TELEPHONES.md#essai-improvisé-entre-collègues). Tests ciblés journal, collecte, latence et nettoyage sur 0.48 : 26/26. Sur Node 0.49 en local, deux clients Chrome ont vérifié le parcours complet, les 10 000 points après recharge, l’export et l’archive avec dix confirmations mesurées. Migration du cache v20 vers v60 vérifiée. Après sauvegarde et redémarrage de la Raspberry, données et archives vérifiées, puis HTTPS public, disponibilité de l’archivage et empreintes des 24 ressources contrôlés. L’essai réel entre collègues reste à faire.

La **consolidation documentaire et préparation de reprise** a été commitée et poussée sur `main` (`2b40020`). Vérifier l’état Git et le dernier commit à chaque reprise.

Vérifications de consolidation du 3 décembre : installation verrouillée dans une copie propre ; première suite **104/105** avec timeout à 30 joueurs, relance ciblée **1/1**, puis seconde suite **105/105** sans modification de code/délais. Quiz complet, création/reprise et migration cache dans Chrome : positifs. Sélection réseau Java et **5 tests TLS locaux** : positifs. Liens/ancres et diff contrôlés, aucune modification de sources fonctionnelles ; seul le guide HTML documentaire est régénéré. Détails et réserves : [bilan daté](docs/ETAT_DES_LIEUX.md).

Compilation Android, installation 0.48 et essais physiques restent les résultats **historiques** de P60/P61, pas des tests refaits par cette consolidation. Aucune nouvelle observation de la Raspberry ou du Pixel, aucune certification générale. La disponibilité des outils privés et la cause du timeout initial restent des limites de reprise.

## Priorités de reprise

1. Vérifier l’état Git après la mise en version documentaire demandée, puis l’accès du nouvel environnement aux outils utiles à la prochaine tâche ; qualifier le timeout du harnais si de nouvelles exécutions l’observent. Le développement Node peut être autonome ; laboratoire Android/Raspberry exige des éléments privés hors Git.
2. Recetter la 0.48 de bout en bout sur Pixel/Redmi : préparation, création, pause, reprise après arrêt, diagnostic local et journaux. Internet peut rester actif ; réserver une coupure complète à la preuve ponctuelle d’autonomie.
3. Lorsque disponible, Safari iPhone sur HTTP local ; puis essai terrain à cinq/six téléphones avec versions, réseau déclaré et collectes sauvegardées. Étendre ensuite vers dix puis trente réels, sans prétendre les avoir déjà testés.
4. Traiter les retours terrain : code inconnu et gestes pause/reprise ; rétablir/clarifier la source de quiz, tester un vrai média préparé et concevoir l’exclusion avant lancement d’un joueur non prêt.
5. Étudier l’hébergement iOS et les étapes produit : catalogue/éditeur, types supplémentaires, buzzer dans les questions, médias, équipes/manches, comptes, statistiques et relais de projection. Ordre produit à confirmer, pas de fonctionnalités autorisées implicitement par cette liste.

## Blocages et arbitrages

Aucun blocage démontré pour travailler sur Node. Appareils physiques, environnement Apple et accès privés limitent leurs validations respectives. Restent à arbitrer : périmètre et critères d’acceptation du MVP produit, distribution/actualisation des quiz, stratégie d’hébergement iOS, conservation/purge des données, migrations, support navigateurs et objectifs de performance après mesures. Détails : [questions ouvertes](docs/QUESTIONS_OUVERTES.md).

## Pour reprendre

Lire [AGENTS.md](AGENTS.md), puis [README.md](README.md), les spécifications, l’architecture et [le guide du code](docs/LIRE_LE_CODE.md). Vérifier Git et les prérequis, exécuter les tests pertinents et consulter les rapports avant de rouvrir une décision. Ne pas supposer que `.tools/`, `artifacts/`, les appareils, les clés ou l’historique de conversation seront disponibles. Mettre ce fichier à jour après chaque tâche significative, avec les validations réellement exécutées et leurs limites.
