# P60 — Vérifier le chemin local sans couper Internet

3 décembre 2026 — Kuikuiz 0.47, interface web58, cache v58.

## Objectif et lecture de l’indicateur

En mode Local, Internet peut rester actif sur l’hôte et les joueurs. Le nouveau bloc du **Diagnostic de la page web animateur/joueur** affiche « Jeu local vérifié », « Jeu local non vérifié » avec une raison, ou « Serveur distant ». Ce bloc est distinct du Diagnostic Android du lanceur et du réseau déclaré pour les mesures de latence.

Le contrôle porte sur le chemin applicatif observable de Kuikuiz. Il ne prouve pas l’absence de trafic Internet de tout le téléphone et ne constitue pas une capture de paquets ou une attestation cryptographique.

## Conditions du voyant local

1. La page est ouverte sur une IPv4 privée reconnue : 10/8, 172.16/12 ou 192.168/16. Cela seul ne suffit pas.
2. `/connection.json` identifie un hôte Android en mode Local, avec un identifiant d’instance diagnostique. Celui-ci est créé à chaque démarrage de l’hôte ; ce n’est ni une clé ni un identifiant permanent du téléphone.
3. Le WebSocket réellement créé cible le même nom d’hôte que la page, au chemin `/socket`, avec le transport correspondant HTTP/ws ou HTTPS/wss. Le port peut différer, comme 8080/8788. Un hôte Android qui annonce une autre destination ou un autre transport n’est pas connecté.
4. Un état de partie reçu après identification sur ce WebSocket porte la même instance, plateforme et mode que la configuration HTTP.
5. Les ressources publiques de la révision courante sont relues et leurs tailles/empreintes vérifiées. La provenance des réponses est contrôlée : même origine lorsqu’une URL est disponible, pas de réponse redirigée. Les téléchargements de préparation refusent les redirections HTTP.
6. L’observation des ressources est disponible et aucune requête HTTP extérieure n’a été observée dans ce chargement. Les tentatives bloquées par la politique de sécurité sont également signalées.

Les observateurs incluent les entrées de chargement déjà présentes. Une requête extérieure retire le voyant pour ce chargement, même après reconnexion ; une recharge permet une nouvelle vérification. La politique de sécurité existante continue de limiter les ressources et connexions aux destinations prévues.

## Reconnexion et journaux

Le début d’une connexion et sa perte retirent le voyant. Les états WebSocket suivants contrôlent de nouveau l’identité et la révision. La préparation métier alimente le contrôle des ressources au lobby ; lors d’une reconnexion ou d’une recharge hors lobby, une vérification diagnostique séparée relit les mêmes ressources publiques sans envoyer d’acquitté métier de préparation. Une erreur laisse l’indicateur non vérifié ; elle ne force aucun basculement vers Internet.

`route.checked` consigne les changements, sans événement à chaque état identique. `route.snapshot` est ajouté avant constitution d’un journal de collecte : statut, raison, autorité WebSocket, transport, révision, nombre de ressources et identifiant d’instance. Ces champs traversent les filtres client et hôte. Aucun jeton ni réponse brute ajouté.

L’envoi volontaire de journaux vers le serveur central reste une opération distincte. Sur Android il est réalisé par l’adaptateur natif après l’appel local autorisé ; le voyant ne signifie pas que cette opération externe est interdite. L’activation du mode laboratoire n’est pas nécessaire pour lire le diagnostic du chemin.

## Vérifications

- 105 tests automatisés positifs : critères cumulés, mauvaises adresses et identités, révision obsolète, observation absente, perte/reconnexion, requête extérieure mémorisée, absence de voyant local sur Node distant, refus d’une provenance de ressource invalide et conservation de l’identité dans les journaux sans secret.
- `npm.cmd run test:route:browser` : hôte Android simulé sur Node puis véritable hôte Pixel, avec deux clients Chrome PC. Animateur/joueur vérifiés, réponse confirmée, perte/reconnexion et recharge hors lobby, requête extérieure bloquée, redirection de média refusée sans suivre sa destination, retour à un état vérifié après réparation. Le cas de mauvaise adresse WebSocket est aussi simulé : aucune connexion vers celle-ci.
- Quiz complet automatisé : trois questions, deux joueurs, pause/reprise, rechargement et score de 3 000 points positifs.
- Compilation et installation finales Android positives ; moteur commun inchangé. Migration cache v20 vers v58 positive, accès conservés.
- Parcours de collecte sur Pixel 0.47/web58 et serveur public : export et bilan du chemin présents dans les journaux animateur/joueur, statut respectivement `verified` et `server`, identité égale à la configuration de l’hôte. Vérifications par assertions dans `test-latency-browser.mjs`.

Les vérifications réelles utilisent le Pixel sur son Wi-Fi habituel à 192.168.1.21, avec clients PC ; aucune coupure Internet n’est demandée ou effectuée. Elles ne constituent pas une nouvelle recette Redmi/iPhone sur le point d’accès ni une comparaison physique LTE/Wi-Fi. Le test simulé est explicitement distingué du test Android réel.

Déploiement final Raspberry sauvegardé dans `work/route47b-backup` ; version, nombres de lignes et empreintes des archives préexistantes vérifiés avant/après. APK final installé sans effacement de données. Le cache v58 inclut la conservation de l’identité dans le journal client ; une première version intermédiaire web57 n’est pas la référence finale.

## Limites

- Le navigateur n’expose pas une preuve universelle du réseau physique employé. Une IPv4 privée n’identifie pas un point d’accès précis et n’exclut pas un VPN, proxy ou routage particulier.
- L’identité est une corrélation entre HTTP et WS de l’hôte observé, pas une authentification matérielle du Pixel ni une protection contre un intermédiaire malveillant en HTTP.
- Le relevé navigateur et la politique de sécurité couvrent les échanges observables de cette page, pas tout le trafic natif, les autres onglets ou les autres applications. Ils ne remplacent pas une capture réseau exhaustive.
- Le contrôle de ressources a lieu à la préparation et à la reconnexion, pas par relecture continue de tous les octets. La détection d’une perte reste soumise aux événements et délais de reconnexion du navigateur.
- IPv6, noms DNS locaux et hébergement iOS ne sont pas déclarés vérifiés par ce premier lot. Ancien hôte sans identité : jeu local non vérifié, sans déduire qu’il utilise nécessairement Internet.

Pour les essais courants, utiliser ce diagnostic et conserver les journaux sans couper Internet. Garder ponctuellement un véritable essai isolé comme preuve complémentaire d’autonomie, notamment après changement important de préparation ou de transport.
