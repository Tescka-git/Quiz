# P48 — Guide familial HTML et accès animateur

**Suivi du 2 décembre :** le protocole familial est désormais [archivé](../archives/ESSAI_FAMILLE_MUSIQUE_2026-11-30.md). Le guide actif est recentré sur les essais terrain dans [P54](P54_ARCHIVAGE_GUIDE_FAMILIAL.md) ; les paragraphes ci-dessous décrivent la version historique 0.39.

30 novembre 2026, demande de publication du guide de l’essai sur la Raspberry.

0.39/web50 ajoute https://jeu.ddns.net/guide-famille et un lien à la création de partie, ainsi que dans Diagnostic côté animateur. Le lien ouvre un autre onglet et vise le serveur Internet, y compris depuis l’interface Android locale : il nécessite alors un accès Internet. Le guide est facultatif et n’est pas une ressource requise pour préparer ou jouer le quiz.

Le générateur tooling/build-family-guide.mjs lit ESSAI_FAMILLE_MUSIQUE.md et inclut la fiche terrain détaillée dans une section repliable. HTML échappé, liens relatifs non publiés rendus comme texte, feuille CSS locale, aucun script ou service externe. La préparation du manifeste régénère le document pour conserver une référence Markdown unique ; le HTML du guide et sa feuille CSS ne font pas partie des ressources obligatoires du jeu.

Vérifications : lecture Chrome à 390×844 sans débordement horizontal, contenu des deux séries présent, fiche détaillée incluse, liens Markdown inaccessibles retirés, liens animateur présents et masqués côté joueur. Migration du cache vers v50 positive ; APK 0.39 compilé, non installé faute de téléphone disponible.

Publication explicitement demandée : sauvegarde sources/configuration/SQLite dans work/guide39-backup, redémarrage pour aligner le manifeste, version publique 0.39 et conservation des données/archives vérifiées. Vérification du guide public et de ses liens positive. Aucun journal réel effacé ni changement de clé/certificat.
