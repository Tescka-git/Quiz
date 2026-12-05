# Fiche d’essai — cinq ou six téléphones

Actualisée le 3 décembre 2026 pour le prototype jouable. Référence documentaire : Kuikuiz 0.48/web59, dernière installation/déploiement rapportés ; relever les versions réellement affichées avant l’essai. Quiz classique ou séries musicales disponibles. Compter séparément le téléphone hôte et les appareils joueurs ; cinq téléphones ne signifient pas forcément cinq joueurs.

**Mesures de délais :** instrumentation 0.43 testée sur hôtes Node/Android et archivage central vérifié. Contrôler les versions de chaque client avant de partir ; les essais automatisés avec clients PC ne remplacent pas ceux des téléphones. Voir [P53](archives/essais/P53_MESURES_LATENCE.md).

But : vérifier le parcours et récupérer des journaux exploitables. Cet essai ne valide ni trente téléphones, ni les médias, ni une égalité parfaite des temps de réponse. Aucun seuil de performance n’est fixé à ce stade.

## Avant le déplacement

- [ ] Vérifier sur le Pixel que l’application démarre et que le quiz attendu est disponible. Si un paquet Raspberry est nécessaire, le préparer sur le réseau habituel avant le départ, puis vérifier son titre ; ne pas dépendre de la Raspberry locale sur place.
- [ ] Vérifier la charge des appareils et disposer d’un chargeur pour l’hôte. Garder Kuikuiz actif ; ne pas arrêter son service pendant l’essai.
- [ ] Vérifier la version dans Diagnostic. Dans les détails, noter interface, cache et version d’hôte s’ils sont disponibles. Le serveur Internet peut avoir une interface différente : relever sa version réelle.
- [ ] Vérifier à l’avance un export JSON local et l’accès au dossier Téléchargements. Le provisionnement d’envoi vers la Raspberry concerne le Pixel déjà configuré ; ne pas le supposer installé sur un autre hôte.
- [ ] Si le mode Internet est prévu, vérifier https://jeu.ddns.net avant la séance. Si indisponible, noter l’incident et préparer une salle locale distincte ; une salle Internet ne migre pas automatiquement vers le Pixel.

## Identifier l’essai

Depuis l’application Android, choisir le mode et le quiz, activer le laboratoire et décrire l’essai dans le lanceur ; la création ouvre directement la salle. Depuis un navigateur seul, activer le laboratoire dans Diagnostic avant création et remplir la fiche proposée. « Reprendre ma partie » retrouve le dernier accès sur la même origine, sans nouvelle salle ni modification de fiche. La récupération des journaux est ensuite demandée depuis Diagnostic → Journal.

En mode local, vérifier « Jeu local vérifié » dans le Diagnostic web des clients. Internet peut rester actif : le contrôle porte sur les échanges applicatifs, pas le trafic de toutes les applications. Une coupure complète reste utile pour un essai d’autonomie explicite ; ne pas la confondre avec une obligation de jeu.

| Champ | À remplir |
|---|---|
| Nom de l’essai | Exemple : Terrain-01-local |
| Date, heure et lieu | |
| Mode | Internet HTTPS / point d’accès Android HTTP |
| Hôte technique et version | |
| Appareil animateur et navigateur | |
| Téléphones au total / joueurs inscrits | |
| Réseau de la fiche | Point d’accès de l’animateur / réseaux mixtes / autre choix adapté |
| Conditions | Wi-Fi amont, données mobiles, Ethernet PC ; préciser chaque appareil |

Utiliser des pseudos d’essai (J1, J2…) et un nom d’appareil dans le journal individuel si utile.

| Pseudo | Modèle | Système | Navigateur et version | Résultat / incident |
|---|---|---|---|---|
| J1 | | | | |
| J2 | | | | |
| J3 | | | | |
| J4 | | | | |
| J5 | | | | |

## Choisir le montage

### Comparer les délais

1. Utiliser autant que possible les mêmes téléphones, le même quiz et le même nombre de joueurs dans trois salles distinctes : Raspberry par Wi-Fi, même Raspberry par données mobiles, puis Pixel hôte local par son point d’accès.
2. Sur chaque appareil, ouvrir Diagnostic en laboratoire et vérifier « Réseau de cet appareil (déclaré) ». Renseigner aussi son modèle. Ce choix est indépendant du réseau général décrit dans la fiche d’essai.
3. En mode mobile, couper le Wi-Fi des joueurs pour éviter un trajet Wi-Fi involontaire. En local, démarrer l’hébergement depuis l’application, choisir le point d’accès et vérifier que le lien/QR utilisent son IP locale, pas `jeu.ddns.net`.
4. Attendre si possible les 20 tentatives de sonde avant lancement, puis jouer normalement. Les mesures pendant le jeu s’arrêtent à leur limite ou à la fin ; les compteurs indiquent les séries incomplètes. Ne pas considérer le délai diagnostique de cinq secondes comme un seuil de qualité.
5. Collecter et enregistrer les journaux après chaque salle, avant toute remise à zéro. Les exports sont filtrés par salle : la dernière collecte ne remplace pas celles des scénarios précédents. Vérifier le champ `measurements`, les réseaux et les hôtes dans chaque archive.

