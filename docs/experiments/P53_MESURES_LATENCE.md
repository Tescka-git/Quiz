# P53 — Mesures comparables pour les essais terrain

2 décembre 2026 — version préparée 0.43, interface web53, cache v53.

## Données recueillies

En laboratoire, chaque appareil choisit dans Diagnostic son réseau **déclaré** : Wi-Fi, mobile 2G/3G, mobile LTE/4G/5G, point d’accès de l’hôte, autre ou non renseigné. Le choix est conservé par navigateur/origine et doit être vérifié avant chaque scénario. Il ne prouve pas le trajet effectivement choisi par le système et ne lit ni opérateur, ni signal radio, ni SSID.

Les mesures portent aussi le type/version de l’hôte obtenus par `connection.json`, l’autorité réellement utilisée pour le WebSocket (nom/IP et port, sans chemin, identifiant ni jeton) et le transport ws/wss. Hôte technique et animateur restent distincts.

Deux métriques sont séparées :

- `probe` : aller-retour applicatif d’un message WebSocket corrélé, sans transaction de réponse ni calcul métier. Inclut réseau, ordonnancement et files d’attente des adaptateurs : ce n’est pas le seul temps radio.
- `answer` : premier envoi d’une réponse jusqu’à son accusé confirmé. Inclut traitement et stockage ; une retransmission du même identifiant ne redémarre pas la mesure.

Horloge monotone du même client uniquement. Aucun calcul aller simple, aucune soustraction entre heures de deux appareils et aucune preuve d’équité entre joueurs. Les intervalles serveur réception/fin de commande restent dans les traces existantes ; ne pas les présenter comme le seul coût SQLite.

## Bornes et résultats

- Activation par l’état laboratoire de la salle ; onglet visible, connecté et préparation locale terminée pour les sondes. Ancien hôte sans capacité `latencyProbe` : pas d’envoi de sonde inconnue.
- Jusqu’à 20 tentatives par métrique, phase et contexte ; phases `before` (salle d’attente) et `during` (jeu). Maximum 12 groupes en mémoire par chargement et salle, 32 demandes en attente. Un changement de réseau déclaré crée un groupe distinct, sans mélanger les mesures précédentes.
- Une seule sonde en vol, rythme effectif d’environ une par seconde, délai diagnostique de 5 secondes. Ce délai borne la mesure et **ne constitue pas un objectif de performance** ni une modification de la confirmation métier. Un échec de mesure ne prouve pas une réponse perdue.
- Côté hôte : client identifié, laboratoire actif, limitation par connexion (120 réponses de sonde au maximum, intervalle minimal 250 ms), en plus des quotas réseau existants. Pas de journalisation de chaque sonde ni de passage dans le moteur.
- Bilan : tentatives, mesures reçues, délais dépassés/interrompus, refus et demandes encore en attente ; médiane, p95 au rang supérieur et maximum sur les seules mesures réussies. Les interruptions et refus ne sont pas transformés en latences nulles.
- Résumés enregistrés en fin de série et avant collecte/export/fermeture de page, échantillons bornés à 20 par groupe. Les règles existantes de journal borné restent applicables. Nettoyer les journaux réinitialise aussi les mesures en mémoire ; les copies déjà collectées sont conservées.

## Collecte et analyse

Les événements `latency.summary`, filtrés par le protocole partagé, transportent les échantillons bornés. Le champ `measurements` des exports groupés et archives Node fournit un bilan par appareil. L’import des collectes Android recalcule ce bilan depuis les traces filtrées ; il ne fait pas confiance à une synthèse fournie. Des synthèses répétées du même chargement/contexte sont dédupliquées, puis les échantillons des chargements conservés sont regroupés. Les participants manquants ou sans mesure restent visibles.

Analyse d’une archive récupérée :

```powershell
node tooling/analyze-session-latency.mjs chemin/collecte.json
```

Ne pas comparer seulement les moyennes : conserver effectifs, échecs et conditions de chaque appareil. Un petit échantillon ne donne pas une garantie de capacité. Une absence de données peut signifier ancien client, laboratoire désactivé, onglet masqué, série incomplète ou journal tronqué.

## Validation et limites

- 97 tests Node positifs, dont droits de sonde, corrélation, quotas, délais dépassés, visibilité, réponses retransmises, changements de contexte, filtrage et dédoublonnage des synthèses.
- Test navigateur réel sur serveur Node : sondes avant/pendant, réponse confirmée, collecte groupée et archive avec réseaux déclarés distincts et bilan conservé. Les clients utilisent tous physiquement la boucle locale : ce test ne compare pas LTE et Wi-Fi réels.
- Migration cache v53 positive, APK compilé ; moteur partagé inchangé.
- Parcours navigateur de référence positif avec instrumentation : trois questions, deux joueurs, pause/reprise, recharge, 3 000 points et nouvelle salle. Analyse d’une ancienne collecte positive : appareils présents et groupes vides, sans inventer des mesures absentes.
- 0.43 installée sur Pixel 7 par ADB, sans effacement des données. Démarrage local depuis l’application, puis test de bout en bout positif sur le véritable serveur Android : deux navigateurs Chrome PC, sondes avant/pendant, réponse Mars confirmée, collecte groupée et export JSON contenant le bilan. L’autorité WebSocket attendue est celle du port 8788, distinct du port HTTP 8080. Copie privée de preuve dans `artifacts/latency/live-collection.json` ; aucune comparaison de LTE/Wi-Fi physiques par ces étiquettes de test.
- Le script `tooling/test-latency-browser.mjs` accepte `KUIKUIZ_ORIGIN` pour reproduire ce contrôle contre l’hôte Android et exporter localement ; sans cette variable, il conserve sa recette serveur Node/archivage temporaire.
- Essai LTE/Wi-Fi réel et lecture au toucher du nouveau panneau sur les téléphones encore à effectuer. Pas de garantie nouvelle sur la veille de l’hôte ou les navigateurs non testés.

## Déploiement et contrôle central du 2 décembre

L’utilisateur a actualisé `AGENTS.md` pour autoriser les déploiements sur la Raspberry de laboratoire existante avec sauvegarde, conservation et contrôles. Déploiement 0.43 effectué sous cette autorisation : sauvegarde privée `work/latency43-backup`, redémarrage contrôlé, nombres de lignes et empreintes des archives antérieures conservés.

Parcours réel via `https://jeu.ddns.net` positif : sondes avant/pendant, réponse confirmée et collecte archivée dans `collection-44b68b7c46c6eedff57a28dd.json`. Même parcours sur l’hôte Android, puis envoi natif au récepteur central mis à jour : `collection-f34e236d708cb3fdfcf9c9b2.json`. Lecture SSH des deux fichiers : deux appareils et bilans présents, autorité d’hôte identifiée, Node.js 0.43/WSS pour le premier et Android 0.43/WS pour le second ; métrique de réponse confirmée présente dans chacun. Ce sont des clients Chrome PC synthétiques : aucune comparaison de LTE/Wi-Fi réels déduite.

Pour reproduire le contrôle contre un hôte existant, définir `KUIKUIZ_ORIGIN` ; `KUIKUIZ_ARCHIVE=1` ajoute l’enregistrement sur son serveur d’archives après export local. Les journaux de test et les archives privées ne sont pas ajoutés au dépôt.
