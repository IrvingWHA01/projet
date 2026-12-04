<script setup>
/**
 * Salle du musée en plein écran, visitée à la première personne.
 * La 3D est dans src/three/MuseeScene.js ; cette page gère l’interface :
 * barre de navigation, carrousel des œuvres, mini-plan, fiche détaillée.
 */
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowLeft, ArrowRight, LayoutGrid, Maximize2, Minimize2 } from 'lucide-vue-next'
import FicheExposition from '../components/museum/FicheExposition.vue'
import { anneesDe, etages, expositionsDe, salleParId, salles } from '../data/salles'
import { MuseeScene } from '../three/MuseeScene'

const props = defineProps({ id: String })
const router = useRouter()

const salle = salleParId(props.id)
const index = salles.indexOf(salle)
const precedente = salles[index - 1] ?? null
const suivante = salles[index + 1] ?? null
const etage = etages.find(e => e.numero === salle?.etage)
const expos = salle ? expositionsDe(salle) : []
const premiereSalle = n => salles.find(s => s.etage === n)

const canvas = ref(null)
const charge = ref(false)
const voile = ref(true)
const intro = ref(true)
const aideVisible = ref(true)
const listeOuverte = ref(false)
const ouverte = ref(null)
const survol = ref(null)
const active = ref(null)
const pos = reactive({ x: 0, z: 7, yaw: 0 })
const pleinEcran = ref(false)
const peutPleinEcran = typeof document !== 'undefined' && !!document.documentElement.requestFullscreen
const tactile = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches
const reduit = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
const qualite = tactile || (typeof window !== 'undefined' && window.innerWidth < 900) ? 'basse' : 'haute'

let scene, detruit = false, timers = []
const plus = (f, ms) => timers.push(setTimeout(f, ms))

function aller(cible) {
  voile.value = true
  const chemin = cible ? `/museum/salle/${cible.id}` : { path: '/museum', query: { etage: salle.etage } }
  plus(() => router.push(chemin), reduit ? 0 : 450)
}

function ouvrir(expo) {
  ouverte.value = expo
  listeOuverte.value = false
  survol.value = null
  if (scene) scene.pause = true
}
function fermer() {
  ouverte.value = null
  if (scene) scene.pause = listeOuverte.value
}
function voir({ place, expo }) {
  active.value = expo.id
  if (!scene) return ouvrir(expo)
  scene.allerVers(place, () => ouvrir(expo))
}
function basculerListe() {
  listeOuverte.value = !listeOuverte.value
  if (scene) scene.pause = listeOuverte.value
}

function basculerPleinEcran() {
  if (document.fullscreenElement) document.exitFullscreen()
  else document.documentElement.requestFullscreen().catch(() => {})
}
const majPleinEcran = () => { pleinEcran.value = !!document.fullscreenElement }
const touche = e => { if (e.key === 'Escape' && listeOuverte.value && !ouverte.value) basculerListe() }

onMounted(async () => {
  if (!salle) return router.replace('/museum')
  document.addEventListener('fullscreenchange', majPleinEcran)
  window.addEventListener('keydown', touche)
  majPleinEcran()
  const s = await MuseeScene.creer(canvas.value, {
    titreSalle: salle.titre,
    anneesSalle: anneesDe(salle),
    expos,
    precedente,
    suivante,
    libellePrecedente: precedente ? anneesDe(precedente) : 'Hall',
    libelleSuivante: suivante ? anneesDe(suivante) : 'Hall',
    reduit,
    qualite,
    callbacks: {
      charge: () => {
        charge.value = true
        voile.value = false
        plus(() => { intro.value = false }, reduit ? 1200 : 2800)
        plus(() => { aideVisible.value = false }, 10000)
      },
      ouvrir,
      aller,
      survol: v => { survol.value = v },
      position: (x, z, yaw) => { pos.x = x; pos.z = z; pos.yaw = yaw }
    }
  })
  if (detruit) s.detruire()
  else scene = s
})

