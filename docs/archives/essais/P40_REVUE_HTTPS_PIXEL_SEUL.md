# P40 — Revue de faisabilité HTTPS sur Pixel seul

29 novembre 2026. Revue bornée demandée après P39, HTTPS prioritaire et HTTP local accepté en repli. Aucun changement du jeu public, aucune modification du Pixel, aucun achat, certificat ou nouvelle dépendance.

## Conclusion proposée

Aucune voie prise en charge n’a été identifiée pour réunir simultanément : Pixel standard seul, joueurs en navigateur sans réglage DNS ni autorité privée, HTTPS/WSS reconnu et fonctionnement durable sans Internet, y compris après fermeture du navigateur. Cela justifie de passer à une expérience HTTP/ws locale séparée ; ce n’est pas une preuve mathématique d’impossibilité ni une généralisation à tous les systèmes Android.

L’absence de contrôle DNS constatée n’est pas déduite uniquement de notre SDK 35 : la documentation publique actuelle de TetheringRequest.Builder et SoftApConfiguration.Builder a aussi été examinée. Les réglages exposés concernent la configuration du point d’accès, sans réglage DNS identifié. Les déclarations système ou protégées ne constituent pas une solution distribuable à une application ordinaire. Installer un SDK plus récent ne crée pas de permission système.

## Pistes examinées

| Piste | Fait vérifié / limite | Décision pour ce lot |
|---|---|---|
| Certificat public pour l’adresse IP privée du Pixel | Les exigences publiques excluent les adresses IP réservées | Écartée pour confiance publique standard |
| Nom public certifié + DNS existant du hotspot | Réponses en ligne, EREFUSED dans la séquence sans accès amont déclarée ; retour positif après Wi-Fi réactivé (P39) | Ne remplit pas l’autonomie |
| Nom public + résolveur applicatif personnalisé | Pas de réglage public DNS trouvé ; port 53 déjà occupé, seuil de ports privilégiés 1024 sur le Pixel | Aucune voie supportée identifiée ; pas de tentative de prise de contrôle du service système |
| Découverte NSD/mDNS | Les noms hôtes documentés appartiennent à .local ; découverte ne fournit pas un certificat publiquement reconnu pour ce nom | Ne résout pas le parcours HTTPS de confiance |
| Nom public pointant vers une IP privée dans le DNS Internet | Peut nécessiter un résolveur amont et dépend de l’adresse du hotspot ; ne fournit pas la résolution après coupure | Possible piste avec Internet, pas solution commune autonome |
| Cache DNS, longue durée de vie, préouverture du site | Dépend de caches et du cycle de vie du navigateur ; aucune garantie de résolution au retour | Pas un critère de réussite produit |
| Certificat partagé dans toutes les applications, exception navigateur, autorité privée | Change la confiance ou divulgue une clé commune | Hors parcours demandé |
| Autre routeur, DNS manuel joueur, root ou API cachée | Peut résoudre d’autres montages mais viole Pixel seul ou le parcours retenu | Pas un contournement accepté |
| WebRTC chiffré | Autre transport, association et adaptateur Android supplémentaires ; ne fournit pas seul l’interface au joueur jamais préparé | Non choisi pour contourner le problème à ce stade |

Les sources AOSP expliquent un mécanisme, sans prouver que le binaire du Pixel est identique : IpServer construit notamment les paramètres DHCP avec sa propre adresse comme routeur et DNS. La documentation publique TetheringRequest.Builder ne montre que build et setSoftApConfiguration dans la surface consultée. Aucun réglage de DNS hôte n’y apparaît. Les API système ne doivent pas être confondues avec ces API publiques.

## Expérience HTTP locale suivante

Objectif : établir un quiz minimal depuis le Pixel, navigateur joueur à cache froid, uniquement par IP privée, sans Internet et sans autorité ajoutée. Interface et ws doivent venir de l’hôte local ; pas de page publique HTTPS connectée à ws, pas de basculement silencieux depuis Internet.

Le code existant est déjà séparé : verifyResources accepte cache et digest injectables. Le blocage HTTP actuel vient notamment de app.js qui impose isSecureContext, CacheStorage et crypto.subtle. Il ne faut donc pas seulement activer l’écoute HTTP existante et annoncer que le jeu est prêt.

Travaux limités à préparer :

1. Conserver exactement moteur, protocole métier, SQLite, confirmations après commit et dédoublonnage.
2. Ajouter un mode de préparation local explicite, avec stockage de ressources compatible HTTP et vérification SHA-256 indépendante de crypto.subtle. Choisir cette implémentation après contrôle des dépendances et vecteurs de référence ; ne pas supprimer la vérification.
3. Vérifier que les médias préparés sont effectivement lus depuis ce stockage, pas simplement téléchargés puis ignorés ; mesurer la mémoire. Ne pas précharger les corrections.
4. Adapter le diagnostic : pas de promesse de cache PWA/service worker dans ce mode. À la réouverture, l’hôte local doit pouvoir fournir les écrans et réparer la préparation. Un journal local reste soumis aux possibilités réelles du navigateur.
5. D’abord tester sur IP LAN PC (pas localhost, qui bénéficie d’exceptions de sécurité), puis Pixel hôte, Chrome Android et Safari disponibles. Utiliser un profil sans autorité de laboratoire.
6. Contrôler préparation incomplète bloquante, ressource altérée, première inscription sans Internet, trois questions, score, pause, coupure/retour et réouverture. Vérifier les requêtes : aucun tiers ou serveur Internet requis par le jeu. Internet du PC d’administration ne vaut pas preuve d’Internet coupé chez les joueurs.

Aucune validation HTTP complète nouvelle dans cette revue ; ce lot ne modifie pas l’APK ou l’hébergement public. La future fiche terrain doit distinguer ce prototype du mode Internet déjà recetté.

## Sources primaires

- [TetheringRequest.Builder](https://developer.android.com/reference/android/net/TetheringManager.TetheringRequest.Builder) et [SoftApConfiguration.Builder](https://developer.android.com/reference/android/net/wifi/SoftApConfiguration.Builder) : surface publique actuelle consultée.
- [NsdServiceInfo](https://developer.android.com/reference/android/net/nsd/NsdServiceInfo) et [source AOSP NSD](https://android.googlesource.com/platform/packages/modules/Connectivity/+/fbe570b69d473ff786f6a2182a1a63ac3e086eb6/framework-t/src/android/net/nsd/NsdServiceInfo.java) : noms .local et découverte, sans confiance TLS fournie.
- [CA/Browser Forum, exigences actuelles](https://cabforum.org/working-groups/server/baseline-requirements/requirements/) : exclusion des noms internes et IP réservées pour certificats publics.
- [AOSP IpServer, révision examinée](https://android.googlesource.com/platform/packages/modules/Connectivity/+/b873e25ab4/Tethering/src/android/net/ip/IpServer.java) : construction des paramètres DHCP, distincte d’une API accessible à notre application.
- [Contextes sécurisés](https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Secure_Contexts) : restriction des service workers ; source de comportement web, à compléter par recette des navigateurs.

## Niveau de raisonnement

L’examen des contraintes et la décision de repli nécessitaient une revue approfondie. Une fois cette conclusion retenue, un niveau moyen convient pour l’implémentation bornée et les tests ordinaires du prototype HTTP. Remonter si un comportement Android/Safari contredit le modèle ou impose un nouveau choix d’architecture.
