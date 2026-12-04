<script setup>
/**
 * Étage 1 · 2007 · Apple iPhone — « Déverrouillez le premier iPhone ».
 * L’écran verrouillé est posé sur la photo du vrai iPhone ; quand la flèche
 * arrive au bout, il s’efface et révèle l’écran d’accueil de la photo.
 */
import { computed, onBeforeUnmount, ref } from 'vue'

const props = defineProps({ expo: Object })
const emit = defineEmits(['termine'])

const piste = ref(null)
const curseur = ref(null)
const p = ref(0)                   // progression 0 → 1, suit le doigt
const glisse = ref(false)
const ouvert = ref(false)
let depart = null, retour = null

const maxPx = () => (piste.value && curseur.value ? piste.value.clientWidth - curseur.value.offsetWidth - 4 : 1)

function deverrouiller() {
  if (ouvert.value) return
  p.value = 1
  ouvert.value = true
  setTimeout(() => emit('termine'), 700)
}

function revenir() {
  cancelAnimationFrame(retour)
  const anim = () => {
    p.value = Math.max(0, p.value - 0.08)
    if (p.value > 0) retour = requestAnimationFrame(anim)
  }
  retour = requestAnimationFrame(anim)
}

function down(e) {
  if (ouvert.value) return
  cancelAnimationFrame(retour)
  e.preventDefault()                       // pas de sélection de texte pendant le glisser
  e.currentTarget.focus({ preventScroll: true })
  e.currentTarget.setPointerCapture(e.pointerId)
  depart = { x: e.clientX, p: p.value }
  glisse.value = true
}
function move(e) {
  if (!depart) return
  p.value = Math.min(1, Math.max(0, depart.p + (e.clientX - depart.x) / maxPx()))
  if (p.value >= 0.995) { depart = null; glisse.value = false; deverrouiller() }
}
function up() {
  if (!depart) return
  depart = null
  glisse.value = false
  if (p.value >= 0.97) deverrouiller()
  else revenir()
}
function touche(e) {
  if (ouvert.value) return
  if (e.key === 'ArrowRight' || e.key === 'ArrowUp') p.value = Math.min(1, p.value + 0.25)
  else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') p.value = Math.max(0, p.value - 0.25)
  else if (e.key === 'End' || e.key === 'Enter' || e.key === ' ') p.value = 1
  else if (e.key === 'Home') p.value = 0
  else return
  e.preventDefault()
  if (p.value >= 1) setTimeout(deverrouiller, 180)
}
onBeforeUnmount(() => cancelAnimationFrame(retour))

const decalage = computed(() => `translateX(${(p.value * maxPx()).toFixed(1)}px)`)
</script>

<template>
  <div class="activite">
    <div class="telephone">
      <img :src="expo.image" alt="Apple iPhone de 2007, écran d’accueil" draggable="false" />

      <!-- Écran verrouillé, posé exactement sur l’écran de la photo -->
      <div class="ecran" :class="{ ouvert }" aria-hidden="false">
        <div class="haut">
          <span class="heure">9:42</span>
          <span class="date">mardi 9 janvier</span>
        </div>
        <div class="fond" aria-hidden="true" />
        <div class="bas">
          <div ref="piste" class="piste">
            <span class="libelle" :style="{ opacity: Math.max(0, 1 - p * 2.2) }">Déverrouiller</span>
            <div
              ref="curseur"
              class="curseur"
              :class="{ glisse }"
              role="slider"
              tabindex="0"
              aria-label="Faire glisser pour déverrouiller"
              aria-valuemin="0"
              aria-valuemax="100"
              :aria-valuenow="Math.round(p * 100)"
              :style="{ transform: decalage }"
              @pointerdown="down"
              @pointermove="move"
              @pointerup="up"
              @pointercancel="up"
              @lostpointercapture="up"
              @keydown="touche"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h13M12 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" /></svg>
            </div>
          </div>
        </div>
      </div>
    </div>
    <p class="sr-only" role="status">{{ ouvert ? 'Téléphone déverrouillé : écran d’accueil affiché.' : '' }}</p>
  </div>
</template>

<style scoped>
.activite { width: 100%; height: 100%; display: grid; place-items: center; padding: 4% 6%; box-sizing: border-box; background: radial-gradient(ellipse 65% 60% at 50% 48%, #fbfaf8, var(--pierre)); }
.telephone { position: relative; height: min(100%, 640px); aspect-ratio: 1; max-width: 100%; container-type: inline-size; user-select: none; }
.telephone img { width: 100%; height: 100%; display: block; filter: drop-shadow(0 26px 24px rgba(30, 32, 36, .18)); -webkit-user-drag: none; }

/* Rectangle de l’écran mesuré sur la photo (627 × 627 px) : x 181–445, y 130–499 */
.ecran { position: absolute; left: 28.9%; top: 20.8%; width: 42.2%; height: 58.9%; overflow: hidden; }
.fond { position: absolute; inset: 0; z-index: 0; background: radial-gradient(ellipse 120% 70% at 50% 35%, #34506e, #101820 70%); transition: opacity .6s ease .15s; }
.haut, .bas { position: absolute; left: 0; right: 0; z-index: 1; transition: transform .55s cubic-bezier(.5, 0, .2, 1); }
.haut { top: 0; height: 22%; display: flex; flex-direction: column; align-items: center; justify-content: center; background: linear-gradient(rgba(0,0,0,.55), rgba(0,0,0,.35)); border-bottom: 1px solid rgba(255,255,255,.12); color: #fff; }
.heure { font-size: 9.5cqw; font-weight: 200; letter-spacing: -.02em; line-height: 1; }
.date { margin-top: .6cqw; font-size: 2.3cqw; font-weight: 500; opacity: .9; }
.bas { bottom: 0; height: 19%; display: grid; place-items: center; background: linear-gradient(rgba(0,0,0,.35), rgba(0,0,0,.6)); border-top: 1px solid rgba(255,255,255,.12); }
.piste { position: relative; width: 84%; height: 52%; border-radius: 2.2cqw; background: linear-gradient(#1d1f22, #2b2e33); box-shadow: inset 0 .3cqw .8cqw rgba(0,0,0,.7), 0 0 0 1px rgba(255,255,255,.08); }
.libelle {
  position: absolute; inset: 0; display: grid; place-items: center; padding-left: 14%; font-size: 3.2cqw; font-weight: 400; color: transparent;
  background: linear-gradient(90deg, #6d7279 0%, #6d7279 40%, #fff 50%, #6d7279 60%, #6d7279 100%); background-size: 250% 100%;
  -webkit-background-clip: text; background-clip: text; animation: reflet 2.6s linear infinite;
}
@keyframes reflet { from { background-position: 100% 0; } to { background-position: -150% 0; } }
.curseur {
  position: absolute; left: 2px; top: 2px; bottom: 2px; aspect-ratio: 1.35; border-radius: 1.8cqw; cursor: grab; touch-action: none;
  display: grid; place-items: center; color: #5b6068;
  background: linear-gradient(#fdfdfd, #c9ccd1); box-shadow: 0 .2cqw .5cqw rgba(0,0,0,.5);
}
.curseur.glisse { cursor: grabbing; }
.curseur:focus-visible { outline: 2px solid var(--cobalt); outline-offset: 2px; }
.curseur svg { width: 55%; height: 55%; }

.ouvert .haut { transform: translateY(-105%); }
.ouvert .bas { transform: translateY(105%); }
.ouvert .fond { opacity: 0; }

@media (prefers-reduced-motion: reduce) { .libelle { animation: none; color: #c9ccd1; } }
</style>
