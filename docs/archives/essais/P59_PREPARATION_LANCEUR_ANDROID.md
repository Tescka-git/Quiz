# P59 — Préparer et créer une partie depuis l’application

2 décembre 2026 — Kuikuiz 0.46, interface web56, cache v56.

## Parcours intégré

L’application Android reste l’entrée principale. Choisir Quiz/Buzzer, Serveur Internet/Local et le quiz ; le lancement ouvre directement la salle dans le navigateur, avec les choix transmis. Aucun second formulaire n’est nécessaire quand la création réussit. La page conserve son formulaire pour les entrées web ordinaires et pour reprendre après une erreur.

En Local, « Préparer sur ce téléphone » permet de vérifier les ressources avant de partir, sans accès Internet. « Préparer et créer la partie locale » refait cette vérification, démarre l’hôte puis ouvre la salle. L’état affiche le titre réel, le nombre de questions et la provenance : quiz inclus dans l’APK ou copie téléchargée déjà conservée. Le mode Buzzer affiche un état d’interface prête sans annoncer un quiz de trois questions.

La vérification relit le paquet éventuel en SQLite, contrôle le format par le module JavaScript partagé, puis relit les 22 ressources de l’interface et compare tailles et empreintes au manifeste. Une préparation échouée ne déclenche pas la création. Cette préparation native ne remplace pas celle des clients dans la salle : le contrôle autoritaire de préparation de l’animateur et des joueurs avant lancement reste inchangé.

Le téléchargement du paquet de culture générale est accessible depuis ce même écran quand la source privée existante est configurée. Sa progression, puis son résultat ou son erreur, restent visibles. L’activation conserve la transaction SQLite existante ; une défaillance réseau avant activation garde la copie précédente. Aucun nouveau catalogue, endpoint public de corrections, secret ou adresse source n’est ajouté. Les deux quiz musicaux sont inclus dans l’application ; leur téléchargement depuis le serveur n’est pas encore proposé. Sans source configurée, le bouton de téléchargement est absent et la préparation des quiz présents reste possible.

## Réglages et cycle de vie

- Mode laboratoire et description facultative de l’essai dans le lanceur, transmis à la nouvelle salle. La préférence laboratoire peut également être désactivée sur l’origine web depuis ce lancement. Les outils de journaux et mesures restent dans le diagnostic web.
- Pendant une préparation ou un démarrage, les sélecteurs et actions de lancement sont bloqués. La disponibilité du réseau choisi est contrôlée à nouveau avant ouverture de l’animation ; pas de repli silencieux vers Internet.
- L’activation du point d’accès reste dans les réglages Android. Sa détection et le lien/QR local existants sont conservés.
- L’écran principal permet d’arrêter l’hébergement, après confirmation puisque cela déconnecte les joueurs. Les réponses déjà enregistrées sont conservées. Le téléchargement est désactivé tant qu’un hôte tourne, pour ne pas modifier la copie qu’il utilise.
- Vérification à chaud : le service réutilise la VM de l’hôte, sur son worker, au lieu de créer un second sandbox. Vérification hors hébergement : sandbox temporaire fermé ensuite.
- La notification d’hébergement revient au lanceur principal. L’ancien écran de sondes reste derrière « Diagnostic Android ».

L’intention de création `launch=1` est consommée dans l’URL avant toute requête réseau. Une recharge ne la rejoue pas : elle reprend les accès enregistrés ou affiche le formulaire. Ce mécanisme évite une nouvelle création automatique au rechargement ; il ne constitue pas un protocole de création idempotent après perte de réponse HTTP. Aucune migration d’accès entre origines ni attribution de droits animateur au service Android.

## Vérifications réalisées

- 98 tests moteur/protocole/persistance/intégration positifs ; moteur inchangé.
- `npm.cmd run test:launcher:browser` : Quiz musical 2, Buzzer, fiche laboratoire et désactivation du laboratoire ; création directe, recharge avec même salle et sans requête de création supplémentaire ; échec HTTP simulé, retour au formulaire et nouvelle tentative explicite. Positif sur Node temporaire, Raspberry publique et Android 0.46 avec clients Chrome PC.
- Migration explicite cache v20 vers v56 positive, accès conservés ; préparation des ressources et compilation Android positives.
- Pixel physique : vérification de la copie « Culture générale · Raspberry » depuis le lanceur, état « Prêt hors Internet », puis création directe dans Firefox. Salle visible avec code 1265 et lien/QR `http://10.186.21.94:8080`, sans second formulaire.
- Source de téléchargement configurée indisponible pendant l’essai : progression puis message d’échec durable. Empreinte de la base des paquets identique avant/après ; la copie antérieure est ensuite vérifiée et utilisée pour la salle. Aucun secret changé ni service source remis en place.
- Préparation répétée avec hébergement actif positive sur le Pixel ; téléchargement alors désactivé. Compilation finale installée et lancement local contrôlé à nouveau.

Déploiement Raspberry sous l’autorisation permanente : sauvegarde `work/launcher46-backup`, version vérifiée après redémarrage, nombres de lignes et empreintes des archives préexistantes inchangés. Les tests de parcours ultérieurs créent leurs propres salles de test.

## Limites et prochaine validation

Le parcours matériel intégré n’a pas été refait en coupure complète d’Internet ; l’isolement Pixel/Redmi reste celui de P57. Refaire à l’occasion une préparation, un lancement via l’application et un quiz avec joueurs sur le seul point d’accès. Le téléchargement réussi depuis une source redevenue disponible reste à vérifier par ce nouveau bouton ; son transport et son stockage préexistants n’ont pas changé.

Catalogue de quiz téléchargeables, reprise native d’une animation existante, hébergement iOS et distribution du produit final restent distincts. La version Internet utilise le serveur distant ; ses ressources sont préparées dans les clients web. Ce lot n’installe pas un hôte sur iPhone.
