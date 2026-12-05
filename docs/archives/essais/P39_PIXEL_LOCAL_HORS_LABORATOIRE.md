# P39 — Pixel hôte local sans certificat de laboratoire

29 novembre 2026. Investigation autorisée, distincte du jeu Internet et de la future fiche d’essai terrain. Aucune modification du serveur public, de la Livebox, des certificats ou du DNS système ; aucun achat ou déploiement Android.

## Conclusion actuelle

Le transport local et le moteur Android sont déjà éprouvés en laboratoire. Le verrou restant pour le parcours navigateur sans installation de certificat est l’association nom certifié → adresse du Pixel hors Internet. Précharger une PWA ne fournit pas cette résolution. Un QR code transporte une adresse, sans créer de confiance TLS.

La piste HTTPS/WSS avec certificat public propre à chaque hôte reste candidate ; elle n’est pas validée sur hotspot Pixel standard. Aucun réglage public de DNS du hotspot trouvé dans les API examinées. Cela ne démontre pas une impossibilité pour tous les modèles ou versions Android ; ne pas commencer un provisionnement de certificats avant d’avoir établi un chemin DNS utilisable.

## Vérifications effectuées

Application actuelle : compileSdk/targetSdk 35. Son manifeste ne demande pas les permissions de gestion d’un hotspot local ; le point d’accès est activé manuellement. L’hôte sert déjà HTTPS 8443/WSS 8789 et énumère les adresses couvertes ou non par son certificat de test.

Audit reproductible : `node tooling/experiments/audit-android-hotspot.mjs`. Lecture javap du SDK local, rapport ignoré artifacts/hotspot-feasibility/api-audit.json avec empreinte du JAR. WifiManager expose startLocalOnlyHotspot(callback, handler). SoftApConfiguration ne fournit aucun setter DNS/DHCP ; son Builder et TetheringManager ne sont pas exposés dans ce SDK public 35. setSendDhcpHostnameRestriction trouvé dans WifiManager concerne le nom envoyé par DHCP, pas le résolveur du hotspot. Les erreurs d’outil interrompent l’audit au lieu d’être considérées comme des API absentes. Premier lancement contraint par les permissions locales du JDK ; exécution autorisée ensuite positive.

La documentation actuelle expose aussi des API plus récentes : ne pas confondre absence du SDK 35 et absence de toutes les versions ultérieures. Le Builder SoftAP documenté ne fournit pas de réglage DNS dans la surface consultée. Dans AOSP, setStaticIpv4Addresses est une API système protégée par TETHER_PRIVILEGED ; ce n’est pas une solution disponible par simple ajout de permission à notre APK ordinaire.

ADB fonctionne mais aucun appareil n’est détecté au relevé. Aucun résultat runtime Pixel ou Safari nouveau revendiqué.

Reprise avec téléphone : connexion ADB 192.168.1.21:39673 réussie. Pixel 7, Android 17/API 37 déclarés par getprop ; l’application reste compilée/ciblée SDK 35. Relevé courant : wlan0 sur le Wi-Fi maison, pas d’interface IPv4 de hotspot active. dumpsys tethering indique aucun upstream courant et conserve des traces historiques wlan2/10.186.21.94 ; ne pas utiliser cette ancienne adresse comme adresse actuelle. Les champs DnsAddresses des LinkProperties historiques du downstream ne prouvent pas quels DNS ont été annoncés aux clients par DHCP. Prochain relevé après activation manuelle du hotspot et connexion du PC.

Contrôles locaux : syntaxe des deux outils positive ; sonde DNS exécutée contre un serveur UDP de test sur loopback, réponse IPv4 10.0.0.1 et TTL 60 correctement rapportés. Cela vérifie l’outil, sans preuve sur le DNS Android. Le rapport dns-probe.json de cette exécution est un artefact de test, pas un relevé de hotspot.

## Prochaine expérience minimale

### Premier relevé hotspot, accès amont conservés

