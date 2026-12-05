# Inventaire et proposition de nettoyage — 2 décembre 2026

Périmètre : Raspberry de laboratoire. Inventaire initial en lecture seule ci-dessous, puis nettoyage limité exécuté après accord explicite de l’utilisateur. Base Android et stockage des navigateurs non inclus.

| Ensemble | Volume |
|---|---:|
| Parties | 36 |
| Inscriptions joueurs | 48 |
| Sessions quiz démarrées | 24 |
| Réponses enregistrées | 141 |
| Archives JSON | 14 |
| Taille SQLite constatée, hors éventuels fichiers WAL | 303 104 octets |
| Taille des archives | 882 806 octets |

22 sessions ont une question clôturée et deux sont en pause ; « clôturée » ne signifie pas nécessairement partie entièrement terminée. 12 salles n’ont pas de session quiz démarrée. 23 parties contiennent des réponses et neuf parties Raspberry ont une archive associée. Certaines archives proviennent d’hôtes Android, sans salle correspondante dans cette base.

Les tables ne stockent pas de date de création fiable. Ne pas déduire une ancienneté du code, de l’ordre des lignes ou de la date d’un fichier. Les 24 heures à l’accueil concernent les accès mémorisés dans le navigateur, pas une purge SQLite.

## Proposition validée et exécutée

Retirer seulement les sept salles cumulant zéro joueur, zéro réponse, aucune session quiz, aucun état buzzer et aucune archive associée.

Identifiants abrégés : `3e13cfea`, `8f2a7552`, `d00e39ce`, `8db8c67d`, `94eeb516`, `e919c878`, `c1af19e0`. L’inventaire complet avec identifiants et codes est conservé dans `.tools/data-cleanup-inventory.json`, hors dépôt. Ces critères prouvent l’absence de contenu enregistré, pas l’absence d’un navigateur en attente : confirmer que ces salles ne sont plus utiles avant suppression.

Résultat attendu si les critères restent vrais : 29 parties, toujours 48 inscriptions, 24 sessions, 141 réponses et 14 archives.

Avant opération : sauvegarde SQLite cohérente, revérification des sept identifiants/critères, interruption des écritures par bref arrêt du service, transaction unique. Exclure tout candidat devenu utilisé ; contrôler ensuite comptes et archives, et conserver la sauvegarde. `AGENTS.md` autorise les déploiements, mais exclut explicitement la suppression de données : accord spécifique obtenu pour ces sept salles.

## Résultat de l’opération

Accord utilisateur explicite le 2 décembre, contrôle à blanc positif puis suppression des sept identifiants dans une transaction. Une quinzième archive est apparue après l’inventaire initial ; elle a été conservée avec les quatorze précédentes.

État final : **29 parties, 48 inscriptions, 24 sessions, 141 réponses et 15 archives**. Empreinte de toutes les lignes protégées inchangée, empreintes des archives inchangées, contrôles d’intégrité SQLite et de clés étrangères positifs. Service relancé et HTTPS 0.44 vérifié.

Sauvegarde privée : `work/cleanup-empty-2026-12-02/before.sqlite`. Rapport de contrôle conservé dans le même répertoire. Ni purge automatique ni compactage ajoutés.

## Conservation

Conserver les parties familiales et leurs deux collectes P49, toutes les réponses/inscriptions/sessions commencées, parties en pause, états buzzer et archives d’essais, dont les preuves Node/Android P53. Aucun nettoyage de sauvegardes, clés, certificats ou configurations n’est proposé.

Volumes faibles : pas de besoin démontré de compacter SQLite ni de mettre en place une purge automatique. Définir séparément la conservation des parties et archives si les essais continuent à s’accumuler.
