# P34 — Accès HTTPS/WSS public sur Raspberry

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