Pixel wlan2 : 10.186.21.94/24 ; PC Wi-Fi : 10.186.21.232, passerelle 10.186.21.94. Configuration DNS Windows du Wi-Fi : 10.186.21.94 et une adresse IPv6 ; Ethernet du PC conservé pour l’administration. Le relevé ne signifie donc pas que tout le trafic du navigateur passe par le Pixel.

Requêtes explicites vers 10.186.21.94:53 : jeu.ddns.net renvoie 86.246.0.52, TTL 60 ; kuikuiz-host.invalid renvoie ENOTFOUND. Rapports ignorés dns-online-public.json et dns-online-invalid.json. Cela démontre un résolveur accessible sur l’adresse du hotspot, sans prouver qu’une application ordinaire puisse le configurer. Le domaine existant désigne toujours l’hébergement public, pas le Pixel. Données mobiles et Wi-Fi amont pas encore coupés pour ces relevés.

### Comparaison après coupure déclarée des accès amont

L’utilisateur confirme Wi-Fi habituel et données mobiles coupés, hotspot et PC conservés, Ethernet PC toujours actif. Le canal ADB par hotspot devient offline : aucune confirmation indépendante des interfaces Android après coupure. Les requêtes suivantes visent explicitement 10.186.21.94:53, sans passer par le résolveur Ethernet du PC.

jeu.ddns.net et kuikuiz-offline-probe.invalid renvoient EREFUSED ; répétition de jeu.ddns.net également EREFUSED, 90,539 secondes après la réponse en ligne (TTL antérieur 60 secondes). Rapports ignorés dns-offline-public-first.json, dns-offline-invalid.json et dns-offline-public-repeat.json. Une réponse DNS de refus est observée, pas une simple expiration de connexion.

Conclusion limitée au montage : le résolveur standard du hotspot ne fournit pas la résolution autonome du nom public dans cet essai. Cela ne démontre ni une impossibilité universelle du hotspot Android ni l’existence d’un moyen applicatif de le reconfigurer. La piste « certificat public puis simple QR vers le nom Internet existant » ne suffit pas. Le contrôle DNS et son annonce automatique aux clients restent le verrou à éprouver ; les anciennes réponses publiques conservées ne constituent pas une solution hors Internet.

1. Pixel et un client disponibles, version Android relevée. Activer manuellement le hotspot ; connecter le PC, relever adresse du Pixel, passerelle et DNS fournis par DHCP. Garder l’administration du PC distincte de ces relevés.
2. Utiliser la sonde existante Android ping/pong, sans partie ni données de quiz. Confirmer le transport par IP et relever les interfaces. Ne pas remplacer le certificat installé.
3. Interroger explicitement chaque DNS fourni avec `node tooling/experiments/probe-hotspot-dns.mjs --server=ADRESSE_DNS --name=jeu.ddns.net`. Rapport JSON ignoré. Ce test n’ajoute aucun enregistrement ; il mesure la réponse du résolveur existant.
4. Refaire avec données mobiles et Wi-Fi amont du Pixel coupés, PC sur hotspot uniquement. Requêtes explicites, puis nouveau contexte navigateur pour distinguer réponses DNS conservées et résolution autonome. Un échec de requête isolé ne prouve pas l’impossibilité de configurer Android.
5. Tester, séparément, l’éventuel contrôle DNS par une application ordinaire : déterminer droits réels et port disponible sans root ni API cachée. Même un serveur DNS démarré ne suffit pas : vérifier que les clients le consultent automatiquement. Pas de configuration DNS manuelle chez les joueurs comme preuve produit.
6. Seulement si ce chemin est démontré : préparer une proposition de nom propre à l’hôte, émission publique, clé locale propre à l’hôte, renouvellement avant séance et contrôle d’expiration. Accord distinct avant modification DNS ou certificat. Tester ensuite Safari/Chrome avec profils sans autorité Kuikuiz, fermeture complète, IP modifiée et démarrage sans Internet.

Critère du montage Pixel seul : après préparation de l’hôte, client sans autorité privée, Wi-Fi du Pixel et QR seulement, HTTPS/WSS valides et pong, sans Internet ni réglage DNS client. Tester séparément la cible plus forte de premier chargement sans préchargement joueur. Des caches DNS encore chauds ne suffisent pas à valider la reprise durable.

