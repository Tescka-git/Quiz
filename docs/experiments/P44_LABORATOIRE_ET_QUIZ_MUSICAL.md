# P44 — Laboratoire dans Diagnostic et quiz musical

30 novembre 2026, demande de préparation de l’essai familial dans les deux configurations réseau.

## Organisation

- Mode laboratoire dans Diagnostic, préférence locale persistante. Maintenance grisée hors laboratoire, contrôles d’action aussi dans les handlers. L’export individuel n’est pas désactivé.
- Nouvelle salle animateur : activation de la collecte par commande authentifiée, puis enregistrement automatique de la description saisie avant création. Les joueurs transmettent seulement après demande explicite ; aucun flux de journaux permanent. Le démarrage attend l’enregistrement de cette description si elle est en cours.
- Le formulaire quitte le journal ; celui-ci affiche la description enregistrée et garde les actions de collecte/export. Les limites et permissions côté serveur restent inchangées. Une désactivation du laboratoire conserve le comportement de purge mémoire déjà prévu ; sauvegarder avant de désactiver.
- Choix de quiz à la création : technique classique (trois questions) ou Musique — tous les âges (cinq questions). Les questions sont figées dans les nouvelles salles. Anciennes salles et moteur compilé conservés. Catalogue musical privé côté Node et assets Android, jamais dans les routes de ressources publiques.

## Vérifications

87 tests automatisés réussis, dont choix du quiz, questions privées, refus d’un choix invalide et conservation du quiz classique. Le titre du paquet hôte déjà modifié dans l’espace de travail (« Culture générale », sans suffixe technique) est conservé et son attente de test alignée.

Parcours Chrome avec trois joueurs simulés positif : laboratoire mémorisé, fiche enregistrée à la création, cinq questions, 5 000 points chacun, recharge et collecte avec les trois journaux et la fiche. Création d’une deuxième salle positive sans reprendre la fiche de la première. Migration du cache vers v45 positive ; bouton de mise à jour grisé hors laboratoire puis activé par l’option. Message d’échec d’archive toujours lisible dans le test mobile simulé.

APK 0.35 compilé, moteur identique. Installation Android et recette physique non effectuées faute de téléphone disponible à ce stade. Déploiement Raspberry autorisé et vérifié ci-dessous ; pas de nouvelle clé ni de nouveau certificat requis. Le [guide familial](../archives/ESSAI_FAMILLE_MUSIQUE_2026-11-30.md) distingue les deux montages et rappelle l’incertitude Safari HTTP local.

## Déploiement Internet

Autorisation explicite reçue pour publier 0.35. Déploiement sur Quizcotte après sauvegarde des sources, de l’interface, de la configuration et de SQLite dans work/family35-backup. Redémarrage contrôlé positif, version d’hôte 0.35 annoncée ; nombres de salles/joueurs/sessions/réponses et empreintes des archives strictement conservés au contrôle. Clés et certificats inchangés.

Première recette publique : quiz et trois joueurs à 5 000 points positifs ; la sonde a expiré après 30 secondes d’attente du téléchargement groupé. Cela ne prouve pas une défaillance de l’export : lecture séquentielle des événements par messages bornés, attente de test trop courte. Ajout d’une progression du nombre d’événements lus sous « Collecter les journaux », augmentation du délai d’observation de la sonde à 120 secondes, sans en faire un seuil produit. Interface finale web46/cache v46 publiée avec sauvegarde de web45. La préparation suivante a révélé un manifeste en mémoire encore lié à web45 : redémarrage effectué pour aligner les empreintes, puis recette publique complète relancée. Toute modification du manifeste de préparation exige de redémarrer l’hôte après publication cohérente des fichiers.

Recette finale sur https://jeu.ddns.net positive : trois joueurs Chrome simulés, cinq questions, 5 000 points chacun, recharge et collecte avec fiche correcte. Export groupé terminé en 57 secondes dans cette mesure, sans seuil de performance promis ; progression affichée pendant la lecture. Création d’une deuxième salle avec nouvelle fiche, laboratoire mémorisé puis désactivation (maintenance grisée, export individuel conservé) positives. APK final 0.35/web46 compilé, non installé faute de Pixel disponible. Cette recette ne valide pas Samsung Internet ni Safari HTTP local : ces observations sont attendues lors de l’essai familial.
