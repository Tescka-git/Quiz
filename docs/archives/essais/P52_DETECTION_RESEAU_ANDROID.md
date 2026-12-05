# P52 — Détection et présentation du réseau local Android

2 décembre 2026 — application Android 0.42 ; interface web inchangée 0.41/web52. Aucun déploiement Raspberry requis par cette évolution.

## Fonctionnement

Le lanceur affiche « Réseau des joueurs » et des libellés lisibles : Point d’accès de ce téléphone, Réseau Wi-Fi connecté, Réseau Ethernet connecté ou Autre réseau local. IP et noms d’interface restent dans les détails techniques repliables. Si plusieurs options ont le même type, elles sont numérotées pour permettre le rapprochement dans les détails.

Sur Android API 36 et plus récent, `AndroidHotspotDiscovery` observe les interfaces de partage Wi-Fi par l’API publique `TetheringManager`. `ConnectivityManager` identifie séparément les réseaux Wi-Fi/Ethernet connectés. Aucun nom `wlanN` ni préfixe d’adresse n’est interprété comme une preuve du rôle du réseau.

Un point d’accès identifié avec une unique IPv4 candidate est recommandé et sélectionné automatiquement. Un choix manuel valide est conservé après actualisation. Si le réseau choisi disparaît, pas de repli silencieux vers le Wi-Fi amont : l’utilisateur doit choisir de nouveau ou demander une actualisation. Les ambiguïtés demandent un choix explicite. L’activation du point d’accès reste une action dans les réglages Android.

Le texte d’aide suit le réseau effectivement sélectionné : choisir manuellement le Wi-Fi connecté demande de connecter les joueurs à ce Wi-Fi, sans continuer à leur indiquer le point d’accès recommandé.

Le nom Wi-Fi réel du point d’accès n’est pas demandé : Android ne garantit pas sa lecture pour un partage configuré dans les réglages système. Le libellé décrit son rôle, pas un SSID inventé.

## Adaptateurs et compatibilité

- Nouveau `AndroidHotspotDiscovery.java` : API 36 isolée dans une classe chargée uniquement à partir de cette version ; absence d’API, de service ou d’autorisation traitée par repli manuel.
- Nouveau `LocalNetworkSelection.java` : sélection pure, sans dépendance Android, testable avec le JDK local.
- `HostingActivity.java` : présentation, conservation du choix, actualisation pendant l’affichage du lanceur et arrêt de l’observation lorsqu’il quitte le premier plan. Pas d’observation persistante en arrière-plan.
- Permission normale `ACCESS_NETWORK_STATE`, sans demande de localisation, lecture de mot de passe Wi-Fi, accès privilégié ni API cachée.
- SDK de compilation 36 ajouté avec la licence Android déjà acceptée. AGP 8.9.2 existant conservé ; `minSdk 26` et `targetSdk 35` inchangés. Le SDK de compilation ne relève pas la version minimale requise des téléphones.
- Moteur TypeScript, protocole, stockage et interface web inchangés. Un futur adaptateur iOS reste distinct ; ces API Android ne deviennent pas un prérequis commun.

## Validation

- `node tooling/test-local-network-selection.mjs` positif : priorité du point d’accès identifié, choix manuel conservé, réseau disparu, absence de réseau, candidats ambigus, plusieurs adresses de point d’accès et libellé public sans IP.
- APK compilé et installé sur Pixel 7, signature et données conservées ; moteur embarqué vérifié par la compilation.
- Pixel : API publique fonctionnelle. Les détails associent Réseau Wi-Fi connecté à `192.168.1.21 / wlan0` et Point d’accès de ce téléphone à `10.186.21.94 / wlan2`. Le point d’accès est présélectionné ; aucune IP ni interface n’apparaît dans la liste principale.
- Choix manuel du Wi-Fi, puis actualisation : Wi-Fi toujours sélectionné malgré la présence du point d’accès.
- Sélection du point d’accès puis lancement : Firefox ouvert sur `http://10.186.21.94:8080/animateur`, Musique 2 conservé ; serveur Android 0.42 confirmé par `connection.json`.
- Salle Musique 2 créée, prête à accueillir : code 1259, lien et QR à l’origine du point d’accès `http://10.186.21.94:8080` constatés visuellement.
- Dernier APK : point d’accès ensuite constaté absent, Wi-Fi connecté proposé correctement ; l’utilisateur réactive le point d’accès et le lanceur le retrouve et le présélectionne au retour dans l’application. L’arrêt automatique faute de clients est une hypothèse de l’utilisateur, non vérifiée dans les réglages. Ce contrôle ne remplace pas un essai de disparition pendant un démarrage ou une partie.
- Les événements d’une ancienne inscription à l’observateur sont ignorés après changement de génération. Adresse/interface et présence du point d’accès sont revérifiées juste avant ouverture du navigateur après démarrage.

Le repli sur Android plus ancien, l’absence d’API sur un autre constructeur et la disparition physique du point d’accès restent à recetter sur appareil. Les tests de sélection ne prouvent pas ces comportements système. Cette séance ne valide ni une nouvelle partie complète sans Internet ni l’hébergement iOS.

## Sources primaires consultées

- [Événements de partage de connexion](https://developer.android.com/reference/android/net/TetheringManager.TetheringEventCallback).
- [Enregistrement de l’observateur et permission](https://developer.android.com/reference/android/net/TetheringManager#registerTetheringEventCallback(java.util.concurrent.Executor,android.net.TetheringManager.TetheringEventCallback)).
- [Interface et restrictions sur la configuration Wi-Fi](https://developer.android.com/reference/android/net/TetheringInterface).
- [Compatibilité du SDK 36 avec AGP](https://developer.android.com/build/releases/about-agp).
