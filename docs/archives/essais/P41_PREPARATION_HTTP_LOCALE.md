# P41 — Préparation du prototype HTTP local

29 novembre 2026. Repli HTTP autorisé après P40. Aucun déploiement sur le serveur Internet ; mode sécurisé conservé par défaut.

## Implémentation

- Mode local-http annoncé par connection.json uniquement pour l’hôte HTTP expérimental qui l’active. Adaptateur Node optionnel localHttpPreparation ; Android l’annonce en mode HTTP, pas en HTTPS.
- Adaptateur navigateur local-preparation.js : réponses en mémoire par onglet (24 Mio retenus au maximum), lecture par clones et digest SHA-256 indépendant de crypto.subtle. Le contrôle partagé verifyResources reste utilisé, avec taille, empreinte et relecture avant état prêt.
- Le moteur compilé, SQLite et l’ordre commit/confirmation sont inchangés. Empreinte moteur conservée : 0bf772f90d20bb846f8b00981a52a5817bb477ffa08fe08a3de84758b3390f10.
- Module ajouté aux routes Node/Android et au manifeste de préparation. Variante native 0.30-local-http-experiment préparée pour compilation ; installation et recette physique séparées.

## Limites explicites

Pas de service worker ni de cache PWA persistant promis sur l’IP privée HTTP. À la fermeture, les ressources mémoire disparaissent ; le retour nécessite l’hôte local joignable pour servir la page et préparer de nouveau. L’intégrité du manifeste ne constitue pas une authentification de l’hôte en HTTP. Les échanges ne sont pas chiffrés.

Prototype limité aux trois questions texte existantes. Les ressources du manifeste, dont le SVG de préparation, sont vérifiées en mémoire ; l’illustration ayant été retirée de la salle, aucune lecture de média de question depuis cette mémoire n’est démontrée. Avant audio/vidéo/images de quiz, prévoir leur consommation effective depuis le stockage préparé (par exemple URL blob) et mesurer la mémoire totale ; le quota actuel ne borne pas toutes les copies transitoires du navigateur.

## Validation

85 tests Node réussis, dont SHA-256 comparé à Node sur vecteur abc, frontières de blocs et entrées aléatoires jusqu’à un million d’octets ; préparation, relecture, réparation d’une corruption et quota sans faux prêt. Aucune dépendance supplémentaire.

Outil tooling/test-local-http-browser.mjs : Chrome neuf sur IP privée 192.168.1.23, contexte non sécurisé vérifié, préparation réussie et première réponse confirmée à 1 000 points retrouvée après recharge, aucune requête extérieure observée. Extension aux trois questions positive : confirmations, 3 000 points cumulés et recharge. Ce contrôle n’est ni Safari ni Pixel hôte et ne prouve pas une coupure physique d’Internet.

Compilation APK 0.30-local-http-experiment réussie et installation adb install -r positive sur le Pixel, sans désinstallation. Recettes Pixel hôte/PC et Redmi détaillées ci-dessous ; Safari reste à tester si disponible. Ne pas annoncer une compatibilité iPhone sur la base de Chrome PC ou Android. La fiche terrain reste distincte.

### Pixel hôte HTTP, PC sur le réseau habituel

Essai du 29 novembre à 20:04 UTC réussi avec la sonde visant http://192.168.1.21:8080 : connection.json annonce local-http et ws sur le port 8788. Deux contextes Chrome PC neufs jouent les rôles animateur et joueur ; préparation vérifiée, trois réponses confirmées, 3 000 points retrouvés après recharge. Le navigateur confirme un contexte non sécurisé et aucune requête extérieure n’est observée. Le moteur et SQLite sont ceux de l’hôte Android. Ce résultat ne valide pas encore le point d’accès isolé ni Safari ; les accès Internet amont n’étaient pas coupés pour cet essai.

### Point d’accès Pixel, accès amont coupés par l’utilisateur

À 20:05 UTC, même parcours positif sur http://10.186.21.94:8080 : préparation depuis deux contextes Chrome neufs, trois réponses, 3 000 points et recharge. connection.json annonce ws://10.186.21.94:8788/socket ; aucune requête extérieure observée par la sonde. Find-NetRoute confirme une route directement connectée via Wi-Fi, PC 10.186.21.232, réseau 10.186.21.0/24.

L’utilisateur confirme avoir coupé le Wi-Fi habituel et les données mobiles du Pixel. Ces deux états Android ne sont pas vérifiés indépendamment par la sonde. Le PC conserve son Ethernet pour l’assistance : ce n’est pas un essai PC entièrement privé d’Internet, mais le parcours observé du quiz utilise uniquement le Pixel local. Aucun certificat, DNS manuel ni exception de sécurité navigateur n’est utilisé pour cet accès HTTP.

### Recette au toucher Pixel animateur, Redmi joueur

Dans la continuité du montage isolé, l’utilisateur confirme les deux écrans prêts sur http://10.186.21.94:8080, puis la réponse Mars enregistrée et 1 000 points. Le parcours demandé Pacifique puis Six est confirmé positif, ainsi que le rechargement du Redmi avec 3 000 points et classement final conservés. Cette recette est déclarative, sans nouvelle collecte de journaux ni relevé de version du navigateur Redmi. Safari local, médias de question et montée en charge restent à valider.
