# P30 — Détection et reprise des connexions silencieuses

## Constat du 28 novembre 2026

En 0.25, après la collecte signalant le Redmi absent, son retour Wi-Fi permet de nouveau la réception automatique du journal. L’utilisateur constate toutefois un délai très long, estimé proche d’une minute sans mesure chronométrée. Cela ne permet pas d’attribuer ce délai à un unique minuteur.

## Ajustement 0.26 / cache v17

- Android : intervalle de contrôle WebSocket réduit de 15 à 5 secondes.
- Node : ping toutes les 5 secondes ; fermeture d’une socket restée sans pong au contrôle suivant.
- Navigateur au premier plan : tentative de reconnexion après 8 secondes sans message serveur. Une ouverture WebSocket bloquée est renouvelée après 5 secondes.
- Retour réseau et retour au premier plan : contrôle immédiat de la connexion ; temporisation de nouvelle tentative existante de 2 secondes conservée.
- Collecte : sélection de la connexion authentifiée la plus récente d’un participant, même si l’ancienne socket demeure provisoirement ouverte.

Ces valeurs sont des réglages expérimentaux, pas une garantie de délai total. Elles ne prouvent pas un maintien en arrière-plan. L’événement réseau du navigateur ne garantit ni Internet ni l’accès à l’hôte. Le moteur et la persistance des réponses sont inchangés ; aucune réponse non confirmée n’est renvoyée automatiquement.

## Vérifications

63 tests automatisés réussis, dont fermeture d’une connexion sans pong et choix de la connexion récente pour la collecte. Le test navigateur complet réussit avec simulation de messages entrants perdus, reconnexion, quiz et collecte. Le test du cache hors ligne v17 réussit. Les simulations ne remplacent pas une coupure Wi-Fi réelle et leurs délais ne sont pas des mesures de performance sur téléphone.

## Recette physique restante

Installer 0.26, démarrer HTTPS/WSS et vérifier la version dans Diagnostic sur les deux interfaces. Avec le Redmi participant, couper le Wi-Fi, relever le délai avant déconnexion visible côté animateur ; rétablir le Wi-Fi vers le même réseau et relever séparément le délai avant reconnexion. Vérifier la réception du journal demandé pendant l’absence, sans recharge manuelle, et la conservation de la partie. Un essai de sortie de veille reste distinct.

## Mise à disposition

APK 0.26 installé sur le Pixel avec conservation des données ; versionName vérifiée. Application ramenée au premier plan. Redémarrage HTTPS/WSS et recette Wi-Fi manuelle encore attendus.

## Première mesure physique — 28 novembre 2026

Après mise à disposition de la version 0.26, l’utilisateur confirme être prêt, puis effectue la coupure et le retour Wi-Fi du Redmi : environ **9 secondes** avant détection de la déconnexion côté animateur et environ **5 secondes** avant reconnexion après réactivation du Wi-Fi. L’utilisateur confirme ensuite retrouver la même partie et le même score, sans rechargement de la page. Une nouvelle collecte demandée après reconnexion indique le journal du Redmi reçu. La reprise d’une collecte demandée pendant l’absence reste un scénario distinct. Mesures manuelles approximatives sur un seul essai Pixel/Redmi ; elles ne constituent pas des seuils garantis. Aucune nouvelle preuve de fonctionnement sans Internet ou en arrière-plan dans cet essai.
