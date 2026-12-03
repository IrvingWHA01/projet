<script setup>
/**
 * Salle du musée en plein écran, visitée à la première personne.
 * La 3D est dans src/three/MuseeScene.js ; cette page gère l’interface
 * (titre, boutons, mini-plan, liste des œuvres, fiche détaillée).
 */
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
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
const toutFutur = expos.length > 0 && expos.every(x => x.expo.concept)

const canvas = ref(null)
const charge = ref(false)
const voile = ref(true)
const intro = ref(true)
const aideVisible = ref(true)
const listeOuverte = ref(false)
const ouverte = ref(null)
const survol = ref(null)
const pos = reactive({ x: 0, z: 7, yaw: 0 })
const pleinEcran = ref(false)
const peutPleinEcran = typeof document !== 'undefined' && !!document.documentElement.requestFullscreen
const tactile = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches
const reduit = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

let scene, timers = []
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
function basculerListe() {
  listeOuverte.value = !listeOuverte.value
  if (scene) scene.pause = listeOuverte.value
}

function basculerPleinEcran() {
  if (document.fullscreenElement) document.exitFullscreen()
  else document.documentElement.requestFullscreen().catch(() => {})
}
const majPleinEcran = () => { pleinEcran.value = !!document.fullscreenElement }

const touche = e => {
  if (e.key === 'Escape' && listeOuverte.value && !ouverte.value) basculerListe()
}

onMounted(() => {
  if (!salle) return router.replace('/museum')
  document.addEventListener('fullscreenchange', majPleinEcran)
  window.addEventListener('keydown', touche)
  majPleinEcran()
  scene = new MuseeScene(canvas.value, {
    salle,
    expos,
    precedente,
    suivante,
    libellePrecedente: precedente ? anneesDe(precedente) : 'Hall',
    libelleSuivante: suivante ? anneesDe(suivante) : 'Hall',
    reduit,
    callbacks: {
      charge: () => {
        charge.value = true
        voile.value = false
        plus(() => { intro.value = false }, reduit ? 1200 : 2600)
        plus(() => { aideVisible.value = false }, 9000)
      },
      ouvrir,
      aller,
      survol: s => { survol.value = s },
      position: (x, z, yaw) => { pos.x = x; pos.z = z; pos.yaw = yaw }
    }
  })
})

onBeforeUnmount(() => {
  timers.forEach(clearTimeout)
  scene?.detruire()
  document.removeEventListener('fullscreenchange', majPleinEcran)
  window.removeEventListener('keydown', touche)
})

// Mini-plan : la salle vue du dessus (x de −6 à 6, z de −7 à 7)
const fleche = computed(() => ({
  x2: pos.x - Math.sin(pos.yaw) * 1.4,
  y2: pos.z - Math.cos(pos.yaw) * 1.4
}))
</script>

