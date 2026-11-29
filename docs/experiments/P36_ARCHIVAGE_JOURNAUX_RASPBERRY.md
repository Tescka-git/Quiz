# P36 — Archivage privé des collectes sur la Raspberry

29 novembre 2026. À la demande de l’utilisateur, ajouter à l’export téléchargé un enregistrement direct sur la Raspberry, sans transfert manuel du JSON.

## Fonctionnement

Ajustement web36 demandé et déployé : bouton et messages d’enregistrement libellés « sur le serveur » au lieu de « sur la Raspberry ». Champ facultatif Appareil sur sa propre ligne, largeur limitée au dialogue ; rendu contrôlé à 320 et 390 px sans débordement. Migration de cache vers v36 positive. Pas de réorganisation complète du menu dans ce correctif.

Après collecte, l’animateur utilise « Enregistrer la collecte sur la Raspberry » dans Diagnostic → Journal / exporter. Le navigateur transmet son journal filtré ; le serveur reconstruit le groupe à partir de sa collecte courante, de la fiche, du journal serveur figé et des participants reçus. Il ne fait pas confiance à un fichier de participants fourni par le navigateur. Aucune nouvelle collecte implicite ; les participants absents restent indiqués. Le message final donne le nom de fichier et le nombre de journaux participants reçus.

La route POST /api/collections/archive exige l’origine attendue, l’accès secret animateur et la salle correspondante, une collecte active autorisée et le bon identifiant de collecte. Jeton dans l’en-tête Authorization, jamais dans l’URL, le fichier ou la réponse. Nouveau filtrage du journal animateur côté serveur. Un joueur ne peut pas écrire une archive avec son jeton.

Configuration optionnelle archiveDirectory de l’adaptateur Node. Sur Quizcotte, dossier activé : /home/quiz/kuikuiz-lab/p34-public-https/session-logs. Hors des routes statiques, sans liste ou téléchargement public ; dossier créé en 0700, fichiers en 0600. Consultation ultérieure par SSH par l’utilisateur ou l’agent autorisé. Aucun mécanisme d’archivage Android ajouté par ce lot ; le bouton est masqué si l’hôte n’annonce pas cette capacité.

## Écriture et limites

Noms générés côté serveur collection-<empreinte>.json, aucun chemin choisi par le client. Écritures sérialisées, création exclusive, synchronisation du fichier puis du dossier Linux avant succès. Renvoi identique dédoublonné après vérification du contenu existant ; fichier partiel signalé sans faux accusé ni écrasement. Erreur d’écriture ou quota : échec explicite, export téléchargé toujours disponible.

Bornes opérationnelles d’essai : requête animateur 160 Kio, journal animateur filtré 128 Kio, archive 5 Mio, cent fichiers et 64 Mio dans le dossier. Pas de purge automatique. Les journaux peuvent contenir pseudos et contexte appareil ; répertoire privé, accès SSH seulement. Ce stockage ne remplace pas les transactions des réponses. Les archives confirmées subsistent au redémarrage ; les collectes non archivées restent en mémoire et sont perdues à l’arrêt.

## Vérifications et recette

Tests de route : refus joueur et mauvaise origine, collecte périmée, corps trop grand, filtrage, écriture JSON, conservation des runId, transfert reçu et renvoi identique sans doublon. Tests du stockage : taille maximale, quota, fichier partiel et destination non inscriptible sans faux succès. 81 tests réussis ; parcours navigateur complet positif, avec collecte de deux participants et vérification du fichier enregistré via le bouton ; migration depuis v20 vers v32 positive. Une première exécution navigateur a été perturbée par la régénération du manifeste pendant le contrôle ; exécution avec ressources stables positive. Déploiement réalisé avec sauvegarde des sources et de la configuration ; dossier distant vérifié en 0700 et capacité annoncée par le site public. Recette physique de l’archivage restante.

Après installation web32/cache v32, réactiver la collecte dans la salle et la demander de nouveau (le redémarrage du serveur vide la collecte mémoire précédente), attendre les réceptions, puis archiver. Vérifier le fichier sur la Raspberry sans en publier le contenu ; l’analyse des journaux fera l’objet de la suite de l’essai.

## Recette physique et relecture — 29 novembre 2026

Après confirmation utilisateur, vérification SSH : une archive collection-1ab07363c22061dc2d0226e5.json, 12 185 octets, permissions 0600, schéma 2. Un participant attendu et un reçu : iPhone, onze événements, journal non tronqué, interface web31. Animateur web32 : dix-neuf événements ; journal serveur : deux événements. Un événement connection.closed est présent ; ce comptage ne suffit pas à lui attribuer une cause. Aucun champ de clé token, password, authorization, privateKey, correctOption ou option détecté lors du contrôle récursif.

Écriture et relecture d’une collecte réelle confirmées. Cette archive couvre la salle à un joueur, pas les anciens essais à trois joueurs ni une campagne multi-téléphones. Mettre à jour les participants avant la campagne pour faciliter la comparaison des versions ; collecte d’un client web31 compatible observée ici. Endurance et récupération après redémarrage matériel non encore recettées pour cet archivage.
