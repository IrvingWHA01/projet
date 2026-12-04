<script setup>
/**
 * Étage 4 · 2040 · Centrale à fusion — « Allumez le plasma de fusion ».
 * Vue de dessus d’un tokamak. Tant qu’on maintient le bouton, le plasma chauffe ;
 * si on relâche, il refroidit. Vers 150 millions de degrés, la fusion démarre.
 */
import { computed, onBeforeUnmount, ref } from 'vue'

const emit = defineEmits(['termine'])

const CIBLE = 150, MAX = 160         // millions de °C
const t = ref(0)
const chauffe = ref(false)
const allume = ref(false)
let raf = null, avant = 0

function boucle(now) {
  const dt = Math.min(1, (now - avant) / 1000); avant = now
  if (allume.value) t.value = Math.min(MAX, t.value + dt * 6)
  else if (chauffe.value) t.value = Math.min(MAX, t.value + dt * 26)       // ≈ 6 s pour atteindre 150
  else t.value = Math.max(0, t.value - dt * 14)
  if (!allume.value && t.value >= CIBLE) {
    allume.value = true
    setTimeout(() => emit('termine'), 1200)
  }
  if (allume.value || chauffe.value || t.value > 0) raf = requestAnimationFrame(boucle)
  else raf = null
}
function demarrer() { if (!raf) { avant = performance.now(); raf = requestAnimationFrame(boucle) } }
function presser(e) { if (e.pointerId !== undefined) e.currentTarget.setPointerCapture(e.pointerId); chauffe.value = true; demarrer() }
function relacher() { chauffe.value = false }
function touche(e) {
  if (e.key !== ' ' && e.key !== 'Enter') return
  e.preventDefault()
  if (e.type === 'keydown') { chauffe.value = true; demarrer() } else chauffe.value = false
}
onBeforeUnmount(() => cancelAnimationFrame(raf))

const f = computed(() => t.value / CIBLE)                 // 0 → 1
const couleur = computed(() => {
  // rouge sombre → orange → rose-violet → blanc bleuté
  const k = Math.min(1, f.value)
  const pts = [[120, 40, 40], [255, 120, 40], [230, 90, 220], [210, 225, 255]]
  const i = Math.min(2, Math.floor(k * 3)), u = k * 3 - i
  const c = pts[i].map((v, j) => Math.round(v + (pts[i + 1][j] - v) * u))
  return `rgb(${c.join(',')})`
})
const etiquette = computed(() => allume.value ? 'Fusion en cours' : t.value < 1 ? 'Plasma froid' : chauffe.value ? 'Chauffage…' : 'Refroidit')
</script>

