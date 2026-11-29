# P32 — Mode Buzzer intégré aux salles

29 novembre 2026 — préparation 0.28-experiment, cache v19.

## Périmètre

Le mode **Buzzer** utilise l’accueil, les codes, les identités, la préparation, la présence et les journaux des salles existantes. À la création, l’animateur choisit « Quiz » ou « Buzzer » ; le participant rejoint avec le même formulaire. Le panneau principal s’appelle Buzzer et les participants restent accessibles à l’animateur. Il n’y a pas de classement de scores dans ce mode.

L’intégration du buzzer comme modalité de réponse d’une question de quiz reste un lot suivant : pas encore de correction orale, de points, d’exclusion après erreur, de suspension des médias ou de signal sonore. Les règles de ces fonctions restent celles des spécifications. L’interface n’utilise pas le mot « autonome ».

## Première séquence

1. Tous les inscrits et l’animateur préparent les ressources. Le premier armement utilise la revalidation avant lancement ; une commande directe de réarmement ne peut pas contourner cette étape.
2. L’animateur arme le buzzer. L’effectif est figé ; les nouveaux joueurs ne rejoignent plus, les inscrits peuvent se reconnecter.
3. Le premier buzz accepté par l’hôte désigne le premier joueur. Les suivants sont recueillis pendant **1 500 ms** à partir de ce buzz, dans l’ordre de traitement sérialisé par l’hôte. À l’instant exact de fin, un nouveau buzz est refusé. Ce réglage expérimental borne la collecte ; il n’est ni un objectif de latence ni une preuve d’égalité des réseaux.
4. La séquence se ferme à l’échéance de collecte ou sur action « Fermer la séquence ». Elle n’a pas de limite avant le premier buzz. **Aucun réarmement automatique.**
5. L’animateur réarme pour vider l’ordre courant et ouvrir une nouvelle séquence. Ce premier lot conserve seulement l’état courant, pas l’historique durable de toutes les séquences.

Le joueur voit le premier et sa propre position ; seul l’animateur reçoit la liste ordonnée des buzz et les écarts observés côté hôte. Ces écarts ne sont pas des mesures de latence réseau ni des heures de pression physique sur le bouton.

## Architecture et durabilité

`packages/buzzer/src/buzzer.ts` est un moteur TypeScript pur distinct du moteur quiz. Il n’a aucune dépendance d’exécution ; temps, effectif et identité lui sont fournis. Le build contrôle imports, références globales, dépendances résolues et manifeste du paquet, puis vérifie le script émis. Le même artefact est chargé dans la VM Node et AndroidX JavaScriptEngine. Les adaptateurs ne réécrivent pas les règles.

L’empreinte du moteur quiz reste `0bf772f90d20bb846f8b00981a52a5817bb477ffa08fe08a3de84758b3390f10`. Une table additive `mock_buzzer` conserve état et empreinte du moteur buzzer, sans réinterpréter les anciennes salles. La présence d’une ligne distingue le mode Buzzer ; une ancienne salle sans ligne reste un quiz. Aucun effacement des bases, changement de certificat ou nouvelle infrastructure.

Un buzz comporte numéro de séquence et identifiant de soumission ; l’identité authentifiée fournit le joueur. Un seul buzz par joueur et par séquence. Une retransmission identique retrouve son résultat, même après clôture ; un conflit d’identifiant est refusé. Les messages d’une séquence précédente ne peuvent pas alimenter la suivante. Une réponse `buzz-result` confirmée suit le commit SQLite ; une erreur transactionnelle ne produit pas de confirmation. Le navigateur propose un renvoi explicite avec le même identifiant si l’accusé manque, sans rejouer automatiquement un buzz à la reconnexion.

Après redémarrage de l’hôte, ordre et buzz déjà enregistrés sont conservés, mais une séquence active est fermée. L’animateur doit réarmer : une nouvelle origine d’horloge ne prolonge pas une collecte interrompue. L’arrêt avant le premier armement garde la salle d’attente et exige à nouveau la préparation.

Les événements et numéros de séquence sont intégrés au journal existant. Collecte laboratoire refusée pendant armement/collecte active ; possible en attente ou après fermeture. Elle reste en mémoire selon P29/P31.

## Vérifications et recette