onBeforeUnmount(() => {
  detruit = true
  timers.forEach(clearTimeout)
  scene?.detruire()
  document.removeEventListener('fullscreenchange', majPleinEcran)
  window.removeEventListener('keydown', touche)
})

const fleche = computed(() => ({ x2: pos.x - Math.sin(pos.yaw) * 1.5, y2: pos.z - Math.cos(pos.yaw) * 1.5 }))
</script>

<template>
  <div v-if="salle" class="experience">
    <h1 class="sr-only">{{ salle.titre }}, {{ anneesDe(salle) }}</h1>
    <canvas ref="canvas" class="scene" tabindex="0" aria-label="Salle du musée en 3D. Utilisez les flèches pour vous déplacer." />

    <div class="voile" :class="{ visible: voile }" aria-hidden="true" />
    <p v-if="!charge" class="chargement" role="status"><span />Ouverture de la salle</p>

    <!-- Titre d’entrée -->
    <Transition name="intro">
      <div v-if="intro && charge" class="intro" aria-hidden="true">
        <p>Étage {{ salle.etage }} · Salle {{ index + 1 }} sur {{ salles.length }}</p>
        <h2>{{ salle.titre }}</h2>
        <span>{{ anneesDe(salle) }}</span>
      </div>
    </Transition>

    <!-- Barre de navigation -->
    <header class="barre">
      <RouterLink to="/" class="logo">CHRONOS</RouterLink>
      <nav class="liens" aria-label="Navigation du musée">
        <RouterLink to="/">Accueil</RouterLink>
        <RouterLink :to="{ path: '/museum', query: { etage: salle.etage } }">Le Musée</RouterLink>
        <span class="sep" aria-hidden="true" />
        <RouterLink
          v-for="e in etages"
          :key="e.numero"
          :to="`/museum/salle/${premiereSalle(e.numero).id}`"
          class="pastille"
          :class="{ actif: e.numero === salle.etage }"
          :aria-current="e.numero === salle.etage ? 'true' : undefined"
          :title="`Étage ${e.numero} · ${e.titre}`"
        >{{ e.annees.split('–')[0] }}</RouterLink>
      </nav>
      <div class="icones">
        <button type="button" :aria-expanded="listeOuverte" aria-label="Liste des œuvres" title="Œuvres de la salle" @click="basculerListe"><LayoutGrid :size="19" /></button>
        <button v-if="peutPleinEcran" type="button" :aria-label="pleinEcran ? 'Quitter le plein écran' : 'Plein écran'" :title="pleinEcran ? 'Quitter le plein écran' : 'Plein écran'" @click="basculerPleinEcran">
          <Minimize2 v-if="pleinEcran" :size="19" /><Maximize2 v-else :size="19" />
        </button>
      </div>
    </header>

    <!-- Carrousel des œuvres + salles voisines -->
    <div class="carrousel">
      <button class="rond" type="button" :aria-label="precedente ? `Salle précédente : ${precedente.titre}` : 'Retour au hall'" @click="aller(precedente)"><ArrowLeft :size="20" /></button>
      <button
        v-for="x in expos"
        :key="x.expo.id"
        type="button"
        class="vignette"
        :class="{ actif: active === x.expo.id, concept: x.expo.concept }"
        :aria-label="`Examiner ${x.expo.titre}, ${x.expo.annee}`"
        @click="voir(x)"
      >
        <img :src="x.expo.image" alt="" />
        <span>{{ x.expo.annee }}</span>
      </button>
      <button class="rond" type="button" :aria-label="suivante ? `Salle suivante : ${suivante.titre}` : 'Retour au hall'" @click="aller(suivante)"><ArrowRight :size="20" /></button>
    </div>

    <!-- Mini-plan -->
    <svg class="plan" viewBox="-6.8 -8.6 13.6 17.2" aria-hidden="true">
      <rect x="-6" y="-7" width="12" height="14" rx=".3" class="p-salle" />
      <line x1="2.45" y1="-7" x2="4.35" y2="-7" class="p-porte" />
      <line x1="-0.95" y1="7" x2="0.95" y2="7" class="p-porte" />
      <rect x="-0.7" y="-1.7" width="1.4" height="1.4" class="p-socle" />
      <line x1="-5.9" y1="-2.8" x2="-5.9" y2="0.8" class="p-panneau" />
      <line x1="5.9" y1="-2.8" x2="5.9" y2="0.8" class="p-panneau" />
      <line :x1="pos.x" :y1="pos.z" :x2="fleche.x2" :y2="fleche.y2" class="p-regard" />
      <circle :cx="pos.x" :cy="pos.z" r=".45" class="p-moi" />
    </svg>

    <!-- Infobulle -->
    <div v-if="survol && !ouverte" class="infobulle" :style="{ left: survol.x + 'px', top: survol.y + 'px' }">
      <strong>{{ survol.titre }}</strong>
      <small v-if="survol.detail">{{ survol.detail }}</small>
    </div>

    <!-- Aide -->
    <Transition name="fondu">
      <p v-if="aideVisible && charge" class="aide">
        <template v-if="tactile">Glissez pour regarder · Touchez le sol pour avancer · Touchez une œuvre</template>
        <template v-else><kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd> marcher <i /> glisser pour regarder <i /> cliquer pour examiner</template>
      </p>
    </Transition>

    <!-- Liste des œuvres -->
    <Transition name="tiroir">
      <aside v-if="listeOuverte" class="liste" aria-label="Œuvres de la salle">
        <p class="sur-titre">Étage {{ salle.etage }} · {{ etage.titre }}</p>
        <h2>{{ salle.titre }}</h2>
        <p class="annees">{{ anneesDe(salle) }}</p>
        <button v-for="x in expos" :key="x.expo.id" class="carte" :class="{ concept: x.expo.concept }" @click="voir(x); listeOuverte = false">
          <img :src="x.expo.image" alt="" />
          <span>
            <small>{{ x.expo.annee }}<template v-if="x.expo.concept"> · Concept</template></small>
            <strong>{{ x.expo.titre }}</strong>
            <em>{{ x.expo.resume }}</em>
          </span>
        </button>
      </aside>
    </Transition>

    <FicheExposition :expo="ouverte" @fermer="fermer" />
  </div>
