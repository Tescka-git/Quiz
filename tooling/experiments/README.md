# Sondes ponctuelles conservées

Ces outils ont été regroupés le 2 décembre 2026 pour dégager le dossier principal. Les lancer depuis la racine du dépôt, après lecture du rapport associé. Leurs conditions historiques n’ont pas été transformées en configurations universelles.

| Script | Usage et réserve |
|---|---|
| `audit-android-hotspot.mjs` | Audit du SDK public **35** pour P39 ; le SDK 36 actuel est étudié séparément dans P52. Ne pas interpréter ce rapport comme l’inventaire des API récentes |
| `probe-hotspot-dns.mjs` | Requête DNS explicite vers une adresse choisie, sans modifier la configuration réseau |
| `probe-rpi-dns.mjs` | Ancien montage DNS Raspberry à `192.168.1.34:53535`, P26 ; réseau et service de laboratoire requis |
| `probe-local-context.mjs` | Sonde PC HTTP/ws isolée, P25 ; nécessite une IPv4 réellement présente sur le PC |
| `probe-local-permission.mjs` | Simulation des permissions par Chrome/CDP et TLS de laboratoire, P25 ; import du serveur Diagnostic et chemins des certificats ajustés après déplacement |

Exemple : `node tooling/experiments/probe-hotspot-dns.mjs --server=ADRESSE_DNS --name=jeu.ddns.net`.

Les résultats sont écrits dans `artifacts/`, ignoré par Git. Ne pas relancer une ancienne sonde en supposant qu’elle doit réussir dans le montage actuel. Le déplacement ne change ni les politiques de sécurité ni les magasins de confiance.