Les deux premiers scénarios comparent des accès vers le même hôte. Le troisième change aussi le serveur : son résultat compare l’expérience complète en local, pas uniquement la technologie radio. Relever les accès Internet restés actifs ; un point d’accès ne prouve pas à lui seul un fonctionnement isolé. Ne jamais bloquer le lancement du jeu sur une série de mesure incomplète : seule la préparation des ressources conditionne ce lancement.

**Local, priorité de cet essai :** ouvrir l’application Pixel, choisir Local puis le point d’accès et démarrer l’hébergement. Tous les clients, y compris un PC animateur éventuel, doivent avoir un chemin vers ce point d’accès. Vérifier dans le navigateur animateur l’adresse HTTP du point d’accès, port 8080. Ne pas recopier une ancienne adresse sans la vérifier. Le QR de la salle reprend l’origine ouverte par l’animateur ; connecter les joueurs au bon Wi-Fi **avant** de scanner. Le QR ne configure pas le réseau.

Pour un essai isolé, couper le Wi-Fi habituel et les données mobiles du Pixel, garder son point d’accès, puis vérifier que les joueurs y restent connectés. Désactiver leur retour automatique vers un autre Wi-Fi pour la durée de l’essai ; relever l’état de leurs données mobiles. Un PC peut conserver Ethernet pour l’assistance : le noter, sans qualifier alors tous les appareils d’entièrement privés d’Internet. Aucun certificat ni réglage DNS joueur n’est nécessaire en HTTP local. L’absence de service worker actif à cette adresse est attendue.

**Internet, autre séance ou autre salle :** tous ouvrent https://jeu.ddns.net. L’animateur est un client du serveur Raspberry ; l’application hôte Android n’intervient pas. Pas de coupure des accès du serveur domestique pendant cet essai. Les participants peuvent être sur des réseaux différents : les noter.

## Parcours court

### Essai improvisé entre collègues

**4 décembre 2026.** Jouer deux parties avec les téléphones disponibles, idéalement une dizaine, dont des iPhone. Compter les joueurs réellement inscrits à chaque partie. Activer le **mode laboratoire** avant chaque création, prévenir les collègues de la collecte et utiliser des pseudos d’essai.

| Partie | Montage | À vérifier avant de lancer |
| --- | --- | --- |
| `Collegues-Internet` | Raspberry sur https://jeu.ddns.net. Chacun garde son accès Wi-Fi ou mobile. Choisir **Culture générale — entre collègues · 10 questions** et **Réseaux mixtes** si applicable. | Faire déclarer le réseau dans Diagnostic sur chaque téléphone. Attendre **Prêt à jouer** pour tous. Vérifier le classement avec le score dégressif. |
| `Collegues-Pixel-Local` | Dans l’application du Pixel 0.52, choisir **Local**, le point d’accès et **Musique 1 · 10 questions**. Chaque bonne réponse vaut 1 000 points. Le Pixel garde son accès Internet et les joueurs peuvent laisser leurs données mobiles actives. | Rejoindre le **Wi-Fi du Pixel avant de scanner le QR**. Le lien doit commencer par `http://` et viser l’IP du point d’accès du Pixel. Sur un Android et un iPhone avec Safari, vérifier **Jeu local vérifié** puis **Prêt à jouer**. Si Safari demande l’accès au réseau local, l’autoriser pour cet essai. |

1. Jouer normalement. Si le temps le permet, pendant une pause, faire quitter puis retrouver le réseau à **un joueur déjà inscrit**. Vérifier qu’il retrouve la même salle et ses points. Noter le pseudo, l’heure, la question et le message affiché en cas d’incident.
2. Après **chaque** podium, garder les pages ouvertes. Dans **Diagnostic → Journal / exporter**, choisir **Collecter les journaux**, puis noter combien ont été reçus. Choisir **Enregistrer la collecte sur le serveur** et attendre la confirmation. Si le bouton manque ou si l’envoi échoue, enregistrer le JSON local avant de fermer la salle ou d’arrêter l’hôte. Pour un incident avant inscription, récupérer aussi le journal individuel.
3. Rapporter l’effectif par partie, les versions affichées, le nombre de journaux reçus et les incidents. Les deux parties comparent des montages complets avec des quiz et barèmes différents. Un essai d’autonomie avec Internet coupé peut se faire séparément.

### Scénario de validation avec le quiz classique

