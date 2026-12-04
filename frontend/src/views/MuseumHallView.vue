<script setup>
/**
 * Hall du musée : choix de l’étage, puis de la salle.
 * L’étage est dans l’adresse (?etage=2) pour pouvoir y revenir.
 */
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowRight } from 'lucide-vue-next'
import { anneesDe, etages, expositionsDe, numeroSalle, parcours } from '../data/salles'
import { chargerTout, image } from '../boutique/catalogue'

const route = useRoute()
const router = useRouter()

const courant = computed(() => {
  const n = Number(route.query.etage)
  return etages.some(e => e.numero === n) ? n : 1
})
const etage = computed(() => etages.find(e => e.numero === courant.value))
// Le parcours inclut la boutique du musée, entre la salle 2 et la salle 3
const sallesEtage = computed(() => parcours.filter(s => s.etage === courant.value))
const produits = ref([])
onMounted(async () => { try { produits.value = await chargerTout() } catch { /* vignettes facultatives */ } })
const vignettes = s => (s.boutique
  ? produits.value.map(p => ({ id: p.id, src: image(p.modeles[p.principal].images[0], 300) }))
  : expositionsDe(s).map(({ expo }) => ({ id: expo.id, src: expo.image })))
const objets = s => (s.boutique ? 'Chaussettes de sport · Vélo gravel · Raquette de tennis' : expositionsDe(s).map(x => x.expo.titre).join(' · '))

const choisir = n => router.replace({ query: { etage: n } })
</script>

<template>
  <section class="shell hall">
    <header class="entete">
      <p class="surtitre">Plan du musée</p>
      <h1>Choisissez un étage, puis une salle.</h1>
    </header>

    <div class="disposition">
      <nav class="etages" aria-label="Étages">
        <button
          v-for="e in etages"
          :key="e.numero"
          type="button"
          :aria-pressed="e.numero === courant"
          @click="choisir(e.numero)"
        >
          <span class="num">0{{ e.numero }}</span>
          <span class="nom">{{ e.titre }}</span>
          <span class="periode">{{ e.annees }}</span>
        </button>
      </nav>

      <Transition name="fondu" mode="out-in">
        <div :key="courant" class="etage">
          <div class="titre-etage">
            <h2>{{ etage.titre }}</h2>
            <span>Étage {{ etage.numero }} · {{ etage.annees }}</span>
          </div>
          <div class="salles">
            <RouterLink v-for="s in sallesEtage" :key="s.id" class="salle" :class="{ boutique: s.boutique }" :to="`/museum/salle/${s.id}`">
              <div class="vignettes" aria-hidden="true">
                <img v-for="v in vignettes(s)" :key="v.id" :src="v.src" alt="" loading="lazy" />
              </div>
              <span class="meta">{{ s.boutique ? 'Boutique du musée · Decathlon' : `Salle ${numeroSalle(s)} · ${anneesDe(s)}` }}</span>
              <strong>{{ s.titre }}</strong>
              <span class="objets">{{ objets(s) }}</span>
              <span class="entrer">{{ s.boutique ? 'Entrer dans la boutique' : 'Entrer dans la salle' }} <ArrowRight :size="15" :stroke-width="1.8" /></span>
            </RouterLink>
          </div>
        </div>
      </Transition>
    </div>
  </section>
</template>

<style scoped>
.hall { padding-block: clamp(40px, 6vw, 88px) clamp(56px, 8vw, 120px); }
h1 { margin: 16px 0 0; max-width: 16ch; font-size: clamp(36px, 4.6vw, 72px); font-weight: 650; line-height: 1; letter-spacing: -.04em; }
.disposition { display: grid; grid-template-columns: minmax(240px, 3fr) 9fr; gap: clamp(32px, 5vw, 80px); margin-top: clamp(40px, 6vw, 72px); align-items: start; }

