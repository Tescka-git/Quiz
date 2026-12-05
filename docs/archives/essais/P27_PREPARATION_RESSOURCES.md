# P27 — Préparation vérifiée et verrou de lancement

28 novembre 2026. Intégration préparée en Android 0.22-experiment, cache d'interface v13. Moteur et base SQLite v4 inchangés. Recette physique Android restante : Pixel non détecté pendant ce lot, aucune installation de 0.22 effectuée.

## Comportement intégré

Après inscription, chaque client vérifie automatiquement les ressources publiques et signale sa préparation. La salle d'attente présente l'état, un bouton de reprise et l'illustration de test. L'animateur voit le nombre de joueurs prêts et l'état par participant. Le bouton de lancement reste désactivé si l'hôte ou un inscrit n'est pas prêt ; l'appel direct au serveur est également refusé.

Le lancement demande une vérification finale identifiée par un nouveau compteur de contrôle. Les clients relisent leur cache et réparent les manques si l'hôte est joignable. Une confirmation d'un ancien contrôle ne débloque pas la session. Lorsque toutes les réponses attendues et les ressources de l'hôte sont valides, le serveur crée la session ; sans validation complète après quinze secondes, la tentative est annulée et une nouvelle tentative reste possible. Ce délai est une garde opérationnelle, pas un objectif de performance.

Le contrôle est lié à la salle, à la révision de ressources et à la connexion authentifiée. Reconnexion ou redémarrage ne conservent pas un ancien état prêt. Plusieurs onglets d'un même joueur représentent une seule identité inscrite ; une connexion prête active satisfait ce joueur. Ce n'est pas une preuve de préparation de chacun de ses onglets.

## Ressources et stockage

- media/preparation.svg : illustration locale 640 × 240, sans correction de question, visible dans la salle d'attente après vérification.
- tooling/prepare-resource-manifest.mjs : génère preparation-manifest.json à partir des neuf fichiers publics (interface, scripts, style, service worker, manifeste PWA, icône et illustration). SHA-256 et taille par fichier ; révision calculée à partir du manifeste de contenu. Aucune bonne réponse ou donnée de joueur.
- preparation.js : refus des manifests invalides, contrôle d'intégrité, téléchargement explicite si absent/invalide, puis relecture de toutes les ressources stockées avant validation. Erreur, annulation, corruption ou perte de stockage empêchent le prêt.
- Cache des ressources kuikuiz-session-resources-<revision>, distinct du cache des écrans kuikuiz-mock-shell-v13. Le service worker fournit l'illustration depuis ce cache et laisse les téléchargements de vérification atteindre le serveur. Les mises à jour d'interface conservent les caches de ressources ; leur politique d'éviction reste à définir.

Le manifeste ne comprend pas connection.json : cette configuration est obtenue auprès de l'hôte et reste traitée par le mécanisme de cache réseau existant. Les textes de questions arrivent par l'état autorisé pendant le jeu ; ce lot n'ajoute pas de médias par question ni de préchargement des corrections.

## Adaptateurs et protocole

Node vérifie les fichiers de l'hôte, expose les ressources par liste blanche et sérialise les messages réseau. Android utilise les mêmes manifeste, vérificateur client et projection de préparation pure, avec lecture des assets et traitement dans son worker existant. Les données de préparation restent hors du moteur. Les réponses et scores gardent leurs transactions et confirmations existantes.

Message prepared : salle, révision, résultat et numéro de contrôle. Le serveur refuse une autre salle, une révision différente ou un ancien numéro. La préparation client est une attestation après contrôle du navigateur : elle ne protège pas contre un client modifié qui ment. Aucun protocole navigateur ne permet de prouver à distance son stockage contre un tel client.

Web Crypto et CacheStorage sont nécessaires. Une origine HTTP privée (par exemple Raspberry en HTTP) ne permet pas de déclarer un joueur prêt. Utiliser une origine sécurisée de laboratoire pour la recette ; ne pas désactiver cette protection pour faire passer le test. Un manifeste d'intégrité ne remplace pas la confiance HTTPS de son fournisseur.

## Vérifications

