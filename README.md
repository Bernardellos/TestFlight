# TestFlight

Nano 5 Test

Petit simulateur de vol de chasse WW2 low-poly en JavaScript (three.js), pensée pour tourner sur des PC modestes : pas de build, pas de dépendance locale, three.js chargé depuis un CDN, ombres désactivées, pixel ratio plafonné.

## Version standalone (double-clic, sans serveur)

`testflight-standalone.html` est une version auto-contenue : tout le JavaScript est inliné dans le fichier, seul three.js est chargé depuis le CDN. Un simple double-clic dessus dans ton navigateur suffit (connexion internet requise).

Pour la régénérer après modification du code source :

```bash
npm run build:standalone
```

## Lancer le simulateur

Les modules ES ont besoin d'un serveur HTTP local (l'ouverture en `file://` ne fonctionne pas de manière fiable) :

```bash
python3 -m http.server 8000
# puis ouvrir http://localhost:8000
```

ou avec Node :

```bash
npx serve .
```

Une connexion internet est nécessaire au premier chargement pour récupérer three.js via jsDelivr.

## Commandes

| Touche | Action |
| --- | --- |
| W / S ou flèches haut / bas | Piquer / cabrer |
| A / D ou flèches gauche / droite | Rouler à gauche / droite |
| Q / E | Palonnier gauche / droite |
| Maj / Ctrl | Gaz plus / moins |
| R | Réinitialiser en vol |
| H | Masquer / afficher l'aide |

L'avion démarre **déjà en l'air** (pas de phase de décollage). Le variometer indique la vitesse verticale.

## Vérifications

```bash
npm run check   # syntaxe de tous les modules
npm test        # tests unitaires du modèle de vol (Node, sans navigateur)
```

## Limites de la v0.1

- Physique arcade simplifiée : pas de boucles, pas de vol inversé géré, décrochage basique
- Le décollage/atterrissage et le train rentrant ne sont pas modélisés
- Pas de son, pas d'ennemis, pas de multijoueur
- Collision uniquement avec le relief (pas d'objets ni d'arbres)
