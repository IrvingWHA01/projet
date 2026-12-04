<script setup>
import { computed, onBeforeUnmount, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { anneesDe, etages, expositionsDe, salles } from '../data/salles'

const route = useRoute()
const router = useRouter()

const courant = computed(() => {
  const n = Number(route.query.etage)
  return etages.some(e => e.numero === n) ? n : 1
})
const etage = computed(() => etages.find(e => e.numero === courant.value))
const sallesEtage = computed(() => salles.filter(s => s.etage === courant.value))
const etagesDescendants = [...etages].reverse()

// Ascenseur : les portes se ferment, l’étage change, les portes s’ouvrent.
const portesFermees = ref(false)
const monte = ref(true)
const enMouvement = ref(false)
const reduit = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
let timers = []
onBeforeUnmount(() => timers.forEach(clearTimeout))

function choisir(n) {
  if (n === courant.value || enMouvement.value) return
  monte.value = n > courant.value
  if (reduit) return router.replace({ query: { etage: n } })
  enMouvement.value = true
  portesFermees.value = true
  timers.push(setTimeout(() => router.replace({ query: { etage: n } }), 650))
  timers.push(setTimeout(() => { portesFermees.value = false }, 900))
  timers.push(setTimeout(() => { enMouvement.value = false }, 1500))
}
</script>

<template>
  <section class="shell hall">
    <p class="eyebrow">LE HALL DU MUSÉE</p>
    <h1>Bienvenue dans CHRONOS.</h1>
    <p class="intro">Prenez l’ascenseur, choisissez un étage, puis entrez dans une salle. Chaque étage couvre une période de 2006 à 2046.</p>

    <div class="disposition">
      <!-- Panneau de l’ascenseur -->
      <aside class="ascenseur" aria-label="Ascenseur">
        <div class="ecran" aria-live="polite">
          <span class="fleche" :class="{ bouge: enMouvement }" aria-hidden="true">{{ monte ? '▲' : '▼' }}</span>
          <span class="numero">{{ courant }}</span>
        </div>
        <div class="boutons">
          <button
            v-for="e in etagesDescendants"
            :key="e.numero"
            type="button"
            :aria-pressed="e.numero === courant"
            :aria-label="`Étage ${e.numero} : ${e.titre}`"
            @click="choisir(e.numero)"
          >{{ e.numero }}</button>
        </div>
        <p class="legende-ascenseur">Étages</p>
      </aside>

      <!-- Salles de l’étage choisi -->
      <div class="etage">
        <div class="portes-ascenseur" :class="{ fermees: portesFermees }" aria-hidden="true">
          <span class="battant gauche" /><span class="battant droite" />
        </div>
        <div>
            <p class="eyebrow">ÉTAGE {{ etage.numero }} · {{ etage.annees }}</p>
            <h2>{{ etage.titre }}</h2>
            <div class="salles">
              <RouterLink v-for="s in sallesEtage" :key="s.id" class="salle" :to="`/museum/salle/${s.id}`">
                <div class="vignettes" aria-hidden="true">
                  <img
                    v-for="{ expo } in expositionsDe(s)"
                    :key="expo.id"
                    :src="expo.image"
                    alt=""
                    :class="{ concept: expo.concept }"
                  />
                </div>
                <small>{{ anneesDe(s) }}</small>
                <strong>{{ s.titre }}</strong>
                <span class="entrer">Entrer dans la salle</span>
              </RouterLink>
            </div>
        </div>
      </div>
    </div>

    <RouterLink class="retour" to="/">Retour à l’accueil</RouterLink>
  </section>
</template>

<style scoped>
.hall { padding-block: 50px 70px; }
h1 { font-family: var(--serif); font-size: clamp(44px, 6vw, 80px); font-weight: 600; line-height: 1; color: #0f1f45; margin: 12px 0 16px; }
.intro { color: #536278; max-width: 640px; line-height: 1.7; }
.disposition { display: grid; grid-template-columns: 170px 1fr; gap: 34px; margin-top: 36px; align-items: start; }

.ascenseur {
  position: sticky; top: 20px; padding: 18px; border-radius: 14px;
  background: linear-gradient(145deg, #d9dee5, #f6f7f9 45%, #c4ccd6);
  box-shadow: inset 0 0 0 1px #ffffff, 0 14px 30px #14213326; text-align: center;
}
.ecran {
  display: flex; align-items: center; justify-content: center; gap: 10px;
  height: 64px; border-radius: 8px; background: #0d1625; color: #ff9a3c;
  font-family: 'Courier New', monospace; font-weight: 700; box-shadow: inset 0 0 12px #000;
}
.numero { font-size: 38px; text-shadow: 0 0 8px #ff8a1c; }
.fleche { font-size: 16px; }
.boutons { display: grid; gap: 12px; justify-items: center; margin-top: 18px; }
.boutons button {
  width: 56px; height: 56px; border-radius: 50%; cursor: pointer;
  border: 3px solid #9aa6b5; background: radial-gradient(circle at 35% 30%, #ffffff, #cfd6df);
  font-size: 20px; font-weight: 800; color: #142133; box-shadow: 0 3px 6px #0002;
  transition: all .2s;
}
.boutons button[aria-pressed='true'] { border-color: #ff9a3c; color: #c45f00; box-shadow: 0 0 0 4px #ff9a3c44, 0 0 14px #ff9a3c; }
.boutons button:hover { transform: scale(1.06); }
.legende-ascenseur { font-size: 11px; letter-spacing: 1.4px; text-transform: uppercase; color: #536278; margin: 14px 0 0; font-weight: 800; }

h2 { font-family: var(--serif); font-size: clamp(32px, 4vw, 50px); font-weight: 600; line-height: 1.05; color: #0f1f45; margin: 6px 0 22px; }
.salles { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 18px; }
.salle {
  display: flex; flex-direction: column; gap: 4px; padding: 16px; border-radius: 12px;
  background: #fff; border: 1px solid #e3dccf; border-radius: 16px; transition: transform .25s, box-shadow .25s;
}
.salle:hover { transform: translateY(-4px); box-shadow: 0 14px 30px #14213322; }
.vignettes {
  display: flex; justify-content: center; align-items: flex-end; gap: 6px; height: 120px; margin-bottom: 10px;
  border-radius: 10px; background: linear-gradient(#f6f1ea, #e8dfd2); border-bottom: 4px solid #0f1f45; padding: 10px;
}
.vignettes img { width: 31%; height: 100%; object-fit: contain; }
.vignettes img.concept { filter: drop-shadow(0 0 5px #42e8ff); }
.salle small { color: #2343c0; font-weight: 700; font-size: 12px; letter-spacing: 1.5px; }
.salle strong { font-family: var(--serif); font-size: 24px; font-weight: 600; line-height: 1.1; color: #0f1f45; }
.entrer { margin-top: 6px; color: #234bd4; font-weight: 700; font-size: 14px; }
.retour { display: inline-block; margin-top: 40px; color: #234bd4; text-decoration: underline; }

.etage { position: relative; }
.portes-ascenseur { position: absolute; inset: -12px; z-index: 2; pointer-events: none; overflow: hidden; border-radius: 14px; }
.battant {
  position: absolute; top: 0; bottom: 0; width: 50%;
  background: repeating-linear-gradient(90deg, #c9d0d9 0 2px, #dfe4ea 2px 5px), linear-gradient(#e8ecf0, #b9c2cc);
  background-blend-mode: multiply; box-shadow: inset 0 0 30px #5b6b8044;
  transition: transform .6s cubic-bezier(.7, 0, .3, 1);
}
.battant.gauche { left: 0; transform: translateX(-101%); border-right: 2px solid #8f9bab; }
.battant.droite { right: 0; transform: translateX(101%); border-left: 2px solid #8f9bab; }
.fermees .battant { transform: translateX(0); }
.fleche.bouge { animation: clignote .4s steps(2) infinite; }
@keyframes clignote { 50% { opacity: .2; } }

@media (max-width: 760px) {
  .disposition { grid-template-columns: 1fr; }
  .ascenseur { position: static; display: flex; align-items: center; gap: 14px; }
  .ecran { width: 90px; flex: none; }
  .boutons { grid-auto-flow: column; margin: 0; }
  .boutons button { width: 44px; height: 44px; font-size: 16px; }
  .legende-ascenseur { display: none; }
}
</style>