1. **Accueil et préparation.** Activer le laboratoire, décrire l’essai et créer une salle, puis faire rejoindre tous les joueurs par QR ou code. Attendre « Prêt à jouer » et vérifier les présents côté animateur. Ne pas lancer avec un appareil manquant ou une préparation incomplète ; ne pas chercher à ajouter un nouveau joueur après lancement.
2. **Question 1.** Tous répondent **Mars**. Vérifier l’enregistrement et 1 000 points par joueur après révélation. Une réponse envoyée n’est confirmée qu’après accusé de l’hôte.
3. **Reprise contrôlée.** Lancer la question 2 et mettre immédiatement en pause avant les réponses. Sur un seul joueur déjà inscrit, couper puis remettre le Wi-Fi et retrouver le bon réseau. Observer le statut, le temps approximatif de retour et la conservation des 1 000 points. Puis recharger sa page : il doit reprendre la même partie en pause sans ressaisir code et pseudo. Noter le premier écart ; ne pas cumuler plusieurs incidents en même temps.
4. **Fin du quiz.** Reprendre ; tous répondent **Pacifique**, puis **Six** à la question 3. Afficher le podium. Vérifier 3 000 points pour ceux ayant donné ces trois réponses, puis recharger un joueur et vérifier le classement retrouvé. Plusieurs joueurs à égalité sont attendus.
5. **Journaux.** Garder les pages joueurs ouvertes, demander « Collecter les journaux », attendre les statuts reçus et noter les manquants. Télécharger **« Enregistrer la collecte localement »** avant de quitter la salle ou d’arrêter le serveur.
6. **Envoi distant.** Si Internet est disponible et le bouton proposé, envoyer au serveur et noter la confirmation. En local isolé, l’échec doit rester lisible et ne pas bloquer l’export local. Réactiver ensuite un accès Internet du Pixel, conserver la même salle/collecte et relancer l’envoi sans refaire la collecte. Ne pas arrêter l’hôte avant la sauvegarde : aucune file durable d’envoi n’est prévue.

Si un iPhone est disponible peu de temps, commencer par Safari : ouverture HTTP locale sans exception, préparation et quiz, puis recharge/reprise. Ce parcours reste à valider sur iPhone ; ne pas installer de certificat pour cet essai HTTP.

## En cas de problème

Sur Android, `ERR_LOCAL_NETWORK_PERMISSION_MISSING` dans Chrome signifie que le navigateur n’a pas l’autorisation d’accéder au réseau local. Vérifier **Paramètres Android → Applications → Chrome → Autorisations → Appareils à proximité** ou **Réseau local**, selon le nom affiché. Rouvrir le QR en restant sur le Wi-Fi de l’hôte. Vérifier aussi l’autorisation **Accès au réseau local** du site dans Chrome si elle apparaît. [Réglages Chrome sur Android](https://support.google.com/chrome/answer/114662?co=GENIE.Platform%3DAndroid&hl=fr).

Noter le pseudo, l’heure approximative, l’écran et l’action immédiatement précédente. Garder la partie et les pages ouvertes si possible. Collecter en pause ou après la partie ; ne pas multiplier les rafraîchissements ou redémarrer l’hôte avant sauvegarde.

Un journal manquant doit rester signalé comme manquant. Sur l’appareil concerné, utiliser « Télécharger le journal de cet appareil » : cet export individuel ne nécessite pas que l’hôte soit joignable. Conserver aussi une photo de l’erreur si utile. Une capture de classement seule ne prouve pas qu’une collecte a été sauvegardée.

## Résultats à rapporter

- [ ] JSON groupé local conservé et nom du fichier noté : ____________________
- [ ] Confirmation d’envoi serveur ou message d’échec noté : ____________________
- [ ] Journaux individuels des appareils manquants, si récupérables.
- [ ] Tableau des appareils complété ; chronologie brève des incidents jointe.
- [ ] Réponses confirmées et scores conservés après reprise ; aucun double comptage observé.
- [ ] Durées approximatives et écarts entre appareils relevés, sans seuil de réussite inventé.

Le nombre d’événements n’est pas le nombre de réponses. Un journal de plusieurs dizaines d’événements peut inclure préparation, réseau, reprise et collecte ; l’analyse déterminera ensuite les répétitions inutiles. Les limites actuelles restent 300 événements par chargement et cinq chargements conservés côté client ; une collecte filtre et borne les événements de la salle. Collecter après l’incident important pour limiter la perte de traces anciennes.

Références : [schémas d’architecture](ARCHITECTURE.md#les-deux-configurations-de-jeu), [collecte](PROTOCOLE_COLLECTE_JOURNAUX.md), [preuves HTTP local](archives/essais/P41_PREPARATION_HTTP_LOCALE.md), [envoi Android](archives/essais/P43_ENVOI_COLLECTE_ANDROID.md).
