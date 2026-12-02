# Kuikuiz

Prototype de quiz multijoueur : navigateur animateur/joueur, serveur Node.js ou hôte Android, moteur TypeScript partagé et réponses conservées dans SQLite.

Deux parcours existent : serveur Internet HTTPS/WSS et hébergement Android local HTTP/ws. La préparation des ressources ne remplace pas l’accès à l’hôte pendant le jeu. iOS est aussi une cible pour participer, animer et héberger ; son hébergement local reste à étudier.

L’[état des lieux](docs/ETAT_DES_LIEUX.md) indique les versions réellement installées, les essais validés et le reste à faire. Le [README historique](docs/archives/README_HISTORIQUE_2026-12-02.md) conserve les étapes anciennes.

## Démarrer sur PC

Avec Node.js 24 ou supérieur, depuis la racine du dépôt :

~~~powershell
npm.cmd ci
npm.cmd test
npm.cmd run dev:mock
~~~

Ouvrir http://localhost:4180. Cette commande démarre le serveur de développement PC ; elle ne déploie rien sur la Raspberry et ne démarre pas le point d’accès du téléphone.

## Se repérer

| Dossier | Emploi |
|---|---|
| [apps/](apps/) | Serveur Node et interfaces web ; « mock » désigne le prototype jouable |
| [packages/](packages/) | Moteurs et protocole partagés |
| [tests/](tests/) | Vérifications automatisées et scénarios nécessaires à la reproductibilité |
| [tooling/](tooling/README.md) | Construction, serveurs, essais et analyse des journaux |
| [tooling/experiments/](tooling/experiments/README.md) | Anciennes sondes ponctuelles DNS/permissions |
| [experiments/](experiments/README.md) | Hôte Android actif et autres supports de faisabilité ; dossier partiellement indispensable au fonctionnement actuel |
| [docs/experiments/](docs/experiments/README.md) | Rapports et preuves des essais |
| [docs/archives/](docs/archives/) | Documents historiques conservés |

Les dossiers ignorés .tools/, artifacts/ et les répertoires de compilation ne sont pas des sources canoniques. Ils peuvent cependant contenir des SDK, clés, bases, sauvegardes et preuves : ne pas les vider globalement.

## Documentation utile

- [Guide de lecture du code](docs/LIRE_LE_CODE.md).
- [Spécifications](docs/SPECIFICATIONS.md), [architecture](docs/ARCHITECTURE.md) et [questions ouvertes](docs/QUESTIONS_OUVERTES.md).
- [Fiche d’essai terrain](docs/FICHE_ESSAI_MULTI_TELEPHONES.md) et [compatibilité des navigateurs](docs/experiments/CHECKLIST_NAVIGATEURS.md).
- [Comprendre Gradle](<docs/pour l'humain/COMPRENDRE_GRADLE.md>) et [schémas commentés](<docs/pour l'humain/SCHEMAS_ARCHITECTURE.md>).
- [Instructions de travail](AGENTS.md).

Kuikuiz reste un prototype ; le nom du produit est provisoire. Les tests PC ne remplacent pas les essais sur téléphones physiques.