<template>
  <div class="activite" :class="{ allume }">
    <div class="machine">
      <svg viewBox="0 0 300 300" role="img" :aria-label="`Tokamak vu de dessus, plasma à ${Math.round(t)} millions de degrés`">
        <defs>
          <filter id="flou-plasma" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur :stdDeviation="2 + f * 5" /></filter>
        </defs>
        <!-- bobines -->
        <g class="bobines">
          <rect v-for="k in 16" :key="k" x="143" y="14" width="14" height="44" rx="3" :transform="`rotate(${k * 22.5} 150 150)`" />
        </g>
        <circle cx="150" cy="150" r="118" class="enceinte" />
        <circle cx="150" cy="150" r="104" class="chambre" />
        <circle cx="150" cy="150" r="52" class="enceinte" />
        <circle cx="150" cy="150" r="40" class="solenoide" />
        <!-- plasma -->
        <circle cx="150" cy="150" r="78" fill="none" :stroke="couleur" :stroke-width="6 + f * 14" :opacity="Math.min(1, f * 1.6)" filter="url(#flou-plasma)" />
        <circle cx="150" cy="150" r="78" fill="none" stroke="#fff" :stroke-width="1 + f * 3" :opacity="Math.max(0, f - .55) * 2" />
        <!-- éclairs de fusion -->
        <g v-if="allume" class="eclairs">
          <circle v-for="k in 10" :key="k" :cx="150 + 78 * Math.cos(k * .628)" :cy="150 + 78 * Math.sin(k * .628)" r="3" :style="{ animationDelay: `${(k * .17) % 1}s` }" />
        </g>
      </svg>
      <span class="etat">{{ etiquette }}</span>
    </div>

    <div class="commande">
      <div class="thermo" role="meter" aria-label="Température du plasma" aria-valuemin="0" :aria-valuemax="MAX" :aria-valuenow="Math.round(t)">
        <span class="valeur">{{ Math.round(t) }} <small>millions de °C</small></span>
        <span class="barre"><span :style="{ width: (t / MAX) * 100 + '%', background: couleur }" /></span>
        <span class="repere soleil" :style="{ left: (15 / MAX) * 100 + '%' }"><i />Cœur du Soleil · 15</span>
        <span class="repere cible" :style="{ left: (CIBLE / MAX) * 100 + '%' }"><i />Fusion · 150</span>
      </div>
      <button
        type="button"
        class="bouton maintenir"
        :class="{ presse: chauffe }"
        :disabled="allume"
        @pointerdown="presser"
        @pointerup="relacher"
        @pointercancel="relacher"
        @blur="relacher"
        @keydown="touche"
        @keyup="touche"
        @contextmenu.prevent
      >
        {{ allume ? 'Plasma allumé' : 'Maintenir pour chauffer' }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.activite { width: 100%; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 18px; padding: 5% 6%; box-sizing: border-box; background: radial-gradient(ellipse 70% 60% at 50% 40%, #f6f4f0, var(--pierre)); }
.machine { position: relative; width: min(100%, calc(100cqh - 170px)); aspect-ratio: 1; }
.machine svg { width: 100%; height: 100%; display: block; }
.bobines rect { fill: #b87333; stroke: #8c5523; stroke-width: 1; }
.enceinte { fill: #c9ced4; stroke: #9aa0a8; stroke-width: 1.5; }
.chambre { fill: #1b1f29; }
.solenoide { fill: #9aa0a8; }
.eclairs circle { fill: #fff; animation: eclair 1s ease-out infinite; }
@keyframes eclair { from { opacity: 1; r: 1; } to { opacity: 0; r: 9; } }
.etat { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); font-size: 12px; font-weight: 600; color: var(--graphite); text-align: center; max-width: 26%; line-height: 1.2; }

.commande { width: min(100%, 460px); display: flex; flex-direction: column; gap: 14px; }
.thermo { position: relative; padding-bottom: 22px; }
.valeur { display: block; font-size: 22px; font-weight: 600; color: var(--graphite); font-variant-numeric: tabular-nums; }
.valeur small { font-size: 13px; font-weight: 500; color: var(--gris); }
.barre { display: block; height: 8px; margin-top: 6px; background: var(--trait); }
.barre span { display: block; height: 100%; }
.repere { position: absolute; bottom: 0; transform: translateX(-50%); font-size: 11px; color: var(--gris); white-space: nowrap; }
.repere i { position: absolute; left: 50%; bottom: 17px; width: 1.5px; height: 18px; background: var(--graphite); }
.repere.soleil { transform: translateX(-12%); }
.repere.cible { transform: translateX(-88%); color: var(--graphite); font-weight: 600; }
.repere.soleil i { left: 12%; }
.repere.cible i { left: 88%; }
.maintenir { align-self: center; user-select: none; -webkit-user-select: none; touch-action: none; transition: transform .1s, background .2s; }
.maintenir.presse { transform: scale(.97); background: var(--cobalt-fonce); }
.maintenir:disabled { background: #2f9e5b; cursor: default; }

@media (prefers-reduced-motion: reduce) { .eclairs circle { animation: none; } }
@container (max-width: 560px) {
  .activite { gap: 12px; padding: 14px 16px; }
  .machine { width: min(100%, calc(100cqh - 200px)); }
  .valeur { font-size: 18px; }
}
</style>