## Décision à l’issue

**Orientation utilisateur validée après discussion :** persister en priorité sur HTTPS/WSS pour garder une solution homogène ; absence d’exigence absolue de chiffrement en local et HTTP/ws accepté comme repli si l’investigation échoue. Pas de décision de bascule immédiate. Le critère est le parcours réel Pixel seul, pas une démonstration qui exige un routeur, root ou un DNS réglé manuellement chez les joueurs.

Suite bornée : compléter l’examen des API publiques actuelles (Pixel API 37, SDK du projet 35), puis ne retenir une piste DNS que si elle explique à la fois la résolution du nom hors Internet et son usage automatique par les navigateurs. Un simple bind sur un port alternatif ou un cache DNS préchauffé ne suffit pas. Si les seules voies trouvées nécessitent des privilèges système ou une configuration client, consigner le blocage et préparer une variante HTTP locale isolée, sans dupliquer les règles métier. Aucun achat ni nouveau certificat pour tester une piste dont la résolution n’est pas établie.

### Complément runtime après retour du Wi-Fi habituel

ADB retrouvé automatiquement par mDNS sur 192.168.1.21:44987, sans nouvelle association. Le relevé ss expose des écoutes UDP sur 10.186.21.94:53 et loopback : ce port est déjà occupé ; ss signale aussi une restriction netlink, donc aucun processus propriétaire n’est identifié. ip_unprivileged_port_start vaut 1024. Cela ne constitue pas un essai de bind depuis l’APK, mais exclut de présumer un libre remplacement du résolveur par une application ordinaire. La commande de diagnostic wifi consultée n’expose pas de réglage DNS ; les commandes ADB ne seraient de toute façon pas un parcours produit. Application installée : version 0.29, cible SDK 35.

Conclusion de cette investigation : transport local et service DNS système présents ; résolution du domaine public refusée dans la séquence sans accès amont déclarée ; aucun chemin pris en charge de DNS personnalisé identifié pour notre APK sur le Pixel standard. La faisabilité du montage sans autorité privée, sans réglage client et sans Internet reste non démontrée. Ne pas transformer ce constat en preuve qu’aucun autre transport ou aucune autre version Android ne pourrait convenir. Aucun achat, modification de certificat, root, VPN ou installation de paquet supplémentaire réalisé.

- DNS et TLS autonomes démontrés sur hotspot standard : poursuivre le provisionnement par hôte.
- DNS non maîtrisable dans les conditions ordinaires testées : ne pas annoncer Pixel seul validé. Présenter à l’utilisateur les choix structurants : réseau maîtrisé (routeur/Raspberry, sans achat implicite), ou autre transport chiffré comme WebRTC à expérimenter séparément. Une PWA publique préchargée avec WebRTC ne satisfait pas à elle seule le premier accès d’un joueur jamais préparé.
- HTTP/ws devient un repli explicitement accepté selon la décision ci-dessus. Privilégier alors une interface entièrement servie par l’hôte local plutôt qu’un mélange page HTTPS publique/ws local ; préparation des ressources, capacités disponibles et compatibilité Safari resteraient à valider.

## Sources primaires consultées

- [Hotspot local Android](https://developer.android.com/develop/connectivity/wifi/localonlyhotspot) : réseau local sans Internet, permissions ; ne garantit pas le DNS souhaité.
- [SoftApConfiguration.Builder](https://developer.android.com/reference/android/net/wifi/SoftApConfiguration.Builder) : surface publique actuelle, distincte du SDK 35 installé.
- [Source AOSP TetheringManager](https://android.googlesource.com/platform/packages/modules/Connectivity/+/refs/heads/sdk-release/Tethering/common/TetheringLib/src/android/net/TetheringManager.java) : API système et permissions privilégiées.
- [Let’s Encrypt DNS-01](https://letsencrypt.org/docs/challenge-types/#dns-01-challenge) : émission pour un serveur non exposé, sans fournir le DNS local.
- [Let’s Encrypt, certificats locaux](https://letsencrypt.org/docs/certificates-for-localhost/) : ne pas distribuer une même clé privée dans toutes les installations.
