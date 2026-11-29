# P37 — Traces de connexion et de cycle de page

29 novembre 2026. À la demande de l’utilisateur après relecture des archives iPhone, compléter les événements et surtout leur rattachement à la salle pour qu’ils restent présents dans la collecte groupée.

## Horloges et signaux

Chaque événement possède déjà at (heure civile UTC en millisecondes, convertible en date ISO) et elapsedMs (temps monotone depuis le chargement), avec runId et séquence. Ces horloges restent distinctes : l’heure civile peut changer et les téléphones ne sont pas supposés synchronisés. Ordonner localement par chargement/séquence et utiliser les durées locales ; ne pas déduire une latence entre appareils par simple soustraction d’heures.

Événements navigateur complétés ou ajoutés :

- connection.attempt, opened, timeout, unreachable, error, closed, silent, recovery : rattachement à la salle via état ou accès conservé.
- connection.identified : première authentification effective ; connection.restored : identification obtenue de nouveau, pas simple ouverture de socket. durationMs depuis le début de l’interruption observée, sans garantie de mesure pendant suspension système.
- session.restored : reprise d’accès sauvegardé après chargement de page.
- network.offline / network.online : indications du navigateur, sans preuve de disponibilité d’Internet ou de l’hôte.
- page.visibility, page.shown et page.hidden : visibilité et cycle de page ; ce ne sont pas des preuves de verrouillage ou de déverrouillage du téléphone.

Contexte filtré : visibilité, estimation réseau, phase de jeu, code de fermeture WebSocket et indicateur de fermeture propre. Côté serveur, fermeture marquée heartbeat-timeout si elle est déclenchée par le contrôle de présence ; sinon peer-closed, sans prétendre identifier la cause réseau sous-jacente. Pas de capture du texte brut des messages ou des motifs de fermeture arbitraires.

Les transitions critiques sont enregistrées immédiatement dans le stockage local lorsque possible, afin de réduire la perte liée à une fermeture avant le flush différé. Un stockage refusé conserve le repli mémoire existant ; aucune garantie absolue de journalisation n’est ajoutée. Le jeu et le registre transactionnel restent indépendants.

## Filtrage et limites

Les nouveaux champs sont autorisés dans le journal client et le protocole pur partagé. La collecte conserve son filtrage par salle et les mêmes plafonds. Les refus de code avant toute inscription n’ont pas de salle connue : ils restent dans le journal local individuel et ne sont pas artificiellement attribués à une autre partie. Les journaux historiques ne peuvent pas être enrichis rétroactivement.

## Validation

### Recette physique PC joueur — 29 novembre

Archive collection-5c3cda03de8694b59046dda0.json reçue et relue : un participant attendu/reçu, Win32 web40, soixante-dix événements non tronqués. Identification, fermetures, tentatives, reprises, visibilité et restauration après rechargement figurent dans l’export. Dernière reprise joueur à 14:57:51 heure de Paris, phase paused, tentative dix, durée locale observée depuis fermeture 23 032 ms. Ce temps comprend l’interruption et les tentatives ; ce n’est pas un délai de reconnexion mesuré à partir du rétablissement réel du réseau. Deux autres reprises plus anciennes figurent aussi dans l’historique conservé.

Journal serveur : fermeture observée à 14:57:36 puis authentification à 14:57:51 et demande de collecte à 14:58:26 (heure de Paris). Ne pas soustraire directement les heures client et serveur pour mesurer une latence. Le navigateur joueur continue de déclarer online=true pendant les erreurs ; aucun événement network.offline/online dans cet essai. Les fermetures et réidentifications permettent néanmoins de suivre la perte d’accès à l’hôte. L’utilisateur confirme le retour réussi. Première recette physique de la nouvelle instrumentation positive ; pas une mesure sur iPhone ni un seuil de performance garanti.

Nouvelle archive collection-e8badc905016a04146a0d60b.json relue après la recette déclarée en pause sur la première question : animateur web38, vingt-sept événements ; un participant Win32 web38 reçu, non tronqué, seize événements ; journal serveur deux événements. Les traces d’ouverture et d’identification sont présentes côté animateur, identification côté participant. Aucune transition de coupure/retour ou de visibilité dans cette archive ; elle confirme la collecte, pas encore la recette physique de ces transitions. Le participant de cette archive est déclaré Win32, pas Android.

Test unitaire d’heure civile reculant pendant que le temps monotone avance, conservation des détails réseau et exclusion des secrets. Parcours tooling/test-connection-journal-browser.mjs : coupure/retour navigateur, fermeture WebSocket, réidentification, événement de visibilité et recharge ; contrôle de présence dans le paquet filtré, codes de fermeture et durée. La visibilité est déclenchée dans le test ; pas de validation de verrouillage matériel par ce test. Premiers essais ont permis de renforcer le flush des transitions critiques et de préciser le code de fermeture imposé par le test.

Suite Node : 83 tests réussis avant le dernier ajustement de flush navigateur. Contrôles de connexion répétés, mauvais code et mise à jour positifs après ajustement du flush. Web38/cache v38 déployés avec sauvegarde, protocole partagé mis à jour sur la Raspberry et archives existantes conservées. Recette physique à refaire sur les prochains appareils ; protocole partagé modifié sans recompilation ni recette de l’application native Android dans ce lot.