.etages { position: sticky; top: 24px; display: flex; flex-direction: column; border-top: 1px solid var(--graphite); }
.etages button {
  display: grid; grid-template-columns: 36px 1fr; gap: 2px 12px; padding: 16px 0; border: 0; border-bottom: 1px solid var(--trait);
  background: none; cursor: pointer; text-align: left; color: var(--gris); transition: color .2s;
}
.etages .num { grid-row: 1 / 3; font-size: 13px; font-variant-numeric: tabular-nums; padding-top: 2px; }
.etages .nom { font-size: 15px; font-weight: 500; line-height: 1.3; }
.etages .periode { font-size: 13px; font-variant-numeric: tabular-nums; }
.etages button:hover { color: var(--graphite); }
.etages button[aria-pressed='true'] { color: var(--graphite); }
.etages button[aria-pressed='true'] .num { color: var(--cobalt); font-weight: 600; }
.etages button[aria-pressed='true'] .nom { font-weight: 600; }

.titre-etage { display: flex; justify-content: space-between; align-items: baseline; gap: 20px; flex-wrap: wrap; padding-bottom: 20px; border-bottom: 1px solid var(--trait); }
h2 { margin: 0; font-size: clamp(26px, 2.6vw, 38px); font-weight: 600; letter-spacing: -.03em; }
.titre-etage span { color: var(--gris); font-variant-numeric: tabular-nums; }

.salles { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 40px 28px; margin-top: 32px; }
.salle { display: flex; flex-direction: column; gap: 6px; }
.vignettes {
  display: flex; justify-content: center; align-items: center; gap: 4%; aspect-ratio: 16 / 10; margin-bottom: 12px; padding: 8% 6%;
  background: radial-gradient(ellipse 70% 65% at 50% 50%, #fbfaf8, var(--pierre)); box-sizing: border-box;
}
.vignettes img { width: 30%; height: 100%; object-fit: contain; filter: drop-shadow(0 10px 10px rgba(30, 32, 36, .12)); transition: transform .4s cubic-bezier(.2, .7, .2, 1); }
.salle:hover .vignettes img { transform: translateY(-4px); }
.salle.boutique .vignettes img { mix-blend-mode: multiply; filter: none; }
.salle.boutique .meta { color: #8a5a2e; }
.meta { font-size: 13px; color: var(--gris); font-variant-numeric: tabular-nums; }
.salle strong { font-size: 21px; font-weight: 600; letter-spacing: -.02em; text-decoration: underline; text-decoration-color: transparent; text-underline-offset: 5px; text-decoration-thickness: 1px; transition: text-decoration-color .2s; }
.objets { font-size: 14px; color: var(--gris); line-height: 1.5; }
.entrer { display: inline-flex; align-items: center; gap: 6px; margin-top: 4px; font-size: 14px; font-weight: 600; color: var(--cobalt); opacity: 0; transform: translateX(-4px); transition: opacity .2s, transform .2s; }
.salle:hover strong, .salle:focus-visible strong { text-decoration-color: currentColor; }
.salle:hover .entrer, .salle:focus-visible .entrer { opacity: 1; transform: none; }

.fondu-enter-active, .fondu-leave-active { transition: opacity .25s, transform .25s; }
.fondu-enter-from { opacity: 0; transform: translateY(8px); }
.fondu-leave-to { opacity: 0; }

@media (max-width: 860px) {
  .disposition { grid-template-columns: 1fr; }
  .etages { position: static; flex-direction: row; overflow-x: auto; border-top: 0; border-bottom: 1px solid var(--trait); gap: 4px; }
  .etages button { grid-template-columns: auto; padding: 10px 14px 12px; border-bottom: 2px solid transparent; white-space: nowrap; }
  .etages .nom { display: none; }
  .etages .num { grid-row: auto; font-size: 15px; }
  .etages button[aria-pressed='true'] { border-bottom-color: var(--cobalt); }
  .entrer { opacity: 1; transform: none; }
}
</style>
