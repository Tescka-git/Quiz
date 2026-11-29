# P34 — Accès HTTPS/WSS public sur Raspberry

**Adresse locale actuelle après passage en Ethernet : 192.168.1.33.** Les valeurs .34 ci-dessous décrivent le montage Wi-Fi initial. Les deux configurations d’écoute ont été sauvegardées puis adaptées à .33 ; HTTPS 200 et ouverture WSS testés depuis le LAN avec nom public et validation TLS standard. Redirections Livebox et réservation DHCP Ethernet à faire confirmer. Cinq archives privées conservées avec empreintes conformes. Clé SSH de la machine vérifiée contre l’identité déjà connue, sans accepter une nouvelle clé aveuglément.

Après confirmation utilisateur des réglages Livebox : HTTPS public 200 avec TLS standard et ouverture WSS publics positifs. Route vers le PC par eth0, source .33. Relevé avant redémarrage enregistré en privé sur la Raspberry dans reboot-before-ethernet.json (0600) : dix-neuf salles, quinze sessions, quarante-trois réponses, cinq archives et empreintes, identités de salles/joueurs sans jetons, état du moteur et identifiant de boot. Le compte sudo réclame une authentification ; redémarrage à lancer par l’utilisateur dans son terminal, sans transmission de mot de passe à l’agent. Essai contrôlé pas encore réalisé à ce stade.

**Suite :** le jeu remplace désormais la sonde à cette adresse selon [P35](P35_JEU_HTTPS_PUBLIC_RASPBERRY.md). Les résultats ci-dessous décrivent la validation initiale de la sonde.

29 novembre 2026. **HTTPS et pong WSS validés sur https://jeu.ddns.net depuis le PC puis Chrome du Pixel en données mobiles, sans avertissement de certificat.** Seule une sonde est publiée ; le quiz reste distinct.

## Installation effective

No-IP jeu.ddns.net suit l’IPv4 WAN de la Livebox. Identifiants DDNS saisis directement par l’utilisateur, sans collecte dans le projet.

| Port public TCP | Destination Quizcotte-1 | Usage |
|---|---|---|
| 80 | 192.168.1.34:8081 | Preuves ACME HTTP-01 uniquement |
| 443 | 192.168.1.34:8444 | HTTPS et WSS /socket |