</template>

<style scoped>
.experience { position: fixed; inset: 0; overflow: hidden; background: #e8dfd2; color: #142133; user-select: none; font-family: var(--sans); }
.scene { position: absolute; inset: 0; width: 100%; height: 100%; display: block; touch-action: none; cursor: grab; outline: none; }
.scene:active { cursor: grabbing; }
.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }

.voile { position: absolute; inset: 0; background: #f6f1ea; opacity: 0; pointer-events: none; transition: opacity 1.1s ease; z-index: 5; }
.voile.visible { opacity: 1; transition-duration: .45s; }
.chargement { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 18px; margin: 0; z-index: 6; font-size: 12px; font-weight: 600; letter-spacing: 3px; text-transform: uppercase; color: #6b7487; }
.chargement span { width: 34px; height: 34px; border-radius: 50%; border: 2px solid #d7cfc3; border-top-color: #2343c0; animation: tourne 1s linear infinite; }
@keyframes tourne { to { transform: rotate(360deg); } }

.intro { position: absolute; inset: 0; display: grid; place-content: center; text-align: center; pointer-events: none; z-index: 4; background: radial-gradient(ellipse at center, #f6f1eacc, transparent 60%); }
.intro p { margin: 0; font-size: 12px; font-weight: 600; letter-spacing: 4px; text-transform: uppercase; color: #3a4d7a; }
.intro h2 { margin: 14px 0 6px; font-family: var(--serif); font-weight: 600; font-size: clamp(44px, 7vw, 104px); line-height: .95; letter-spacing: -.01em; color: #0f1f45; }
.intro span { font-size: clamp(18px, 2vw, 26px); font-weight: 300; letter-spacing: 2px; color: #2343c0; }
.intro-enter-from { opacity: 0; transform: translateY(20px); filter: blur(6px); }
.intro-enter-active { transition: all 1s cubic-bezier(.2, .8, .2, 1) .15s; }
.intro-leave-to { opacity: 0; transform: translateY(-12px); filter: blur(4px); }
.intro-leave-active { transition: all 1s ease; }

/* Barre du haut */
.barre {
  position: absolute; top: 0; left: 0; right: 0; z-index: 3;
  display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 20px;
  padding: 16px 28px 30px;
  background: linear-gradient(#0b1633c7, #0b163366 55%, transparent);
  color: #fff;
}
.logo { font-family: var(--serif); font-weight: 600; font-size: 28px; letter-spacing: .08em; justify-self: start; }
.liens { display: flex; align-items: center; gap: 4px; font-size: 14px; font-weight: 500; }
.liens a { padding: 7px 12px; border-radius: 999px; color: #ffffffd9; transition: background .2s, color .2s; }
.liens a:hover { background: #ffffff1f; color: #fff; }
.sep { width: 1px; height: 18px; background: #ffffff40; margin: 0 8px; }
.pastille { font-variant-numeric: tabular-nums; }
.pastille.actif { background: #2f5be0; color: #fff; box-shadow: 0 4px 14px #2f5be066; }
.icones { justify-self: end; display: flex; gap: 6px; }
.icones button { display: grid; place-items: center; width: 40px; height: 40px; border: 0; border-radius: 50%; background: transparent; color: #fff; cursor: pointer; transition: background .2s; }
.icones button:hover { background: #ffffff1f; }

/* Carrousel */
.carrousel { position: absolute; left: 50%; bottom: 24px; transform: translateX(-50%); z-index: 3; display: flex; align-items: center; gap: 12px; }
.rond { display: grid; place-items: center; width: 46px; height: 46px; border-radius: 50%; border: 1px solid #ffffff55; background: #0b1633b3; color: #fff; cursor: pointer; backdrop-filter: blur(10px); transition: background .2s, transform .2s; }
.rond:hover { background: #2f5be0; transform: scale(1.06); }
.vignette {
  position: relative; width: 92px; height: 66px; padding: 6px; border-radius: 12px; cursor: pointer;
  border: 1px solid #ffffff4d; background: linear-gradient(#ffffff2e, #0b16334d); backdrop-filter: blur(12px);
  box-shadow: 0 10px 24px #0b16333d; transition: transform .25s, border-color .25s, box-shadow .25s;
}
.vignette img { width: 100%; height: 100%; object-fit: contain; filter: drop-shadow(0 3px 4px #0005); }
.vignette span { position: absolute; left: 50%; bottom: -9px; transform: translateX(-50%); padding: 1px 7px; border-radius: 999px; background: #0b1633; color: #fff; font-size: 10px; font-weight: 700; letter-spacing: 1px; }
.vignette:hover { transform: translateY(-4px); }
.vignette.actif { border-color: #6f97ff; box-shadow: 0 0 0 2px #2f5be0, 0 12px 28px #2f5be055; }
.vignette.concept img { filter: drop-shadow(0 0 6px #4fe3ff); }

/* Mini-plan */
.plan { position: absolute; right: 24px; bottom: 24px; width: 92px; padding: 8px; border-radius: 14px; background: #0b1633a6; backdrop-filter: blur(10px); z-index: 3; }
.p-salle { fill: #ffffff14; stroke: #ffffff59; stroke-width: .12; }
.p-porte { stroke: #6f97ff; stroke-width: .55; }
.p-socle { fill: #6f97ff; }
.p-panneau { stroke: #6f97ff; stroke-width: .3; }
.p-regard { stroke: #ffc56b; stroke-width: .28; stroke-linecap: round; }
.p-moi { fill: #ffc56b; }

.infobulle { position: fixed; transform: translate(16px, 16px); display: flex; flex-direction: column; gap: 2px; padding: 9px 14px; border-radius: 10px; background: #0b1633e6; color: #fff; pointer-events: none; z-index: 4; backdrop-filter: blur(8px); box-shadow: 0 10px 24px #0b163340; }
.infobulle strong { font-family: var(--serif); font-size: 19px; font-weight: 600; }
.infobulle small { font-size: 11px; letter-spacing: .5px; color: #ffffffb3; }

.aide { position: absolute; left: 50%; bottom: 112px; transform: translateX(-50%); margin: 0; display: flex; align-items: center; gap: 8px; padding: 8px 16px; border-radius: 999px; background: #0b1633b3; backdrop-filter: blur(8px); color: #ffffffd9; font-size: 12px; z-index: 3; white-space: nowrap; pointer-events: none; }
.aide i { width: 3px; height: 3px; border-radius: 50%; background: #ffffff80; }
kbd { display: inline-grid; place-items: center; width: 20px; height: 20px; margin-right: -4px; border-radius: 5px; border: 1px solid #ffffff4d; font: inherit; font-size: 10px; font-weight: 700; }
.fondu-leave-active, .fondu-enter-active { transition: opacity .8s; }
.fondu-leave-to, .fondu-enter-from { opacity: 0; }

/* Liste */
.liste { position: absolute; top: 0; right: 0; bottom: 0; width: min(420px, 92vw); padding: 96px 22px 22px; overflow: auto; background: #f7f3edf2; backdrop-filter: blur(14px); box-shadow: -30px 0 60px #0b163329; z-index: 2; display: flex; flex-direction: column; gap: 12px; }
.sur-titre { margin: 0; font-size: 11px; font-weight: 700; letter-spacing: 2px; text-transform: uppercase; color: #2343c0; }
.liste h2 { margin: 0; font-family: var(--serif); font-weight: 600; font-size: 34px; line-height: 1; color: #0f1f45; }
.annees { margin: 0 0 10px; font-weight: 300; font-size: 18px; color: #536278; }
.carte { display: flex; gap: 14px; align-items: center; text-align: left; padding: 12px; border: 1px solid #e3dccf; border-radius: 14px; background: #fff; cursor: pointer; font: inherit; color: inherit; transition: transform .2s, box-shadow .2s; }
.carte:hover { transform: translateY(-2px); box-shadow: 0 12px 26px #0b16331f; }
.carte img { width: 72px; height: 72px; object-fit: contain; flex: none; }
.carte.concept img { filter: drop-shadow(0 0 6px #4fe3ff); }
.carte span { display: flex; flex-direction: column; gap: 2px; }
.carte small { color: #2343c0; font-weight: 700; font-size: 11px; letter-spacing: 1px; }
.carte strong { font-family: var(--serif); font-size: 21px; font-weight: 600; line-height: 1.1; color: #0f1f45; }
.carte em { font-style: normal; font-size: 13px; color: #5d6779; line-height: 1.45; }
.tiroir-enter-active, .tiroir-leave-active { transition: transform .45s cubic-bezier(.2, .8, .2, 1), opacity .35s; }
.tiroir-enter-from, .tiroir-leave-to { transform: translateX(60px); opacity: 0; }

@media (max-width: 900px) {
  .barre { grid-template-columns: auto 1fr; padding: 12px 14px 26px; }
  .liens { display: none; }
  .logo { font-size: 22px; }
  .plan { display: none; }
  .vignette { width: 72px; height: 54px; }
  .rond { width: 40px; height: 40px; }
  .aide { bottom: 96px; white-space: normal; text-align: center; width: max-content; max-width: calc(100% - 32px); }
}
</style>
