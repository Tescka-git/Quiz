# Instructions aux agents de développement — Kuikuiz

## Références
1. Lire `PROGRESS.md` : état courant, preuves, limites, priorités et reprise.
2. Lire `README.md` : installation, lancement, tests et dépendances d’environnement.
3. Lire `docs/SPECIFICATIONS.md` : exigences et règles fonctionnelles validées ; elles ne sont pas toutes implémentées.
4. Lire `docs/ARCHITECTURE.md`, puis `docs/LIRE_LE_CODE.md` : architecture réelle, décisions, responsabilités et sources canoniques.
5. Lire `docs/QUESTIONS_OUVERTES.md` avant tout choix encore non validé, puis `docs/archives/ETAT_DES_LIEUX.md` pour les écarts et réserves de l’audit.
6. Consulter les rapports pertinents dans `docs/experiments/README.md` ; les archives conservent l’historique, pas l’état courant.

En cas de contradiction, signaler les sources et leurs dates. Le code décrit le comportement présent, les spécifications la cible validée et les rapports la portée des essais. Aucun de ces documents ne doit servir à déclarer implicitement une nouvelle règle produit.

## Priorités
- **Priorité n° 1 : faisabilité technique**, notamment moteur TypeScript partagé, serveur Node.js, hôte Android, communication WebSocket, PWA hors ligne et robustesse.
- Commencer par un prototype minimal (session, question, chronomètre, réponses, score) ; ne pas construire toutes les fonctionnalités d'un coup.
- Séparer la logique métier des adaptateurs réseau, stockage et environnement Android/Node.js.
- Prévoir tests automatisés de charge à 30 joueurs simulés, puis validation sur 30 téléphones réels.
- Mesurer les performances avant de proposer des seuils chiffrés ; aucune réponse confirmée ne doit être perdue.

## Règles de travail
- Avec l’outil Codex `update_running_summary`, utiliser des titres courts sur une seule ligne. Exemple à trois éléments vérifié : `{"labels":["Révision","Mise à jour","des consignes"]}`. Le troisième élément est le sujet commun. Compter les caractères de chacun des deux titres **après assemblage** (préfixe, espace et sujet), avec une limite de 50 caractères par titre. Éviter un tableau à un seul élément et garder une marge sous la limite.
- Vérifier l’état Git avant intervention et préserver les modifications locales. Pas de commit ni de push sans demande explicite ; aucune opération Git destructive.
- Avant une modification significative, proposer un plan court, les fichiers concernés, les risques et les tests.
- Respecter les décisions validées. Justifier tout changement d’architecture ou de règle métier et obtenir une validation lorsqu’il change un choix structurant ou le périmètre convenu.
- Maintenir les documents cohérents avec le code. Mettre à jour `PROGRESS.md` à la fin de chaque tâche significative : résultat, tests réellement exécutés, limites et prochaine action.
- Consigner les nouvelles décisions dans les spécifications ou l’architecture selon leur nature, avec date et preuve si disponible. Ne pas conserver une connaissance importante exclusivement dans une conversation.
- Signaler explicitement hypothèses, incertitudes et informations externes manquantes. Distinguer « décidé », « implémenté », « vérifié dans ce scénario » et « restant à faire ».
- Exécuter les tests pertinents après modification ; ne jamais annoncer un test réussi sans l’avoir exécuté. Dater les validations et distinguer tests nouveaux, résultats historiques, tests simulés et essais physiques.
- Modifier les sources canoniques, pas les copies de `artifacts/`. Les builds et tests peuvent régénérer des fichiers suivis : contrôler leur diff et ne pas écraser un changement préexistant.
- Ne pas contourner les contrôles d’empreinte moteur en modifiant les bases. Les réponses et leurs confirmations durables priment sur les mesures et journaux.
- `.tools/`, `artifacts/` et les stockages des appareils peuvent contenir clés, données et preuves non versionnées : pas de nettoyage global, ni de copie de secrets dans la documentation, les logs ou les commits.
- Ne pas supposer qu'Android peut héberger Node.js nativement ou qu'une PWA HTTPS peut utiliser un WebSocket local non sécurisé : tester ces hypothèses.
- Ne pas contourner les politiques de sécurité des PC d'entreprise : animateur en navigateur, serveur distant.
- Préférer des changements petits, testables et documentés ; mettre à jour la documentation si une décision est validée.
- Ne pas introduire d'infrastructure (Docker, PostgreSQL, cloud, comptes joueurs) sans besoin démontré ou accord.
- Signaler clairement les inconnues et demander validation pour les choix structurants.
- Les déploiements de Kuikuiz sur la Raspberry de laboratoire existante
  sont autorisés sans confirmation supplémentaire, avec sauvegarde préalable,
  conservation des données et archives, et vérification après redémarrage.
- Cette autorisation ne couvre pas la modification des secrets, clés,
  certificats ou accès réseau, ni la suppression de données.
- Toute publication en production, sur un store ou sur un nouvel
  hébergement nécessite un accord explicite.
