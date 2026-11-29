# P38 — Reprise du jeu après redémarrage en Ethernet

29 novembre 2026. Après incidents Wi-Fi, raccordement eth0 et réservation Livebox à 192.168.1.33. Écoutes et règles NAT/PAT adaptées ; HTTPS/WSS publics validés avant l’essai. Les anciennes références .34 désignent l’interface Wi-Fi.

## Protocole

Pages animateur et joueur gardées ouvertes, partie déclarée en pause, collectes précédentes archivées. Relevé privé reboot-before-ethernet.json (0600) sur la Raspberry : salles, identités sans jetons, sessions et réponses, empreintes des archives et identifiant de démarrage. L’utilisateur lance sudo reboot dans son propre terminal ; aucun mot de passe transmis à l’agent.

## Résultats techniques

- Identifiant de démarrage changé et uptime inférieur à une minute au contrôle : véritable redémarrage constaté.
- Retour réseau sur eth0 à .33, cron actif et écoutes 8081/8444 présentes sans relance manuelle.
- HTTPS public 200 avec validation TLS standard et ouverture WSS réussie.
- Dix-neuf salles et identités joueurs identiques au relevé.
- Quarante-trois réponses SQLite strictement identiques, sans perte ni ajout.
- Quinze sessions relues : états sémantiques identiques hors lastNowMs, repère monotone volontairement recalé au redémarrage. Trois en pause, douze closes ; aucune question ouverte automatiquement.
- Cinq archives présentes, empreintes SHA-256 strictement identiques.

Cela valide un redémarrage propre en Ethernet sur cette installation, pas une coupure électrique ni une garantie d’endurance. La collecte non archivée reste en mémoire et est réinitialisée ; les archives disque sont distinctes des collectes en cours.

## Recette navigateur

Confirmation physique reçue de l’utilisateur : retour au statut connecté, même question en pause, réponses et scores conservés selon la consigne sans rechargement. Recette de reprise navigateur positive. Demander une nouvelle collecte après activation pour conserver les traces de reprise ; ne pas attendre le retour d’une collecte mémoire antérieure au reboot.
