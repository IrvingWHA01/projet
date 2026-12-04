<script setup>
/**
 * Étage 4 · 2035 · Batterie solide — « Explorez l’intérieur de la batterie ».
 * Deux couches superposées : le module fermé (photo de l’objet) et, dessous,
 * une coupe simplifiée. Une ligne verticale qu’on fait glisser ouvre la coupe.
 */
import { onBeforeUnmount, ref } from 'vue'

const props = defineProps({ expo: Object })
const emit = defineEmits(['termine'])

const zone = ref(null)
const p = ref(0.06)             // position de la ligne, 0 (fermé) → 1 (coupe entière)
const glisse = ref(false)
let fini = false

function majDepuis(clientX) {
  const r = zone.value.getBoundingClientRect()
  p.value = Math.min(1, Math.max(0, (clientX - r.left) / r.width))
  verifier()
}
function verifier() {
  if (!fini && p.value >= 0.85) { fini = true; setTimeout(() => emit('termine'), 600) }
}
function down(e) {
  e.preventDefault()                       // pas de glisser-déposer d’image ni de sélection : le geste irait jusqu’au bout
  zone.value.setPointerCapture(e.pointerId)
  glisse.value = true
  majDepuis(e.clientX)
}
function move(e) { if (glisse.value) majDepuis(e.clientX) }
function up() { glisse.value = false }
function touche(e) {
  const pas = e.shiftKey ? 0.25 : 0.1
  if (e.key === 'ArrowRight' || e.key === 'ArrowUp') p.value = Math.min(1, p.value + pas)
  else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') p.value = Math.max(0, p.value - pas)
  else if (e.key === 'End') p.value = 1
  else if (e.key === 'Home') p.value = 0
  else return
  e.preventDefault()
  verifier()
}
onBeforeUnmount(() => { glisse.value = false })

// Ions : petits points qui traversent l’électrolyte (positions de départ)
const ions = Array.from({ length: 14 }, (_, i) => ({ x: 120 + i * 27 + (i % 3) * 6, d: (i * 0.37) % 2.4 }))
</script>

<template>
  <div class="activite">
    <div
      ref="zone"
      class="comparaison"
      :class="{ glisse }"
      @pointerdown="down"
      @pointermove="move"
      @pointerup="up"
      @pointercancel="up"
      @lostpointercapture="up"
    >
      <!-- Dessous : la coupe -->
      <svg class="coupe" viewBox="0 0 600 600" role="img" aria-label="Coupe du module : anode, électrolyte solide, cathode">
        <rect x="0" y="0" width="600" height="600" fill="#ece9e3" />
        <rect x="170" y="128" width="34" height="26" rx="3" fill="#9aa0a8" />
        <rect x="396" y="128" width="34" height="26" rx="3" fill="#9aa0a8" />
        <text x="187" y="118" text-anchor="middle" class="borne">−</text>
        <text x="413" y="118" text-anchor="middle" class="borne">+</text>
        <rect x="70" y="150" width="460" height="300" rx="14" fill="#c9ccd1" />
        <rect x="84" y="164" width="432" height="272" rx="6" fill="#f5f3ef" />
        <!-- collecteur cuivre, anode, électrolyte, cathode, collecteur aluminium -->
        <rect x="92" y="174" width="416" height="8" fill="#b87333" />
        <rect x="92" y="182" width="416" height="62" fill="#4b5058" />
        <rect x="92" y="244" width="416" height="92" fill="#e6dccb" />
        <g class="grain"><circle v-for="i in 40" :key="'g' + i" :cx="96 + (i * 53) % 410" :cy="252 + (i * 29) % 78" r="2.2" fill="#d2c6b0" /></g>
        <rect x="92" y="336" width="416" height="82" fill="#2f3b5c" />
        <g><circle v-for="i in 36" :key="'c' + i" :cx="98 + (i * 61) % 404" :cy="344 + (i * 23) % 66" r="3" fill="#43527a" /></g>
        <rect x="92" y="418" width="416" height="8" fill="#b9bec6" />
        <!-- ions lithium qui traversent l’électrolyte -->
        <g class="ions">
          <circle v-for="(ion, i) in ions" :key="'i' + i" :cx="ion.x" cy="250" r="4.5" :style="{ animationDelay: `-${ion.d}s` }" />
        </g>
        <!-- étiquettes -->
        <g class="etiquettes" :class="{ visibles: p > 0.32 }">
          <text x="104" y="219">Anode</text>
          <text x="104" y="295" class="sombre">Électrolyte solide</text>
          <text x="104" y="383">Cathode</text>
        </g>
        <text x="300" y="500" text-anchor="middle" class="legende">Coupe simplifiée du module</text>
      </svg>

      <!-- Dessus : le module fermé, rogné à droite de la ligne -->
      <div class="ferme" :style="{ clipPath: `inset(0 0 0 ${(p * 100).toFixed(2)}%)` }">
        <img :src="expo.image" alt="" draggable="false" />
      </div>

      <!-- La ligne de comparaison -->
      <div
        class="ligne"
        :style="{ left: `${(p * 100).toFixed(2)}%` }"
        role="slider"
        tabindex="0"
        aria-label="Ouvrir la coupe de la batterie"
        aria-valuemin="0"
        aria-valuemax="100"
        :aria-valuenow="Math.round(p * 100)"
        @keydown="touche"
      >
        <span class="poignee" aria-hidden="true">
          <svg viewBox="0 0 24 24"><path d="M9 7l-5 5 5 5M15 7l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg>
        </span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.activite { width: 100%; height: 100%; display: grid; place-items: center; padding: 5%; box-sizing: border-box; }
.comparaison { position: relative; width: min(100%, 100cqh - 10cqh); aspect-ratio: 1; overflow: hidden; cursor: ew-resize; touch-action: none; user-select: none; box-shadow: 0 20px 40px rgba(30, 32, 36, .1); }
.coupe { position: absolute; inset: 0; width: 100%; height: 100%; }
.ferme { position: absolute; inset: 0; display: grid; place-items: center; background: radial-gradient(ellipse 70% 65% at 50% 50%, #fbfaf8, #e6e2db); }
.ferme img { width: 92%; height: 92%; object-fit: contain; pointer-events: none; }

.ligne { position: absolute; top: 0; bottom: 0; width: 2px; margin-left: -1px; background: var(--cobalt); outline: none; }
.poignee { position: absolute; top: 50%; left: 50%; width: 40px; height: 40px; transform: translate(-50%, -50%); display: grid; place-items: center; border-radius: 50%; background: var(--cobalt); color: #fff; box-shadow: 0 4px 12px rgba(29, 72, 200, .35); }
.poignee svg { width: 22px; height: 22px; }
.ligne:focus-visible .poignee { outline: 2px solid var(--graphite); outline-offset: 3px; }

.borne { font: 600 22px var(--police); fill: #62666d; }
.etiquettes text { font: 600 17px var(--police); fill: #fff; opacity: 0; transition: opacity .5s ease; }
.etiquettes text.sombre { fill: #1e2024; }
.etiquettes.visibles text { opacity: 1; }
.legende { font: 500 15px var(--police); fill: #62666d; }
.ions circle { fill: var(--cobalt); animation: traverse 2.4s linear infinite; }
@keyframes traverse { from { transform: translateY(0); opacity: 0; } 15% { opacity: 1; } 85% { opacity: 1; } to { transform: translateY(80px); opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .ions circle { animation: none; transform: translateY(40px); } }
</style>
