# Moteur Buzzer

Règles TypeScript pures dans `src/buzzer.ts`, sans import ni dépendance d’exécution. Temps et identités sont injectés. `create`, `apply`, `recover` et `view` définissent séquences, ordre, doublons et projection ; le résultat mémoire ne garantit pas un commit.

Le script autonome compilé par `tooling/buzzer-build.mjs` est chargé à l’identique dans les adaptateurs Node et Android. Il est distinct du moteur quiz pour conserver la compatibilité des parties existantes. Les artefacts et leurs empreintes sont produits dans `artifacts/buzzer`, puis copiés parmi les assets Android.

Le mode Buzzer est intégré aux salles existantes ; l’usage dans les questions de quiz reste à implémenter. Voir [P32](../../docs/archives/essais/P32_BUZZER_INTEGRE.md) pour le parcours, les garanties et les limites des preuves.