<template>
  <div v-if="salle" class="experience" :class="{ futur: toutFutur }">
    <canvas ref="canvas" class="scene" tabindex="0" aria-label="Salle du musée en 3D" />

    <!-- Voile de transition entre les salles -->
    <div class="voile" :class="{ visible: voile }" aria-hidden="true" />
    <p v-if="!charge" class="chargement" role="status">Ouverture de la salle…</p>

    <!-- Titre d’entrée -->
    <Transition name="intro">
      <div v-if="intro && charge" class="intro" aria-hidden="true">
        <p>ÉTAGE {{ salle.etage }} · SALLE {{ index + 1 }}</p>
        <h2>{{ salle.titre }}</h2>
        <span>{{ anneesDe(salle) }}</span>
      </div>
    </Transition>

    <!-- Interface -->
    <header class="hud-haut">
      <div class="cartouche">
        <p class="eyebrow">
          ÉTAGE {{ salle.etage }} · {{ etage.titre.toUpperCase() }} · SALLE {{ index + 1 }}/{{ salles.length }}
          <span v-if="toutFutur" class="badge-futur">FUTUR IMAGINÉ</span>
        </p>
        <h1>{{ salle.titre }} <small>{{ anneesDe(salle) }}</small></h1>
      </div>
      <nav class="boutons" aria-label="Commandes de la visite">
        <button type="button" :aria-expanded="listeOuverte" @click="basculerListe">☰ Œuvres</button>
        <RouterLink :to="{ path: '/museum', query: { etage: salle.etage } }">⇅ Ascenseur</RouterLink>
        <button v-if="peutPleinEcran" type="button" @click="basculerPleinEcran">
          {{ pleinEcran ? '⤡ Quitter le plein écran' : '⤢ Plein écran' }}
        </button>
        <RouterLink to="/" aria-label="Retour à l’accueil">✕</RouterLink>
      </nav>
    </header>

    <!-- Mini-plan -->
    <svg class="plan" viewBox="-6.6 -8.4 13.2 16.8" aria-hidden="true">
      <rect x="-6" y="-7" width="12" height="14" class="plan-salle" />
      <line x1="2.45" y1="-7" x2="4.35" y2="-7" class="plan-porte" />
      <line x1="-0.95" y1="7" x2="0.95" y2="7" class="plan-porte" />
      <rect x="-0.65" y="-1.65" width="1.3" height="1.3" class="plan-socle" />
      <line x1="-5.9" y1="-2.7" x2="-5.9" y2="0.7" class="plan-panneau" />
      <line x1="5.9" y1="-2.7" x2="5.9" y2="0.7" class="plan-panneau" />
      <line :x1="pos.x" :y1="pos.z" :x2="fleche.x2" :y2="fleche.y2" class="plan-regard" />
      <circle :cx="pos.x" :cy="pos.z" r="0.42" class="plan-moi" />
    </svg>

    <!-- Infobulle au survol -->
    <div v-if="survol && !ouverte" class="infobulle" :style="{ left: survol.x + 'px', top: survol.y + 'px' }">{{ survol.texte }}</div>

    <!-- Aide -->
    <Transition name="fondu">
      <p v-if="aideVisible && charge" class="aide">
        <template v-if="tactile">Glissez pour regarder · Touchez le sol pour avancer · Touchez une œuvre pour l’examiner</template>
        <template v-else><kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd> ou flèches pour marcher · Glissez pour regarder · Cliquez sur une œuvre pour l’examiner, sur le sol pour y aller</template>
      </p>
    </Transition>

    <!-- Liste des œuvres -->
    <Transition name="tiroir">
      <aside v-if="listeOuverte" class="liste" aria-label="Œuvres de la salle">
        <h2>Dans cette salle</h2>
        <button v-for="{ expo } in expos" :key="expo.id" class="carte" :class="{ concept: expo.concept }" @click="ouvrir(expo)">
          <img :src="expo.image" alt="" />
          <span>
            <small>{{ expo.annee }}<template v-if="expo.concept"> · concept</template></small>
            <strong>{{ expo.titre }}</strong>
            <em>{{ expo.resume }}</em>
          </span>
        </button>
        <div class="voisines">
          <button type="button" @click="aller(precedente)">← {{ precedente ? `${anneesDe(precedente)} · ${precedente.titre}` : 'Hall du musée' }}</button>
          <button type="button" @click="aller(suivante)">{{ suivante ? `${suivante.titre} · ${anneesDe(suivante)}` : 'Retour au hall' }} →</button>
        </div>
      </aside>
    </Transition>

    <FicheExposition :expo="ouverte" @fermer="fermer" />
  </div>
</template>

