# chronos-litha-coffee-loader

Fenêtre de chargement **« machine à café »** aux couleurs de **Litha Espresso** : pendant que votre site charge,
une machine verse un café et le verre se remplit au rythme de la progression. Quand le chargement est fini,
le café est prêt et la fenêtre peut être fermée.

- JavaScript pur, **aucune dépendance**, ~6 ko gzip, rien à télécharger (dessin SVG, son généré).
- Fonctionne avec **n’importe quel framework** (exemples React, Vue, Angular ci-dessous).
- **Deux modes** : vraie progression (0–100 %) ou durée inconnue (le verre se remplit doucement sans déborder).
- **Accessible** : vraie fenêtre modale (`<dialog>`), focus géré, barre `role="progressbar"`,
  annonces vocales seulement aux étapes clés, contrastes AA, respect de `prefers-reduced-motion`.
- **Responsive**, du téléphone au grand écran.
- Bonus : 3 boissons (espresso, café allongé, cappuccino), vapeur, mousse, grains de café, messages humoristiques,
  couleurs et textes personnalisables, son facultatif (**coupé par défaut**), FR / EN.

Démo en ligne : https://projet-7kxi.vercel.app/cafe (et la « Pause café » dans la boutique du musée CHRONOS : https://projet-7kxi.vercel.app/museum/salle/boutique).

Code source : https://github.com/IrvingWHA01/projet/tree/main/litha-coffee-loader

## Installation

```bash
npm install chronos-litha-coffee-loader
```

Ou sans outil de build :

```html
<script type="module">
  import { CoffeeLoader } from 'https://esm.sh/chronos-litha-coffee-loader'
</script>
```

## Utilisation

```js
import { CoffeeLoader } from 'chronos-litha-coffee-loader'

const cafe = new CoffeeLoader({ drink: 'cappuccino' })

// 1. Durée inconnue
cafe.show()
await fetch('/api/lourde')
cafe.complete()              // le verre finit de se remplir → « Votre café est prêt ! »

// 2. Vraie progression
cafe.show({ progress: 0 })
cafe.setProgress(42)         // 0–100 ou 0–1
cafe.complete()

// 3. Le plus simple : suivre des promesses
await cafe.track([charger('a.json'), charger('b.json'), charger('c.json')])
```

### API

| Méthode | Rôle |
| --- | --- |
| `show({ progress?, drink? })` | Ouvre la fenêtre. Sans `progress` : mode indéterminé. |
| `setProgress(v)` | Vraie progression, `0–1` ou `0–100`. Ne recule jamais. |
| `setIndeterminate()` | Repasse en durée inconnue, sans saut visuel. |
| `complete()` | Fin du chargement : le café est prêt, le bouton « Déguster » prend le focus. |
| `hide()` | Ferme la fenêtre. |
| `destroy()` | Retire tout du DOM. |
| `track(promesse \| promesses[])` | Affiche, avance à chaque promesse, puis `complete()`. |
| `setMessage(texte)` / `setDrink(nom)` | Message fixe / boisson suivante. |

Évènements (`addEventListener`) : `open`, `progress`, `complete`, `close`, `cancel`, `error`.

### Options

| Option | Défaut | Description |
| --- | --- | --- |
| `drink` | `'espresso'` | `'espresso'`, `'allonge'` ou `'cappuccino'` |
| `locale` | `'fr'` | `'fr'` ou `'en'` |
| `title`, `readyText`, `buttonText` | textes FR | Textes de la fenêtre |
| `messages` | messages drôles | Tableau de phrases qui défilent |
| `messageInterval` | `3200` | ms entre deux messages |
| `colors` | Litha | `{ primary, mint, cream, accent, dark, body, background, text, coffee, milk }` |
| `sound` | `false` | Son d’écoulement (Web Audio) |
| `soundToggle` | `true` | Affiche le bouton « Son » |
| `dismissible` | `false` | Autorise Échap / « Annuler » pendant le chargement |
| `autoClose` | `0` | Ferme seul N ms après « prêt » (0 = le visiteur décide) |
| `reducedMotion` | `'auto'` | `'auto'` (préférence système), `'always'`, `'never'` |
| `container` | `document.body` | Où insérer la fenêtre |
| `onComplete`, `onClose`, `onCancel` | — | Fonctions de rappel |

### Personnalisation

```js
new CoffeeLoader({
  drink: 'allonge',
  colors: { primary: '#7a2e12', coffee: '#2a160b' },
  messages: ['On réveille le serveur…', 'Encore une gorgée de patience.'],
  readyText: 'C’est servi !'
})
```

Toutes les classes CSS commencent par `lcl-` ; les couleurs sont des variables `--lcl-*` sur `.lcl-dialog`.

## Frameworks

**Vue 3**

```js
import { useCoffeeLoader } from 'chronos-litha-coffee-loader/vue'
const cafe = useCoffeeLoader({ drink: 'cappuccino' })   // détruit avec le composant
```

**React**

```jsx
import { useEffect, useRef } from 'react'
import { CoffeeLoader } from 'chronos-litha-coffee-loader'

function useCoffeeLoader(options) {
  const ref = useRef(null)
  useEffect(() => { ref.current = new CoffeeLoader(options); return () => ref.current.destroy() }, [])
  return ref
}
// const cafe = useCoffeeLoader(); cafe.current.track(fetch('/api'))
```

**Angular**

```ts
import { Injectable, OnDestroy } from '@angular/core'
import { CoffeeLoader } from 'chronos-litha-coffee-loader'

@Injectable({ providedIn: 'root' })
export class CafeService implements OnDestroy {
  readonly loader = new CoffeeLoader({ locale: 'fr' })
  ngOnDestroy() { this.loader.destroy() }
}
```

Rien n’est créé dans le DOM avant `show()` : l’import est sans risque en rendu serveur (Nuxt, Next, Angular Universal).

## Accessibilité

- `<dialog>` modal natif : le focus reste dans la fenêtre et revient où il était à la fermeture.
- Échap ne ferme pas pendant le chargement (sauf `dismissible: true`), mais toujours une fois le café prêt.
- Barre `role="progressbar"` : `aria-valuenow` en vraie progression, `aria-valuetext` en mode indéterminé.
- Le lecteur d’écran annonce 25 %, 50 %, 75 % et « prêt », pas chaque pourcent ni les blagues.
- `prefers-reduced-motion` : pas d’écoulement animé ni de vapeur, le niveau change sans transition.

## Tests

```bash
npm test
```

## Licence

MIT – Équipe CHRONOS, Nuit de l’Info 2026. « Litha Espresso » est la marque du partenaire du défi ;
le dessin de la machine est original.