Tests purs : immutabilité, ordre à temps identique, doublons, conflits, frontière de collecte, réarmement, ancienne séquence, reprise et même scénario dans deux contextes indépendants.

Tests réseau Node : salle commune, préparation et droits, ordre, refus des joueurs tardifs, reconnexion, rollback SQLite puis renvoi, récupération fermée après redémarrage. Le parcours navigateur PC utilise deux profils joueurs mobiles : même accueil, deux buzz rapprochés, absence de classement, bouton tactile visible, réarmement manuel et recharge conservant le buzz. Le quiz standard reste couvert séparément.

Recette physique restante : Pixel hôte/animateur et Redmi joueur, puis iPhone joueur si disponible. Créer une salle Buzzer, rejoindre, préparer, armer, buzzer, constater le premier et l’ordre, réarmer ; couper/reprendre le Wi-Fi et vérifier l’absence de doublon. Tester séparément plusieurs téléphones, redémarrage natif et fonctionnement sans Internet. Une compilation Android ou un navigateur PC ne valide pas ces scénarios.

## Commandes utiles

- `npm.cmd run build:buzzer` : compilation et contrôles du module.
- `npm.cmd test` : tests existants et nouveaux tests moteur/réseau.
- `npm.cmd run test:buzzer:browser` : parcours navigateur spécifique.
- `npm.cmd run prepare:mock-android` puis compilation Gradle : inclut l’artefact buzzer et ses empreintes.

Les artefacts restent dans les dossiers ignorés. Modifier le TypeScript et les sources canoniques, puis régénérer ; ne pas éditer le script compilé pour adapter Android.

## Résultats du 29 novembre

73 tests automatiques réussis. Parcours navigateur du quiz et du buzzer positifs, cache hors ligne v19 et cycle de mise à jour positifs ; APK 0.28 compilé et installé sur le Pixel avec données conservées. Empreinte du moteur buzzer compilé : `5379ec574b21f31b46378735c1b6eeadc4b8886b8d237a0b93b5a501412baaea`. Le chargement Android vérifie cette empreinte avant exécution.

Après démarrage HTTPS/WSS par l’utilisateur, `node tooling/test-live-buzzer.mjs` réussit contre le Pixel à l’adresse habituelle : premier armement contrôlé, droits, deux buzz enregistrés dans l’ordre Sonde A puis Sonde B, doublon, reconnexion avec position conservée, clôture/réarmement et refus d’ancienne séquence. Clients Node de sonde, déclaration de prêt synthétique : ce résultat valide le chemin natif et le transport de laboratoire, pas le cache ni le toucher sur Redmi/iPhone. La salle de sonde est laissée fermée ; créer une nouvelle salle pour la recette. Aucun arrêt forcé ni coupure Internet dans cet essai.

Une exécution des tests de charge quiz en parallèle d’une compilation a dépassé le délai d’attente de 2 secondes du harnais ; l’exécution suivante complète réussit avec le même délai. Les 90 réponses de cette exécution sont confirmées sans perte/doublon. Garder ce contexte de charge machine distinct des mesures de performance produit ; ne pas convertir le délai du test en objectif pour les téléphones.

## Première recette tactile Pixel/Redmi — 29 novembre

L’utilisateur confirme la salle prête, puis le premier armement : bouton BUZZ actif sur Redmi, pseudo premier côté Pixel, indication « Buzz enregistré » et bouton désactivé côté joueur. Il confirme ensuite le réarmement manuel, l’effacement de l’ordre précédent, le bouton de nouveau actif et un nouveau buzz apparaissant une seule fois en première position. Résultat manuel positif en 0.28 ; navigateur/version non relevés dans ces confirmations. Reconnexion physique, plusieurs joueurs buzzant ensemble, redémarrage et absence d’Internet restent des essais distincts à effectuer.

L’utilisateur confirme ensuite le résultat attendu après la consigne de couper le Wi-Fi du Redmi pendant environ dix secondes puis de revenir sur le même réseau, sans recharge ni réarmement : statut connecté, buzz enregistré et position conservés, une seule entrée côté Pixel. Reconnexion physique positive dans ce scénario ; délai de reprise non mesuré. Les buzz rapprochés de plusieurs téléphones, le redémarrage natif et le fonctionnement sans Internet restent à tester séparément.
