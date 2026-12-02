# Quiz musical en famille — 30 novembre 2026

> Archive du protocole familial du 30 novembre, rangée le 2 décembre. Les versions et consignes ci-dessous décrivent cette séance passée. Pour les prochains essais, utiliser la [fiche terrain actuelle](../FICHE_ESSAI_MULTI_TELEPHONES.md) et le [bilan familial P49](../experiments/P49_ESSAIS_FAMILLE_5_TELEPHONES.md).

Version préparée : Kuikuiz 0.39. Participants annoncés : Pixel, Redmi récent, Samsung et iPhone. Compter séparément l’hôte et les joueurs : le Pixel animateur/hôte n’est pas automatiquement un joueur.

## Avant l’arrivée des joueurs

1. Installer 0.39 sur le Pixel pour l’option locale ; ne pas effacer ses données. Le serveur Internet propose cette version ; vérifier son libellé dans Diagnostic avant l’essai.
2. Ouvrir Diagnostic, activer **Mode laboratoire**. Mise à jour et vérification du cache deviennent utilisables. Recharger une ancienne interface avant de chercher les nouveaux champs ; ne pas mettre à jour les écrans pendant le quiz.
3. Créer une **nouvelle** partie, mode Quiz, choix **« Musique 1 — tous les âges · 5 questions »** pour le premier run, puis **« Musique 2 — encore un tour · 5 questions »** dans une nouvelle salle pour le second. Les anciennes salles gardent leurs questions.
4. Avant de créer, renseigner la description affichée en laboratoire : par exemple « Famille-30-11 », scénario « Quiz musical, Android et iPhone », puis le réseau prévu. La description est enregistrée automatiquement dans la salle ; elle est consultable dans le journal, sans nouveau bouton de sauvegarde.

Les deux séries proposent chacune cinq questions différentes. Quatre propositions, 30 secondes et 1 000 points par question ; 5 000 points possibles par run. Les scores des deux salles sont indépendants. Les bonnes réponses occupent des positions différentes. Ce quiz est textuel : il ne valide pas encore la préparation audio/vidéo.

Si le navigateur affiche encore l’ancienne interface Internet, ouvrir explicitement [la page de mise à jour](https://jeu.ddns.net/mise-a-jour), attendre le retour à l’accueil puis vérifier « Kuikuiz 0.39 » dans Diagnostic. Cette page permet la migration des anciennes versions qui n’ont pas encore le nouveau menu laboratoire. En HTTP local, recharger la page après installation de l’APK suffit ; aucun service worker n’y garde l’ancienne interface.

## Choisir une seule configuration par partie

**Internet :** tous ouvrent https://jeu.ddns.net. Le serveur est la Raspberry, même si l’animateur utilise son Pixel. Choisir « Réseaux mixtes » dans la fiche si certains sont en Wi-Fi et d’autres en données mobiles. Le code public comporte six chiffres.

**Local :** lancer « Héberger en HTTP local » dans Kuikuiz sur le Pixel ; connecter les appareils au point d’accès. L’animateur ouvre l’adresse HTTP de ce point d’accès, port 8080, puis crée la salle. Exemple des essais : http://10.186.21.94:8080, à vérifier sur place. Les joueurs rejoignent ce même réseau avant de scanner le QR ; le code est prérempli. Aucun certificat ni DNS manuel nécessaire. L’hôte doit rester actif et joignable ; recharger exige de retrouver cet hôte.

La préférence laboratoire est propre à chaque origine de navigateur : l’activer côté animateur sur l’adresse utilisée. Les joueurs n’ont pas à l’activer pour répondre à la demande de collecte de leur salle. Passer d’Internet au Pixel exige une autre salle, pas une migration automatique.

## Pendant le jeu

- Relever modèle, système et version du navigateur, notamment Safari iPhone et Samsung Internet si présent. Sinon utiliser Chrome et noter ce choix.
- Attendre tous les joueurs prêts avant lancement. Toucher une réponse la soumet immédiatement ; attendre la confirmation.
- Pour un premier essai familial, jouer normalement avant de provoquer des coupures. La clôture est automatique après toutes les réponses ou à l’échéance ; l’animateur affiche classement et question suivante.
- Sur iPhone local, noter dès le début si l’accueil, la préparation et la première question fonctionnent. Ce montage Safari HTTP local n’est pas encore validé par les essais Internet précédents.
- En cas de problème, noter pseudo, heure approximative et dernière action. Ne pas redémarrer l’hôte avant sauvegarde.

## À la fin, avant de quitter

Faire cette sauvegarde **après chaque run, avant de créer la salle suivante**. Par exemple, nommer les essais « Famille-run1 » puis « Famille-run2 » et conserver les deux JSON. La collecte est filtrée par salle : celle du second run ne remplace pas la sauvegarde du premier.

1. Garder les pages joueurs ouvertes. Dans Diagnostic → Journal côté animateur, toucher **Collecter les journaux**. La fonction est déjà activée pour cette salle laboratoire ; la demande reste manuelle.
2. Attendre les statuts reçus et noter les manquants. Toucher **Enregistrer la collecte localement** et conserver le JSON.
3. Si disponible, toucher **Enregistrer la collecte sur le serveur** et attendre la confirmation. En local isolé, remettre Internet sur le Pixel puis relancer cet envoi avant d’arrêter le service ; l’export local reste la sauvegarde de secours.
4. Pour un appareil manquant, télécharger son journal individuel si possible. Nous pourrons analyser les JSON ensemble au retour ; les versions et la description de l’essai seront déjà présentes.

Complément : [fiche terrain détaillée](../FICHE_ESSAI_MULTI_TELEPHONES.md). Un résultat familial positif ne prouve pas une capacité de trente téléphones ; relever les observations sans inventer de seuil de latence.

La lecture groupée des événements peut durer plus de 30 secondes sur Internet. La progression sous « Collecter les journaux » indique les événements lus ; laisser l’export se terminer sans fermer l’onglet. Ce délai observé lors de la préparation n’est pas un seuil garanti.

En 0.39, les joueurs suivent automatiquement le laboratoire de la salle ; leur case est pilotée par l’animateur. Après sauvegarde, le journal propose un effacement local ou un rinçage de tous les journaux locaux sur les clients connectés, toutes parties et chargements confondus, avec confirmation et accusés. Les absents restent non confirmés et les copies déjà collectées/exportées sont conservées. Pour retirer une ancienne carte d’accueil immédiatement, utiliser « Oublier cet accès » ; les accès sont également masqués après 24 heures sans utilisation. Cela ne supprime pas les résultats du serveur.