IP externes autorisées : Toutes. Aucun port SSH, NAS, jeu de laboratoire ou source P33 ouvert. Après correction des ports initialement inversés : validation de test puis émission publique réussies. Port 80 nécessaire au renouvellement HTTP-01. [Documentation Let’s Encrypt](https://letsencrypt.org/docs/challenge-types/).

Dossier distant privé : /home/quiz/kuikuiz-lab/p34-public-https, compte quiz. Certbot 5.10.0 installé dans certbot-venv sans sudo ; Node et ws existants servent la sonde, sans moteur, base ou journal de jeu.

Certificat : CN jeu.ddns.net, émetteur Let’s Encrypt YE2 ; validité du 29 novembre 2026 à 07:55:34 UTC au 27 février 2027 à 07:55:33 UTC. Chaîne et clé restent dans acme/live/jeu.ddns.net sur la Raspberry. Aucune clé privée copiée dans le dépôt ni certificat de laboratoire remplacé.

Accord utilisateur : « Oui, j’accepte pour jeu.ddns.net », pour les conditions [LE-SA-v1.8-July-06-2026.pdf](https://letsencrypt.org/documents/LE-SA-v1.8-July-06-2026.pdf). Compte ACME sans adresse électronique.

## Code et exploitation

- tooling/public-https-probe.mjs : routes fermées, Host/origine WSS vérifiés, connexions et messages bornés ; HTTP-01 distinct et confiné aux preuves.
- experiments/public-https/web/ : page et ping WSS de même origine, sans exception TLS. Le délai inclut la connexion et ne définit pas un objectif produit.
- start-probe.sh : démarrage idempotent, verrou, refus de remplacer un processus inconnu.
- renew-certificate.sh : contrôle Certbot et renouvellement si nécessaire.
- reload-probe.sh : vérification PID/commande/dossier avant SIGHUP pour recharge TLS.
- tests/integration/public-https-probe.test.mjs : routes, Host, origine WSS, ping/pong, refus et confinement HTTP-01.

Scripts dans experiments/public-https/. Configurations privées challenge-config.json et https-config.json et chemin Node runtime-node.path sur la Raspberry ; écoutes liées à 192.168.1.34.

Cron actif : bloc BEGIN/END KUIKUIZ P34 PUBLIC HTTPS ajouté sous quiz avec sauvegarde privée et conservation des autres entrées. Démarrage au boot et contrôle toutes les cinq minutes ; contrôle du renouvellement à la minute 17 toutes les douze heures puis recharge si renouvellement. Journaux locaux : challenge.log, https.log, logs/start.log, logs/renew.log et journaux Certbot.

Redémarrage réel restant à recetter ; réservation DHCP de 192.168.1.34 à confirmer. Confirmation périodique du nom gratuit No-IP à effectuer par l’utilisateur, distincte de DynDNS. [Source No-IP](https://www.noip.com/support/knowledgebase/i-installed-your-update-client-but-my-hostnames-are-not-being-kept-up-to-date-with-my-current-ip-address).

Arrêt durable : retirer uniquement le bloc cron marqué, puis arrêter les deux processus après vérification PID/commande/dossier. Retirer les deux règles NAT/PAT pour supprimer l’exposition. Arrêter seulement les processus ne suffit pas : le minuteur les relancerait. Conserver les autres installations et secrets.

## Preuves et limites

Deux tests ciblés et syntaxe positifs. Validation HTTP-01 de test puis émission publique réussies. Client Node avec autorités standard : HTTPS et pong WSS positifs sans CA personnalisée ; rapport ignoré dans artifacts/public-https/. Chrome du Pixel en données mobiles : page sans avertissement et pong confirmés par l’utilisateur.

Simulation Certbot renew --dry-run --run-deploy-hooks réussie ; hook SIGHUP exécuté et « Certificat rechargé » observé. Empreinte du certificat de production inchangée après simulation. Première tentative interrompue par la fermeture du canal SSH pendant le délai aléatoire ; reprise avec sortie dans un fichier distant et sans délai aléatoire, positive. Les contrôles périodiques conservent le comportement normal de Certbot.

Suite complète : 77 succès sur 78 ; le scénario existant à trente joueurs expire sur « Message attendu absent » (attente du harnais de deux secondes). Cause à analyser avant exposition du jeu ; aucun test de charge réussi revendiqué pour ce lot.

Restent à démontrer : Safari, Firefox sur cet accès public, reprise après redémarrage, publication sécurisée du jeu et exploitation durable. La sonde ne démontre ni HTTPS local sans Internet, ni distribution depuis le Pixel, ni hébergement iOS. Ce certificat ne certifie pas automatiquement un serveur Android à une autre adresse.

## Incident réseau récurrent — 29 novembre 2026

Nouvelle vérification à la demande de l’utilisateur : SSH et HTTPS reviennent sans redémarrage commandé par l’agent. Uptime observé 2 h 15 ; wlan1 toujours à 192.168.1.34, Ethernet eth0 DOWN. Signal Wi-Fi instantané -59 dBm, sans conclusion sur sa stabilité pendant la coupure. Hypothèse utilisateur de couverture liée à l’emplacement ; essai Ethernet envisagé, pas encore réalisé. En cas de raccordement filaire, contrôler l’adresse attribuée à eth0 et adapter réservation, adresse d’écoute et destination NAT/PAT si nécessaire ; ne pas présumer que la réservation Wi-Fi s’applique à Ethernet.

Les journaux encore disponibles apportent cette fois des traces concrètes : à 15:02:39 (Paris), wlan1 passe en échec avec reason ssid-not-found et annule son bail ; les tentatives suivantes subissent des refus temporaires d’association puis une expiration. Authentification et association réussissent de nouveau vers 15:02:57–58. Cela établit un incident de liaison/association Wi-Fi pendant cet épisode, sans prouver qu’une couverture insuffisante en est la cause racine (point d’accès, pilote, adaptateur ou environnement radio restent à départager). Pas de redémarrage de la machine nécessaire pour ce retour.

Lors de la préparation de la recette de redémarrage du jeu public, nouvel épisode d’injoignabilité avant toute commande de redémarrage : SSH vers 192.168.1.34 expire après deux contrôles, HTTPS public expire et le ping de la Raspberry ne répond pas, alors que la Livebox 192.168.1.1 répond depuis le PC. Aucun reboot déclenché par l’agent ; relevé durable avant reboot non obtenu. Nouvelle perte réseau suspectée, sans diagnostic de cause. Le retour demandé à l’utilisateur permettra de vérifier reprise et archives ; ne pas présenter cette situation comme un redémarrage propre commandé et mesuré.

Lors de la préparation de la recette iPhone, deuxième perte de connexion réseau signalée par l’utilisateur : Raspberry toujours allumée, mais apparemment absente du réseau. Depuis le PC, SSH vers 192.168.1.34 et HTTPS public expirent ; le DNS public continue de résoudre. Cela ne permet pas de conclure à une mise en veille, à une panne Wi-Fi ou à un blocage système. La recette iPhone est suspendue en attendant le retour réseau.

Au retour de la machine, relever avant de modifier sa configuration : durée de fonctionnement et redémarrages, journaux système/réseau autour de la coupure (y compris démarrage précédent si conservés), association et signal Wi-Fi, bail DHCP et adresse obtenue, éventuelle économie d’énergie Wi-Fi, erreurs d’alimentation/sous-tension et état des services. Certains relevés pourront demander une intervention locale ou des droits supplémentaires. Comparer ensuite la stabilité en Ethernet si disponible. Aucun réglage d’économie d’énergie ni de réseau modifié à ce stade ; cause inconnue.

Le redémarrage périodique des processus de sonde ne rétablit pas une connexion réseau perdue. La stabilité de Quizcotte doit être vérifiée avant un essai extérieur avec plusieurs téléphones.

Après redémarrage, l’utilisateur confirme avoir réservé une adresse IP dans la Livebox. Quizcotte est de nouveau joignable à 192.168.1.34 sur wlan1. Les écoutes 8081 et 8444 ont redémarré automatiquement, sans lancement manuel ; HTTPS public répond 200 avec validation TLS standard et WSS renvoie le pong after-reboot. Premier contrôle de reprise au démarrage positif. Réservation DHCP déclarée et adresse observée concordantes ; stabilité dans la durée restant à surveiller.

Le relevé vcgencmd get_throttled retourne 0x0 après ce démarrage, sans prouver l’absence de problème avant celui-ci. journalctl --list-boots ne montre que le démarrage actuel ; les journaux du démarrage précédent ne sont donc pas disponibles par ce moyen. Cause de la perte réseau toujours non établie.

## Première recette Safari iPhone — 29 novembre 2026

### Diagnostic de la perte réseau après retour

Lecture des journaux accessibles le même jour : seul le démarrage actuel est conservé. La configuration fournisseur /usr/lib/systemd/journald.conf.d/40-rpi-volatile-storage.conf impose Storage=volatile ; les traces de la coupure précédente ont donc été perdues au redémarrage. Aucun diagnostic causal possible à partir de ce seul démarrage ; pas de trace relevée de perte réseau après la reconnexion actuelle.

L’interface active wlan1 utilise un adaptateur USB, pilote rtl8192cu ; le Wi-Fi intégré brcmfmac n’est pas le lien actif. Relevé iw : économie d’énergie désactivée sur wlan1, signal -64 dBm, fréquence 2462 MHz. Le message « power save enabled » au démarrage concerne brcmfmac et ne démontre pas une mise en veille du lien actif. vcgencmd get_throttled reste à 0x0 sur ce démarrage ; cela ne renseigne pas la période antérieure au redémarrage. NetworkManager, cron et le jeu sont actifs au relevé.

Prochaine amélioration de diagnostic proposée, non appliquée : journal système persistant avec taille bornée, puis observation du Wi-Fi/USB/DHCP et de l’alimentation au prochain incident. Cela demandera une configuration administrateur, sans collecte de mot de passe dans la conversation. Un essai Ethernet pourra aider à isoler le lien Wi-Fi. Aucune modification réseau ou système effectuée pendant cette lecture.

Après le retour de la Raspberry, l’utilisateur ouvre https://jeu.ddns.net dans Safari sur un iPhone 15 Pro, sous iOS 26.6.2 (version déclarée), en données mobiles uniquement, sans Wi-Fi local. Il confirme une connexion sans erreur puis un pong reçu. Accès HTTPS et échange WSS de la sonde validés depuis l’extérieur du réseau domestique sur cet appareil, sans installation d’autorité de laboratoire pour ce parcours. La version propre de Safari n’est pas relevée séparément. Le quiz, la préparation/cache, le score/podium, la reconnexion et la veille restent à recetter sur iPhone ; cette sonde seule ne démontre pas leur fonctionnement.
