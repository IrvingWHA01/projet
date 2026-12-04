<script setup>
/**
 * Défi Litha Espresso : commandes pour lancer la fenêtre de chargement « machine à café ».
 * Le composant lui-même vient du paquet npm `chronos-litha-coffee-loader` (JS pur, sans framework).
 * En « vrai chargement », le verre se remplit au rythme des photos HD de la boutique réellement téléchargées.
 */
import { onBeforeUnmount, ref } from 'vue'
import { Coffee } from 'lucide-vue-next'
import { CoffeeLoader } from 'chronos-litha-coffee-loader'
import { chargerTout, image } from '../../boutique/catalogue'

const boissons = [
  { id: 'espresso', nom: 'Espresso' },
  { id: 'allonge', nom: 'Café allongé' },
  { id: 'cappuccino', nom: 'Cappuccino' }
]
const boisson = ref('espresso')
const mode = ref('reel')
const son = ref(false)
const occupe = ref(false)
const bilan = ref('')

let loader = null
onBeforeUnmount(() => loader?.destroy())

/** Charge une image ; une erreur compte aussi comme « terminée » pour ne pas bloquer le café. */
const charger = url => new Promise(fin => { const i = new Image(); i.onload = i.onerror = fin; i.src = url })

async function preparer() {
  if (occupe.value) return
  occupe.value = true
  bilan.value = ''
  loader?.destroy()
  loader = new CoffeeLoader({ drink: boisson.value, sound: son.value, dismissible: true })
  const nom = boissons.find(b => b.id === boisson.value).nom.toLowerCase()
  loader.addEventListener('close', () => { occupe.value = false })
  loader.addEventListener('cancel', () => { bilan.value = `Préparation annulée : votre ${nom} attendra.` })

  if (mode.value === 'reel') {
    loader.show({ progress: 0 })
    const debut = performance.now()
    let urls = []
    try {
      const produits = await chargerTout()
      urls = [...new Set(produits.flatMap(p => p.modeles.flatMap(m => m.images)))].map(u => image(u, 1600))
    } catch { /* catalogue indisponible : on termine quand même */ }
    let faites = 0
    await Promise.all(urls.map(u => charger(u).then(() => loader.setProgress(++faites / urls.length))))
    if (!loader.isOpen) return
    const s = ((performance.now() - debut) / 1000).toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
    loader.addEventListener('complete', () => {
      bilan.value = `${nom.charAt(0).toUpperCase() + nom.slice(1)} servi : ${urls.length} photos HD de la boutique chargées en ${s} s.`
    })
    loader.complete()
  } else {
    loader.show()
    setTimeout(() => {
      if (!loader?.isOpen) return
      loader.complete()
      bilan.value = `${nom.charAt(0).toUpperCase() + nom.slice(1)} servi après une attente de durée inconnue.`
    }, 6500)
  }
}
</script>

<template>
  <div class="atelier">
    <fieldset>
      <legend>Boisson</legend>
      <label v-for="b in boissons" :key="b.id" class="choix">
        <input v-model="boisson" type="radio" name="boisson" :value="b.id">
        <span>{{ b.nom }}</span>
      </label>
    </fieldset>
    <fieldset>
      <legend>Chargement</legend>
      <label class="choix large">
        <input v-model="mode" type="radio" name="mode" value="reel">
        <span><strong>Vrai chargement</strong> · les photos HD des produits, avec le pourcentage réel</span>
      </label>
      <label class="choix large">
        <input v-model="mode" type="radio" name="mode" value="inconnu">
        <span><strong>Durée inconnue</strong> · démonstration du mode indéterminé (≈ 6 s)</span>
      </label>
    </fieldset>
    <label class="choix">
      <input v-model="son" type="checkbox">
      <span>Son de la machine (coupé par défaut)</span>
    </label>
    <button type="button" class="preparer" :disabled="occupe" @click="preparer">
      <Coffee :size="18" :stroke-width="2" aria-hidden="true" /> Préparer un café
    </button>
    <p class="bilan" role="status">{{ bilan }}</p>
  </div>
</template>

<style scoped>
.atelier { display: grid; gap: 16px; }
fieldset { margin: 0; padding: 12px 14px 14px; border: 1px solid var(--trait); border-radius: 4px; display: flex; flex-wrap: wrap; gap: 6px 18px; }
legend { padding: 0 6px; font-size: 12px; font-weight: 600; letter-spacing: .1em; text-transform: uppercase; color: var(--gris); }
.choix { display: inline-flex; align-items: center; gap: 8px; min-height: 36px; font-size: 15px; cursor: pointer; }
.choix.large { flex-basis: 100%; align-items: flex-start; padding-top: 6px; line-height: 1.4; }
.choix.large input { margin-top: 3px; }
input { width: 18px; height: 18px; accent-color: #165c2e; flex: none; cursor: pointer; }
.preparer {
  justify-self: start; display: inline-flex; align-items: center; gap: 10px; min-height: 48px; padding: 12px 24px;
  border: 0; border-radius: 99px; background: #165c2e; color: #fff; font: inherit; font-size: 16px; font-weight: 700; cursor: pointer;
}
.preparer:hover { background: #0f4521; }
.preparer:disabled { opacity: .6; cursor: progress; }
.preparer:focus-visible { outline: 3px solid #c5831a; outline-offset: 3px; }
.bilan { margin: 0; min-height: 1.5em; font-size: 14px; color: var(--gris); }
</style>
