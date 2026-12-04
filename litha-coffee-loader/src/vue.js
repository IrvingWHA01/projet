/**
 * Intégration Vue 3 : composable qui crée la fenêtre et la détruit avec le composant.
 *
 *   const cafe = useCoffeeLoader({ drink: 'cappuccino' })
 *   cafe.show(); cafe.setProgress(50); cafe.complete()
 */
import { onBeforeUnmount } from 'vue'
import { CoffeeLoader } from './index.js'

export function useCoffeeLoader(options) {
  const loader = new CoffeeLoader(options)
  onBeforeUnmount(() => loader.destroy())
  return loader
}

export { CoffeeLoader }
