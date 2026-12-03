# Kuikuiz — suivi du développement

**Mise à jour : 3 décembre 2026.** Phase : prototype de faisabilité jouable, consolidation et préparation de reprise. Référence auditée : commit `f7d7068` ; dépôt propre avant cette tâche documentaire. Versions du code : Android/hôte **0.48**, interface **web59**, cache **v59**. Le `0.0.0` des paquets npm n’est pas la version de l’application.

## Situation générale

Deux parcours : serveur Node Internet HTTPS/WSS et hôte Android local HTTP/ws. Même moteur TypeScript compilé, adaptateurs séparés et SQLite. Le jeu reste dépendant d’un hôte accessible ; préparer les ressources ne transforme pas une partie Internet en partie locale. Les règles produit sont dans les [spécifications](docs/SPECIFICATIONS.md). Le périmètre démonstrateur est établi ; un périmètre commercial de MVP complet n’est pas encore délimité.

## Implémenté et vérifié dans les scénarios documentés

- Quiz classique de trois questions et deux séries musicales de cinq QCM à choix unique ; temps autoritaire, pause/reprise, clôture automatique, scores, correction et podium partagé.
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

Dernière tâche achevée : **consolidation documentaire et préparation de reprise**, sans développement fonctionnel, déploiement ou suppression. Le porteur demande sa mise en version locale le 3 décembre 2026 après avoir retrouvé la conversation dans son nouvel environnement. Aucun push demandé ; vérifier l’état Git et le dernier commit à chaque reprise. Aucun autre chantier fonctionnel en cours identifié.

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
