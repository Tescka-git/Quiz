# Application hôte Android — prototype Kuikuiz

Référence du code : **0.48**, 3 décembre 2026. Ce dossier contient l’adaptateur Android **actif**, pas seulement une ancienne sonde. L’icône ouvre `HostingActivity` : choix Serveur/Local, Quiz/Buzzer, préparation, création ou reprise. Les sondes isolées restent derrière Diagnostic Android. État courant et validations : [PROGRESS.md](../../../PROGRESS.md), [P59](../../../docs/archives/essais/P59_PREPARATION_LANCEUR_ANDROID.md), [P61](../../../docs/archives/essais/P61_REPRISE_LANCEUR_ANDROID.md).

## Construire depuis les sources

Prérequis : Node >= 24 et dépendances npm du dépôt, JDK 17, Gradle 8.11.1, SDK plateforme **36** et Build Tools **35.0.0**. AGP 8.9.2 ; `minSdk=26`, `targetSdk=35`. Aucun wrapper Gradle versionné. Un appareil doit réellement supporter AndroidX JavaScriptSandbox ; la version Android minimale déclarée ne prouve pas cette capacité.

Depuis la racine du dépôt, sur un environnement où les outils sont installés :

~~~text
npm ci
npm run prepare:mock-android
gradle -p experiments/android-local-pwa/android assembleDebug --console=plain
~~~

Définir `JAVA_HOME`, `ANDROID_HOME` et le PATH Gradle dans cet environnement. Les dépendances Maven/Google doivent être accessibles ou déjà en cache ; `--offline` n’est utilisable qu’avec les composants nécessaires présents. SDK, licences, Gradle et caches ne viennent pas du clone.

Sur le PC Windows du laboratoire, `tooling/build-android-probe.ps1` réutilise `.tools/jdk17`, `.tools/android-sdk` et `.tools/gradle-8.11.1` sans installer ces outils. Il faut préparer les assets avant ce script. Pour réutiliser le cache et le profil de signature existants, les sessions précédentes utilisaient :

~~~powershell
npm.cmd run prepare:mock-android
$env:JAVA_HOME=(Get-ChildItem .tools/jdk17 -Directory | Select-Object -First 1).FullName
$env:ANDROID_HOME=(Resolve-Path .tools/android-sdk).Path
$env:GRADLE_USER_HOME=(Resolve-Path .tools/gradle-home).Path
$env:ANDROID_USER_HOME=Join-Path $env:USERPROFILE '.android'
& .tools/gradle-8.11.1/bin/gradle.bat "-Duser.home=$env:USERPROFILE" -p experiments/android-local-pwa/android --offline --no-daemon --console=plain assembleDebug
~~~

APK : `app/build/outputs/apk/debug/app-debug.apk` sous ce dossier. Le build vérifie l’empreinte du moteur et les sources/outputs des ressources partagées. Il ne valide ni un appareil, ni son réseau, ni le jeu hors Internet.

La signature debug dépend du profil utilisateur extérieur au dépôt. Pour mettre à jour le Pixel sans perte de données, il faut la même signature : ne pas générer une autre clé ni désinstaller l’application pour contourner un refus sans accord. Ne jamais copier une clé dans les assets ou la documentation. La consolidation n’a ni recompilé ni installé un APK.

## Installer et lancer — action sur appareil explicite

Après autorisation et appareil disponible : `adb devices -l`, puis `adb -s ADRESSE:PORT install -r CHEMIN_APK`. Le port ADB sans fil change ; demander le **port de connexion**, pas celui d’association. Ne pas consigner de code d’association dans le dépôt. Ouvrir l’icône Kuikuiz, ou l’activité `fr.kuikuiz.probe/.HostingActivity`.

- **Serveur Internet :** navigateur sur le serveur public ; aucune écoute locale démarrée.
- **Local :** serveur HTTP 8080 / ws 8788, navigateur sur l’IPv4 choisie ; QR et lien désignent cette origine. Activer le point d’accès dans Android reste manuel. Internet peut rester actif ; le diagnostic web de P60 contrôle le chemin du jeu.
- **Reprendre ma partie :** dernier accès animateur du même navigateur et de la même origine ; peut redémarrer l’hôte, sans créer de salle ou lever une pause. Une ancienne adresse disparue ne migre pas silencieusement les droits.
- **Arrêter l’hébergement :** confirmation et coupure des clients, réponses durables conservées. Collectes mémoire à exporter avant arrêt.

Les bases sont privées : jeu actuel `kuikuiz-playable-v4.db`, paquets `kuikuiz-host-packages.db`, sondes indépendantes. Ne pas utiliser les anciennes bases de diagnostic comme des sessions réelles. Toute évolution de moteur doit tenir compte des empreintes liées aux bases.

## Préparation et options de laboratoire

Quiz classique et séries musicales inclus ; paquet classique téléchargé uniquement si la source privée existante est provisionnée. Données normalisées, intégrité, activation SQLite et relecture avant état prêt. Aucun code téléchargé. La source était indisponible au dernier essai ; téléchargement réussi depuis le nouveau bouton reste à vérifier. Catalogue général et véritables médias de question absents.

Les modes HTTPS/WSS **de laboratoire** sont séparés : 8443/8789, certificat et mot de passe dans le stockage privé, jamais dans l’APK. Ils ne sont pas nécessaires au mode Local HTTP retenu. `LocalTls` et `RemoteCollectionArchive` dépendent d’un provisionnement privé hors Git ; connaître les noms de fichiers ne donne pas les droits de les recréer.

Le service de premier plan n’est pas une garantie de survie à toutes les restrictions Android. Pas de redémarrage automatique au boot. Chronomètre et réponses restent autoritaires dans l’hôte ; le lanceur ne détient pas les jetons du navigateur.

## Historique et limites

Les protocoles 0.1–0.8, ports de ping 8787 et premiers boutons « Sonde réseau » sont des preuves historiques ; ils ne décrivent pas l’entrée actuelle. Le README original est conservé dans [l’archive](../../../docs/archives/README_HISTORIQUE_2026-12-02.md). [P7](../../../docs/archives/essais/P7_WEBSOCKET_PIXEL.md) à [P20](../../../docs/archives/essais/P20_WSS_POINT_ACCES_SANS_INTERNET.md) détaillent leurs conditions.

La compatibilité des dépendances Gradle reste à éprouver sur d’autres environnements ; la liste et les versions exactes sont dans les Gradle. Ne pas les mettre à jour à l’occasion d’une reprise documentaire. L’hébergement iOS exige un adaptateur distinct, pas un remplacement de Gradle commun au moteur.