<style scoped>
.experience { position: fixed; inset: 0; overflow: hidden; background: #ece7df; color: #142133; user-select: none; }
.scene { position: absolute; inset: 0; width: 100%; height: 100%; display: block; touch-action: none; cursor: grab; outline: none; }
.scene:active { cursor: grabbing; }

.voile { position: absolute; inset: 0; background: #fbf9f5; opacity: 0; pointer-events: none; transition: opacity .9s ease; z-index: 5; }
.voile.visible { opacity: 1; transition-duration: .45s; }
.chargement { position: absolute; inset: 0; display: grid; place-items: center; margin: 0; z-index: 6; font-weight: 700; color: #536278; letter-spacing: .5px; }

.intro { position: absolute; inset: 0; display: grid; place-content: center; text-align: center; pointer-events: none; z-index: 4; }
.intro p { margin: 0; font-size: 13px; font-weight: 800; letter-spacing: 3px; color: #315bea; }
.intro h2 { margin: 10px 0 8px; font-size: clamp(36px, 6vw, 84px); font-weight: 900; letter-spacing: -.05em; color: #142133; text-shadow: 0 2px 30px #fff; }
.intro span { font-size: clamp(18px, 2vw, 26px); font-weight: 800; color: #315bea; }
.intro-enter-from { opacity: 0; transform: translateY(16px); }
.intro-enter-active { transition: all .8s cubic-bezier(.2, .8, .2, 1) .2s; }
.intro-leave-to { opacity: 0; transform: translateY(-10px) scale(1.02); }
.intro-leave-active { transition: all .9s ease; }

.hud-haut { position: absolute; top: 0; left: 0; right: 0; display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; padding: 18px 22px; pointer-events: none; z-index: 3; }
.cartouche { padding: 12px 18px; border-radius: 12px; background: #ffffffc4; backdrop-filter: blur(10px); box-shadow: 0 8px 24px #14213314; pointer-events: auto; }
.eyebrow { margin: 0; font-size: 11px; }
h1 { margin: 4px 0 0; font-size: clamp(18px, 2.2vw, 26px); font-weight: 900; letter-spacing: -.03em; }
h1 small { color: #315bea; font-size: .7em; margin-left: 6px; }
.badge-futur { margin-left: 8px; padding: 2px 8px; border-radius: 999px; background: #dff8ff; color: #0b5367; }
.boutons { display: flex; gap: 8px; flex-wrap: wrap; justify-content: flex-end; pointer-events: auto; }
.boutons button, .boutons a {
  display: inline-flex; align-items: center; min-height: 42px; padding: 0 14px; border: 0; border-radius: 10px;
  background: #142133e6; color: #fff; font: inherit; font-size: 14px; font-weight: 700; cursor: pointer; backdrop-filter: blur(8px);
  transition: background .2s, transform .2s;
}
.boutons button:hover, .boutons a:hover { background: #234bd4; transform: translateY(-1px); }

.plan { position: absolute; right: 22px; bottom: 22px; width: 118px; padding: 8px; border-radius: 12px; background: #ffffffc4; backdrop-filter: blur(10px); z-index: 3; box-shadow: 0 8px 24px #14213314; }
.plan-salle { fill: #f3eee6; stroke: #9aa6b5; stroke-width: .15; }
.plan-porte { stroke: #2343c0; stroke-width: .5; }
.plan-socle { fill: #2343c0; }
.plan-panneau { stroke: #2343c0; stroke-width: .3; }
.plan-regard { stroke: #ff8a1c; stroke-width: .25; stroke-linecap: round; }
.plan-moi { fill: #ff8a1c; stroke: #fff; stroke-width: .12; }

.infobulle { position: fixed; transform: translate(14px, 14px); padding: 7px 12px; border-radius: 8px; background: #142133ee; color: #fff; font-size: 13px; font-weight: 700; pointer-events: none; z-index: 4; white-space: nowrap; }

.aide { position: absolute; left: 50%; bottom: 24px; transform: translateX(-50%); margin: 0; padding: 10px 18px; border-radius: 999px; background: #142133dd; color: #fff; font-size: 13px; z-index: 3; text-align: center; max-width: calc(100% - 180px); pointer-events: none; }
kbd { display: inline-block; min-width: 20px; margin: 0 1px; padding: 1px 5px; border-radius: 4px; background: #ffffff26; font: inherit; font-weight: 800; }
.fondu-leave-active, .fondu-enter-active { transition: opacity .8s; }
.fondu-leave-to, .fondu-enter-from { opacity: 0; }

.liste { position: absolute; top: 0; right: 0; bottom: 0; width: min(400px, 92vw); padding: 90px 18px 18px; overflow: auto; background: #fbfaf7f2; backdrop-filter: blur(12px); box-shadow: -20px 0 50px #14213322; z-index: 2; display: flex; flex-direction: column; gap: 12px; }
.liste h2 { font-size: 12px; letter-spacing: 1.3px; font-weight: 800; color: #536278; text-transform: uppercase; margin: 0 0 4px; }
.carte { display: flex; gap: 14px; align-items: center; text-align: left; padding: 12px; border: 1px solid #d5dce5; border-radius: 10px; background: #fff; cursor: pointer; font: inherit; color: inherit; transition: transform .2s, box-shadow .2s; }
.carte:hover { transform: translateY(-2px); box-shadow: 0 10px 24px #14213318; }
.carte img { width: 76px; height: 76px; object-fit: contain; flex: none; }
.carte.concept img { filter: drop-shadow(0 0 6px #42e8ff); }
.carte span { display: flex; flex-direction: column; gap: 3px; }
.carte small { color: #315bea; font-weight: 800; }
.carte em { font-style: normal; font-size: 13px; color: #536278; line-height: 1.4; }
.voisines { display: flex; flex-direction: column; gap: 8px; margin-top: auto; padding-top: 12px; }
.voisines button { text-align: left; padding: 10px 12px; border: 0; border-radius: 8px; background: #eef2fd; color: #234bd4; font: inherit; font-weight: 700; cursor: pointer; }
.tiroir-enter-active, .tiroir-leave-active { transition: transform .35s cubic-bezier(.2, .8, .2, 1), opacity .35s; }
.tiroir-enter-from, .tiroir-leave-to { transform: translateX(40px); opacity: 0; }

@media (max-width: 760px) {
  .hud-haut { flex-direction: column; padding: 12px; }
  .cartouche { padding: 10px 14px; }
  .boutons { justify-content: flex-start; }
  .boutons button, .boutons a { min-height: 38px; padding: 0 11px; font-size: 13px; }
  .plan { width: 84px; right: 12px; bottom: 12px; }
  .aide { bottom: 110px; max-width: calc(100% - 30px); }
}
</style>
