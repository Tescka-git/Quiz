> Archive du README antérieur au rangement du 2 décembre. Les états et limites ci-dessous sont historiques ; les commandes restent à exécuter depuis la racine du dépôt. Voir le [README actuel](../../README.md).

# Kuikuiz

Application de quiz multijoueur, conviviale et personnalisable, avec modes individuel et équipe, animation de sessions et objectif de fonctionnement local sans Internet.

**Statut :** maquette de trois questions jouable sur Node et Pixel 7 hôte, avec moteur partagé et SQLite. HTTPS/WSS Android fonctionne en laboratoire ; la PWA complète hors ligne reste à démontrer. **Kuikuiz** est un nom provisoire. Aucune disponibilité juridique n'est garantie.

## Documentation
- [`docs/COMPRENDRE_GRADLE.md`](<../../docs/pour l'humain/COMPRENDRE_GRADLE.md>) : explication de la fabrication de l'application Android.
- [`docs/SCHEMAS_ARCHITECTURE.md`](<../../docs/pour l'humain/SCHEMAS_ARCHITECTURE.md>) : schémas commentés de l'existant et de la cible.
- [`docs/SPECIFICATIONS.md`](../../docs/SPECIFICATIONS.md) : fonctionnalités et règles du jeu.
- [`docs/ARCHITECTURE.md`](../../docs/ARCHITECTURE.md) : architecture, modes d'hébergement et stratégie de validation.
- [`docs/QUESTIONS_OUVERTES.md`](../../docs/QUESTIONS_OUVERTES.md) : risques, hypothèses et travaux à explorer.
- [`AGENTS.md`](../../AGENTS.md) : instructions de travail pour Codex.
- [`docs/PLAN_PROTOTYPE_FAISABILITE.md`](../../docs/PLAN_PROTOTYPE_FAISABILITE.md) : organisation et critères de validation.
- [`docs/experiments/PROTOCOLE_ANDROID_PWA.md`](../../docs/experiments/PROTOCOLE_ANDROID_PWA.md) : première expérience et état réel des essais.
- [`docs/experiments/CHECKLIST_NAVIGATEURS.md`](../../docs/experiments/CHECKLIST_NAVIGATEURS.md) : matrice Android/iOS, checklist et incidents de compatibilité.

## Première étape

La [maquette de trois questions](../../docs/experiments/P16_MAQUETTE_TROIS_QUESTIONS.md) relie animateur, joueurs, moteur et SQLite : `npm.cmd run dev:mock`, puis **http://localhost:4180**. Pause/reprise, progression manuelle, cumul et classement final sont disponibles. Le Pixel a été testé comme joueur Chrome du serveur Node HTTPS/WSS, puis comme hôte du même parcours pour les navigateurs du PC.

Le parcours hébergé sur le Pixel a aussi réussi **sans Internet**, PC connecté à son point d'accès, Ethernet désactivé et accès amont du téléphone coupés. Cet essai utilise HTTP/ws.

[P17 — HTTPS/WSS Android](../../docs/experiments/P17_HTTPS_WSS_ANDROID.md) ajoute un mode sécurisé de laboratoire sur le Wi-Fi habituel, avec le certificat de test existant, trois questions et Chrome Pixel. Le mode WSS du point d'accès et le cache PWA restent à valider séparément.

[P18 — Cache de l'interface sur PC](../../docs/experiments/P18_CACHE_INTERFACE_PC.md) permet maintenant de recharger les écrans après arrêt du serveur et de retrouver l'état de jeu à son retour. Le contrôle de préparation, les ressources manquantes et les mises à jour incomplètes sont testés dans Chrome PC : `npm.cmd run test:mock:offline`. Cette version est compilée pour Android, sans nouvel essai Pixel dans ce lot.

Le complément `npm.cmd run test:mock:offline-lifecycle` vérifie aussi la réouverture complète de Chrome sans serveur et l'activation d'une mise à jour après fermeture des anciens onglets. La [recette Pixel P19](../../docs/experiments/P19_RECETTE_CACHE_PIXEL.md) regroupe la procédure physique et ses résultats.

Depuis [P19](../../docs/experiments/P19_RECETTE_CACHE_PIXEL.md), le cache est aussi testé automatiquement sur le Pixel en HTTPS : rechargement hôte arrêté, réponse durable retrouvée, classement à 3 000 points et réparation ciblée. APK 0.8 installé ; l'utilisateur a aussi terminé le parcours tactile. L'ergonomie reste à retravailler après les risques techniques. Ces essais ne valident pas le mode WSS du point d'accès sans Internet.

[P20 — HTTPS/WSS sur le point d'accès sans Internet](../../docs/experiments/P20_WSS_POINT_ACCES_SANS_INTERNET.md) est positif en laboratoire : certificat adapté aux deux adresses, clients Node stricts et quiz sur PC isolé, puis parcours tactile Pixel confirmé à 3 000 points. La confiance repose encore sur l'autorité de test installée sur le Pixel ; pas de validation générale iOS/Firefox ni de joueurs sans préparation de certificat.

L'[expérience SQLite Android](../../docs/experiments/P14_SQLITE_ANDROID.md) reste la preuve isolée de durabilité. [P16](../../docs/experiments/P16_MAQUETTE_TROIS_QUESTIONS.md) assemble maintenant stockage et réseau : reprise en deuxième question après arrêt forcé, réponses confirmées conservées, puis fin du quiz à 3 000 points.

La première [expérience de persistance SQLite Node](../../docs/experiments/P12_SQLITE_NODE.md) ajoute des transactions et des tests de redémarrage : `npm.cmd run test:persistence`. Les essais réseau complémentaires sont décrits dans P15/P16 ; ils ne démontrent pas une résistance à toute panne matérielle.

Le [moteur TypeScript expérimental](../../packages/engine/README.md) est disponible : `npm.cmd run build:engine` produit un artefact autonome et son empreinte, `npm.cmd run test:engine` vérifie les règles et contrôles de portabilité sur Node.js. Le même artefact s'exécute sur le Pixel sans Node.js.
Expériences Android/PWA et portabilité du même moteur compilé dès le départ, indépendamment du serveur de jeu Node.js. Les choix précis d'implémentation Android restent ouverts.

Avec Node.js 24 ou supérieur :

```powershell
npm.cmd ci
npm.cmd test
npm.cmd run dev:diagnostic
```

Ouvrir `http://localhost:4173`. Ce serveur prépare la sonde sur le PC uniquement ; il ne démontre pas la connexion d'une PWA HTTPS à un hôte Android. Voir le protocole d'expérience avant tout essai téléphone.

**Date de référence :** 22 novembre 2026 — prototype expérimental.


---

## README Android historique avant consolidation du 3 décembre 2026

> Copie conservée lors de la consolidation du 3 décembre 2026. Les statuts ci-dessous sont historiques ; consulter [PROGRESS.md](../../PROGRESS.md) pour le suivi courant.

# Sonde Android expérimentale

Application expérimentale Java, sans Node.js. Elle conserve les sondes isolées et héberge depuis la version 0.6 une maquette de trois questions avec le moteur TypeScript compilé commun, SQLite et des interfaces web. Ces choix ne sélectionnent pas une enveloppe définitive.

## Construction

**Actualisation P20 :** le même APK 0.8 charge désormais le certificat de laboratoire couvrant aussi l'adresse du point d'accès. Le renouvellement autorisé conserve clé et autorité, avec sauvegarde privée ; ni nouveau build ni clé dans l'APK. HTTPS/WSS et jeu réussissent sur le réseau isolé dans [P20](../experiments/P20_WSS_POINT_ACCES_SANS_INTERNET.md). Utiliser le profil TLS nommé pour la préparation ; l'installateur sans profil refuse d'écraser ce conteneur différent.

**Actualisation P19 :** la version 0.8 est maintenant installée sur le Pixel. Cache HTTPS et arrêt/reprise de l'hôte sont positifs par automatisation Chrome ; les détails et la portée sont dans [P19](../experiments/P19_RECETTE_CACHE_PIXEL.md). L'utilisateur a aussi terminé le parcours tactile ; l'ergonomie reste à retravailler. Les lignes P18 ci-dessous décrivent le premier lot, limité au PC.

La version **0.8**, compilée mais non installée lors du premier lot P18, embarque les routes du service worker, du manifeste, de l'icône et du contrôle du cache. Le cache n'est disponible que sur une origine reconnue comme sécurisée ; HTTP local ordinaire garde le jeu connecté. La preuve de rechargement serveur arrêté concerne pour l'instant Chrome PC, voir [P18](../experiments/P18_CACHE_INTERFACE_PC.md). Les essais physiques de 0.7 restent les relevés historiques P17.

Depuis la version **0.7**, **Héberger en HTTPS/WSS de test** utilise HTTPS 8443 et WSS 8789 avec le certificat de laboratoire déjà créé, préparé dans les fichiers privés de l'application. Arrêter la maquette avant de changer de mode. Aucun secret n'est embarqué ; aucun certificat n'est créé ni installé dans un magasin système par ce bouton. Voir [P17](../experiments/P17_HTTPS_WSS_ANDROID.md) pour `prepare:android-tls`, les contrôles et les limites d'adresse/cache PWA.

Pour la version actuelle, préparer depuis la racine avec **`npm.cmd run prepare:mock-android`**, puis compiler. Gradle vérifie les empreintes du moteur et des ressources communes avant construction. Le bouton **Héberger la maquette de quiz** démarre un service distinct : HTTP 8080, WebSocket 8788 et base privée `kuikuiz-playable-v2.db`. Ouvrir `http://ADRESSE_DU_PIXEL:8080` depuis le PC personnel sur le même réseau. Voir [P16](../experiments/P16_MAQUETTE_TROIS_QUESTIONS.md) pour la recette et ses limites HTTPS/PWA.

L'adaptateur HTTP emploie NanoHTTPD 2.3.1 ; WebSocket reste Java-WebSocket 1.6.0 et le runtime AndroidX JavaScriptEngine 1.1.1. Aucune de ces dépendances n'entre dans le moteur. Les anciennes bases de diagnostic ne sont pas remplacées. **Arrêter la maquette de quiz** coupe uniquement ce nouveau service.

Depuis la version 0.5, le bouton **Tester SQLite après arrêt forcé** ouvre une expérience native en deux phases, indépendante du serveur ping. Elle prépare des données fictives et conserve la connexion SQLite ouverte ; après arrêt forcé et relance, elle vérifie restauration gelée, doublon et rollback. Premier résultat positif sur Pixel 7 : voir [P14](../experiments/P14_SQLITE_ANDROID.md). Ne pas utiliser cette base de diagnostic comme une session réelle.

Depuis la version 0.3, préparer d'abord les ressources du moteur depuis la racine du dépôt avec `npm.cmd run prepare:engine-probe`. Le bouton **Tester le moteur JavaScript** lance une expérience indépendante, sans serveur WebSocket. La dépendance AndroidX JavaScriptEngine 1.1.1 reste dans l'enveloppe Android, jamais dans le moteur. Voir [P11](../experiments/P11_MOTEUR_ANDROID.md).

Prérequis : JDK 17, Gradle 8.11.1, SDK Android plateforme 35 et Build Tools 35.0.0. Le projet utilise Android Gradle Plugin 8.9.2. Définir `ANDROID_HOME` vers le SDK et `JAVA_HOME` vers le JDK. Depuis ce dossier :

```text
gradle assembleDebug
```

Un wrapper Gradle n'est pas encore fourni. L'APK attendu est `app/build/outputs/apk/debug/app-debug.apk`. L'absence de compilation réussie doit rester explicite dans les rapports.

La première compilation, l'installation et un échange depuis Node.js ont réussi sur Pixel 7 : voir [le rapport P7](../experiments/P7_WEBSOCKET_PIXEL.md). Les essais navigateur et HTTPS restent distincts.

Sur ce PC, les outils téléchargés sont isolés dans `.tools` à la racine du dépôt. Pour les réutiliser sans changer le PATH permanent : `powershell -File tooling/build-android-probe.ps1` depuis la racine. Ce script restaure les variables d'environnement après compilation et ne télécharge pas lui-même le SDK.

Installer sur le téléphone de test avec `adb install -r` puis ouvrir **Kuikuiz — Sonde réseau**. Démarrer le serveur et relever l'adresse Wi-Fi affichée. Dans la sonde web, saisir `ws://ADRESSE_WIFI:8787`, connecter puis envoyer un ping. Le téléphone et le client doivent pouvoir communiquer sur le réseau local.

Pour isoler le transport depuis le PC, utiliser aussi `npm.cmd run probe:ping -- ws://ADRESSE_WIFI:8787` à la racine. Une réponse depuis Node.js ne valide pas les règles de sécurité navigateur.

## Limites

- Depuis la version 0.2, serveur dans un service de premier plan `connectedDevice`, avec notification et arrêt explicite. Autoriser les notifications puis appuyer de nouveau sur Démarrer. Aucun réglage de batterie ni mécanisme de gel désactivé ; maintien prolongé et verrouillage restent à mesurer.
- `ws://` uniquement. Une connexion depuis HTTPS peut être bloquée : relever l'erreur, ne pas désactiver les protections. Une réussite PC localhost ne valide pas la PWA HTTPS Android.
- Écoute sur toutes les interfaces ; utiliser un réseau de confiance, arrêter après l'essai. Pas d'authentification ni de filtrage d'origine dans cette sonde jetable. Aucun contenu de quiz ni secret à transmettre.
- Le contrôle de longueur des messages applicatifs n'est pas une protection complète contre un client hostile.
- WSS et certificats, stockage durable, réseau sans Internet et 30 téléphones restent à tester.

Références : [compatibilité AGP 8.9](https://developer.android.com/build/releases/agp-8-9-0-release-notes), [Java-WebSocket 1.6.0](https://github.com/TooTallNate/Java-WebSocket/tree/v1.6.0).

## Service expérimental 0.2

`MainActivity` ne possède plus le serveur ; elle démarre et arrête `ProbeService`. Fermer l'activité n'arrête pas le service. La notification fournit une action Arrêter ; le service n'est pas exporté et ne redémarre pas automatiquement après arrêt du processus (`START_NOT_STICKY`). Aucun démarrage au boot.

Le type `connectedDevice` correspond ici aux échanges réseau avec les appareils clients. Les permissions `FOREGROUND_SERVICE`, `FOREGROUND_SERVICE_CONNECTED_DEVICE` et `CHANGE_NETWORK_STATE` sont déclarées ; cette dernière satisfait un prérequis documenté du type de service, sans modification effective de la configuration réseau dans la sonde. `POST_NOTIFICATIONS` est demandée à l'utilisateur pour rendre la notification visible. Référence : [types de services Android](https://developer.android.com/develop/background-work/services/fgs/service-types).

Compilation et installation de la version 0.2 réussies sur le Pixel ; la validation des échanges lorsque Chrome est visible reste à exécuter. Le résultat initial P7 concerne la version 0.1.
