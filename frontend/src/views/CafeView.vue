<script setup>
/** Page de démonstration en ligne du composant du défi Litha Espresso. */
import AtelierCafe from '../components/boutique/AtelierCafe.vue'

const exemple = `import { CoffeeLoader } from 'chronos-litha-coffee-loader'

const cafe = new CoffeeLoader({ drink: 'cappuccino' })

cafe.show()               // durée inconnue
cafe.setProgress(42)      // ou vraie progression, 0–100
cafe.complete()           // le café est prêt

// le plus simple : suivre des promesses
await cafe.track([fetch('/a'), fetch('/b')])`
</script>

<template>
  <section class="shell page">
    <p class="eyebrow">Défi Litha Espresso · Nuit de l’Info 2026</p>
    <h1>Je ne suis pas un robot (ou si ?)</h1>
    <p class="intro">
      Une fenêtre de chargement où l’on regarde son café couler : le verre, vide au départ, se remplit au rythme du chargement.
      Quand tout est chargé, le café est prêt. Le composant est en JavaScript pur, sans dépendance, utilisable avec n’importe quel framework.
    </p>

    <div class="grille">
      <div class="bloc">
        <h2>Essayer</h2>
        <AtelierCafe />
      </div>
      <div class="bloc">
        <h2>Installer</h2>
        <pre><code>npm install chronos-litha-coffee-loader</code></pre>
        <h2>Utiliser</h2>
        <pre><code>{{ exemple }}</code></pre>
        <ul>
          <li>3 boissons : espresso, café allongé, cappuccino</li>
          <li>Couleurs, textes et messages personnalisables, FR / EN</li>
          <li>Fenêtre modale accessible, annonces aux étapes clés, respect de « réduire les animations »</li>
          <li>Son facultatif, coupé par défaut</li>
          <li>Intégrations Vue, React et Angular dans la documentation du paquet</li>
        </ul>
        <p class="retour"><RouterLink to="/museum/salle/boutique">Voir la machine dans la boutique du musée</RouterLink></p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.page { padding-block: clamp(40px, 7vw, 96px); display: grid; gap: 20px; }
.eyebrow { margin: 0; font-size: 13px; font-weight: 600; color: #165c2e; letter-spacing: .06em; text-transform: uppercase; }
h1 { margin: 0; font-size: clamp(34px, 5vw, 60px); line-height: 1.02; letter-spacing: -.035em; font-weight: 650; }
.intro { margin: 0; max-width: 68ch; font-size: 18px; line-height: 1.6; color: #3b3f45; }
.grille { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 380px), 1fr)); gap: clamp(20px, 3vw, 40px); margin-top: 12px; }
.bloc { display: grid; gap: 14px; align-content: start; padding: clamp(20px, 3vw, 32px); background: var(--surface); border: 1px solid var(--trait); }
h2 { margin: 6px 0 0; font-size: 13px; font-weight: 600; letter-spacing: .12em; text-transform: uppercase; color: var(--gris); }
pre { margin: 0; padding: 14px 16px; overflow-x: auto; background: #10201a; color: #e8f1ec; border-radius: 4px; font-size: 13px; line-height: 1.55; }
ul { margin: 0; padding-left: 20px; line-height: 1.7; font-size: 15px; }
.retour a { color: var(--cobalt); font-weight: 600; }
</style>
