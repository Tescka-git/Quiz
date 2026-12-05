# P46 — Rinçage global des journaux des clients

30 novembre 2026, clarification utilisateur après le contrôle de l’archive de 20 h 14. Version préparée : 0.37/web48.

Le nettoyage doit permettre de repartir avec des journaux locaux vides après une collecte, y compris les traces générales et celles des anciennes parties. La portée client limitée au roomId de P45 est donc remplacée par une portée globale à l’origine du navigateur concerné.

## Comportement

- Bouton « Effacer tous les journaux des appareils connectés », avec confirmation mentionnant explicitement tous les chargements et toutes les parties. Chaque client efface sa mémoire et les journaux locaux conservés sur cette adresse. La notification aux autres onglets de même origine reste en place.
- Accusés par animateur/joueur, absents non confirmés. Un refus de stockage ne produit pas de faux accusé. Les autres navigateurs ou origines du même téléphone restent hors d’accès.
- Les collectes déjà reçues, exports téléchargés et archives restent disponibles. Le journal serveur courant est vidé, sans accès aux journaux des autres salles. Réponses, scores, accès, préférences et caches sont conservés.
- Le journal affiche le nombre total d’événements conservés. De nouvelles actions produisent ensuite de nouveaux événements ; ouvrir le journal ajoute notamment journal.opened. Un retour à un événement après réouverture ne signifie pas que les anciens journaux sont revenus.

## Compatibilité

Le protocole annonce cleanupScope et porte scope=all-local dans la demande, la notification et l’accusé. Une interface 0.36 ne sait effacer que la partie courante ; son accusé sans portée globale est refusé pour une demande globale et l’animateur voit « mise à jour requise ». Un ancien hôte sans cette capacité ne doit pas proposer le nouveau bouton actif. Les anciennes commandes limitées à la salle restent comprises pour la transition.

Le moteur métier est inchangé. Adaptations limitées au protocole de diagnostic et aux interfaces Node/Android communes.

## Vérification

Test navigateur sur salle synthétique : traces de la partie, d’une autre partie et événements généraux supprimés sur les clients ; copie collectée encore exportable, accès conservés. Test de compatibilité : ancien accusé non annoncé comme réussi, nouvel accusé explicite accepté. 92 tests automatisés réussis, contrôle navigateur des traces générales et d’autres parties positif, migration vers v48 positive et APK 0.37 compilé.

La correction préparée en 0.37 est diffusée avec la version regroupée 0.38 de P47, sans publication intermédiaire de 0.37. Installation Android encore distincte des vérifications. Aucune commande d’effacement n’est exécutée sur les journaux réels de l’utilisateur pendant ces tests.