- Suite Node : 47 tests positifs, dont les 30 joueurs simulés. Cas de préparation : ressource valide puis relue sans réseau, 404/réparation, corruption de même taille, échec/perte de stockage, annulation et manifeste invalide ; refus du lancement direct, contrôle salle/version et invalidation après reconnexion ; ressource hôte absente puis réparée ; confirmation de l'ancien contrôle refusée.
- Parcours Chrome intégré : image volontairement en 404, bouton bloqué et commande directe refusée, réparation ; suppression de l'image après prêt et tentative de lancement : revalidation détecte le manque, partie non commencée, réparation puis démarrage et trois questions à 3 000 points. Pause/reprise, recharge, reconnexion, changement de salle et podium conservés.
- Sonde isolée Chrome avec vrai CacheStorage/Web Crypto : corruption et absence refusées, réparation, décodage de l'image 640 × 240 hors réseau et suppression hors réseau détectée.
- Cache d'interface hors ligne, fermeture complète du navigateur et cycle de mise à jour contrôlés sur PC. Conservation du cache de ressources vérifiée lors de la mise à jour.
- Android 0.22 assembleDebug réussi ; même empreinte moteur 0bf772f90d20bb846f8b00981a52a5817bb477ffa08fe08a3de84758b3390f10. Compilation distincte d'une recette sur téléphone.

Les clients simulés des tests réseau déclarent leur préparation à partir du manifeste reçu pour éprouver le protocole ; seuls les tests navigateur valident le téléchargement et le CacheStorage.

## Commandes

- npm run prepare:resources : régénérer le manifeste après modification des ressources.
- npm test : suite Node et génération du manifeste.
- npm run test:mock:browser : parcours intégré.
- node tooling/test-preparation-browser.mjs : contrôle isolé du vrai cache.
- npm run test:mock:offline et npm run test:mock:offline-lifecycle : disponibilité des écrans et mise à jour.
- npm run prepare:mock-android puis compilation Gradle : ressources communes pour APK.

Les scripts de développement et de préparation APK régénèrent le manifeste. Ne pas modifier un fichier public sans le régénérer : le contrôle doit alors refuser sa divergence.

## Recette et travaux restants

Installer 0.22, fermer les anciens onglets pour activer le cache v13, créer une salle et contrôler les états prêts, l'illustration, une reconnexion en salle d'attente et le lancement sur Pixel/Redmi Chrome puis Firefox. Tester ensuite une vraie coupure des accès Internet avec Wi-Fi local conservé ; aucun nouveau résultat physique hors Internet établi par ce lot.

L'exclusion d'un inscrit avant lancement, prévue fonctionnellement, n'est pas encore ajoutée à l'interface. Continuer sur de vrais médias de question, mesurer les volumes et quotas/évictions et définir la reprise lors d'une perte de ressource en cours de jeu. Le verrou ne fige pas le cache du navigateur après démarrage. Premier accès sans Internet sans autorité de laboratoire, DNS automatique et confiance publique restent des expériences séparées.

## Première recette physique 0.22 — 28 novembre

L’utilisateur confirme la bonne version sur Pixel/Redmi Chrome et les états prêts en salle d’attente. Après la manipulation demandée (rechargement Redmi, reprise de la salle puis lancement sur Pixel), entrée dans le jeu positive et réponse Mars acceptée. Ce retour valide le premier parcours de préparation et lancement ; ni parcours complet, ni coupure Internet, ni incident de téléchargement sur téléphone encore validés dans cette recette.

Retour ergonomique : conserver la préparation automatique après inscription, mais rendre sa progression visible (ressources traitées/total, puis état prêt) ; bouton de reprise après erreur. Amélioration proposée, pas encore implémentée.

### Parcours complet Chrome confirmé

L’utilisateur confirme les deux questions suivantes (Pacifique, Six), le score de 3 000 points et l’affichage automatique du podium sur Redmi après lancement depuis Pixel. Parcours complet 0.22 positif sur Chrome avec préparation activée. Source : recette manuelle, sans nouvelle preuve d’isolement Internet. Les tests de défaut de ressource restent automatisés sur PC ; recette Firefox 0.22 et affichage d’une progression détaillée restent à faire.

### Parcours complet Firefox confirmé — 28 novembre

Après vérification de la version et de l’état prêt, l’utilisateur confirme le parcours complet Firefox Redmi avec Chrome animateur sur Pixel : lancement, réponses Mars/Pacifique/Six, 3 000 points et basculement automatique vers le podium. Résultat manuel positif en 0.22. Version exacte Firefox non relevée à nouveau ; ne pas extrapoler aux autres appareils ni à une coupure Internet non réalisée dans cet essai.
