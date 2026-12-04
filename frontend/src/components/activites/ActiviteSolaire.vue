<script setup>
/**
 * Étage 1 · 2010 · Solar Impulse — « Faites voler Solar Impulse jour et nuit ».
 * Une glissière fait avancer l’heure sur les ~26 heures du vol de juillet 2010.
 * Le ciel, la batterie et l’altitude suivent : charge le jour, vol plané la nuit.
 * Valeurs arrondies et courbes simplifiées.
 */
import { computed, ref } from 'vue'

const props = defineProps({ expo: Object })
const emit = defineEmits(['termine'])

const DEBUT = 7, DUREE = 26                    // de 7 h (jour 1) à 9 h (jour 2)
const p = ref(0)
const piste = ref(null)
let fini = false, glisse = false

// Hauteur du soleil : > 0 entre 6 h et 21 h (été), 1 vers 13 h 30
const soleilA = h => { const x = ((h % 24) - 6) / 15; return x > 0 && x < 1 ? Math.sin(Math.PI * x) : -0.4 }

// Courbes précalculées (pas de 0,1 h) : batterie en %, altitude en m
const courbe = (() => {
  const res = []
  let batt = 35, alt = 600
  for (let i = 0; i <= DUREE * 10; i++) {
    const s = soleilA(DEBUT + i / 10)
    if (s > 0.15) { batt = Math.min(100, batt + 1.1 * s); alt = Math.min(8500, alt + 95 * s) }
    else { batt = Math.max(5, batt - 0.8); alt = Math.max(1500, alt - 85) }
    res.push({ batt, alt })
  }
  return res
})()

const heure = computed(() => DEBUT + p.value * DUREE)
const etat = computed(() => courbe[Math.round(p.value * DUREE * 10)])
const soleil = computed(() => soleilA(heure.value))
const jour = computed(() => Math.max(0, Math.min(1, soleil.value * 3 + 0.25)))   // 0 nuit → 1 plein jour
const libelleHeure = computed(() => {
  const h = heure.value, hh = Math.floor(h % 24), mm = Math.floor((h % 1) * 60 / 15) * 15
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')} · jour ${h < 24 ? 1 : 2}`
})
const ciel = computed(() => {
  const m = (a, b) => Math.round(a + (b - a) * jour.value)
  return `linear-gradient(rgb(${m(14, 120)}, ${m(22, 168)}, ${m(48, 222)}), rgb(${m(40, 214)}, ${m(52, 228)}, ${m(86, 242)}))`
})
// Soleil (ou lune) sur un arc, de gauche à droite
const astre = computed(() => {
  const h = heure.value % 24
  const jourX = (h - 6) / 15, nuitX = ((h + 24 - 21) % 24) / 9
  const x = soleil.value > -0.4 ? jourX : nuitX
  return { x: 8 + x * 84, y: 70 - Math.sin(Math.PI * x) * 56, nuit: soleil.value <= -0.4 }
})
const avionY = computed(() => 78 - (etat.value.alt - 600) / 8000 * 58)

function regler(v) {
  p.value = Math.min(1, Math.max(0, v))
  if (!fini && p.value >= 0.97) { fini = true; setTimeout(() => emit('termine'), 500) }
}
function depuis(e) { const r = piste.value.getBoundingClientRect(); regler((e.clientX - r.left) / r.width) }
function down(e) {
  e.preventDefault()                       // pas de sélection de texte pendant le glisser
  piste.value.setPointerCapture(e.pointerId); glisse = true; depuis(e)
  piste.value.querySelector('[role="slider"]')?.focus({ preventScroll: true })
}
function move(e) { if (glisse) depuis(e) }
function up() { glisse = false }
function touche(e) {
  const pas = e.shiftKey ? 0.2 : 1 / 13          // 2 heures
  if (e.key === 'ArrowRight' || e.key === 'ArrowUp') regler(p.value + pas)
  else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') regler(p.value - pas)
  else if (e.key === 'End') regler(1)
  else if (e.key === 'Home') regler(0)
  else return
  e.preventDefault()
}
</script>

<template>
  <div class="activite">
    <div class="ciel" :style="{ background: ciel }">
      <span class="etoiles" :style="{ opacity: 1 - jour }" aria-hidden="true" />
      <span class="astre" :class="{ nuit: astre.nuit }" :style="{ left: astre.x + '%', top: astre.y + '%' }" aria-hidden="true" />
      <img :src="expo.image" alt="Solar Impulse en vol" class="avion" :style="{ top: avionY + '%', filter: `brightness(${0.55 + jour * 0.45})` }" draggable="false" />
      <span class="sol" :style="{ opacity: 0.55 + jour * 0.45 }" aria-hidden="true" />
      <span class="rayons" :style="{ opacity: soleil > 0.15 ? 1 : 0 }" aria-hidden="true">Recharge solaire</span>
    </div>

    <dl class="mesures">
      <div><dt>Heure</dt><dd>{{ libelleHeure }}</dd></div>
      <div>
        <dt>Batteries</dt>
        <dd class="batterie"><span class="jauge"><span :style="{ width: etat.batt + '%' }" :class="{ bas: etat.batt < 25 }" /></span>{{ Math.round(etat.batt) }} %</dd>
      </div>
      <div><dt>Altitude</dt><dd>≈ {{ (Math.round(etat.alt / 100) * 100).toLocaleString('fr-FR') }} m</dd></div>
    </dl>

    <div ref="piste" class="piste" @pointerdown="down" @pointermove="move" @pointerup="up" @pointercancel="up" @lostpointercapture="up">
      <span class="nuit-bande" aria-hidden="true" />
      <span class="rempli" :style="{ width: p * 100 + '%' }" />
      <span
        class="curseur"
        :style="{ left: p * 100 + '%' }"
        role="slider"
        tabindex="0"
        aria-label="Heure du vol"
        aria-valuemin="0"
        aria-valuemax="26"
        :aria-valuenow="Math.round(p * DUREE)"
        :aria-valuetext="libelleHeure"
        @keydown="touche"
      />
    </div>
    <p class="legende">7 h → 9 h le lendemain · valeurs arrondies</p>
  </div>
</template>

<style scoped>
.activite { width: 100%; height: 100%; display: flex; flex-direction: column; justify-content: center; gap: 14px; padding: 5% 6%; box-sizing: border-box; }
.ciel { position: relative; flex: 1; min-height: 0; max-height: 62cqh; overflow: hidden; transition: background .3s; }
.etoiles { position: absolute; inset: 0 0 30% 0; background-image: radial-gradient(1.2px 1.2px at 12% 20%, #fff 50%, transparent 51%), radial-gradient(1px 1px at 34% 12%, #fff 50%, transparent 51%), radial-gradient(1.4px 1.4px at 58% 26%, #fff 50%, transparent 51%), radial-gradient(1px 1px at 76% 9%, #fff 50%, transparent 51%), radial-gradient(1.2px 1.2px at 88% 30%, #fff 50%, transparent 51%), radial-gradient(1px 1px at 22% 42%, #fff 50%, transparent 51%), radial-gradient(1px 1px at 66% 44%, #fff 50%, transparent 51%); transition: opacity .3s; }
.astre { position: absolute; width: 34px; height: 34px; margin: -17px 0 0 -17px; border-radius: 50%; background: #ffd968; box-shadow: 0 0 30px 10px rgba(255, 214, 90, .55); transition: background .3s, box-shadow .3s; }
.astre.nuit { width: 22px; height: 22px; margin: -11px 0 0 -11px; background: #eef1f7; box-shadow: 0 0 14px 3px rgba(230, 236, 250, .35); }
.avion { position: absolute; left: 50%; width: 52%; transform: translate(-50%, -50%); transition: top .25s ease; user-select: none; }
.sol { position: absolute; left: 0; right: 0; bottom: 0; height: 13%; background: linear-gradient(#7b8a6a, #5d6b50); }
.rayons { position: absolute; right: 10px; top: 10px; padding: 3px 8px; font-size: 11px; font-weight: 600; letter-spacing: .04em; background: rgba(255, 255, 255, .8); color: #8a6a00; transition: opacity .3s; }

.mesures { display: grid; grid-template-columns: 1.3fr 1.2fr 1fr; gap: 12px; margin: 0; }
.mesures dt { font-size: 11px; font-weight: 600; letter-spacing: .1em; text-transform: uppercase; color: var(--gris); }
.mesures dd { margin: 3px 0 0; font-size: 15px; font-weight: 600; color: var(--graphite); font-variant-numeric: tabular-nums; }
.batterie { display: flex; align-items: center; gap: 8px; }
.jauge { position: relative; width: 56px; height: 12px; border: 1.5px solid var(--graphite); border-radius: 2px; padding: 1px; box-sizing: border-box; }
.jauge::after { content: ''; position: absolute; right: -4px; top: 3px; width: 2px; height: 4px; background: var(--graphite); }
.jauge span { display: block; height: 100%; background: #2f9e5b; transition: width .2s; }
.jauge span.bas { background: #d0612b; }

.piste { position: relative; height: 34px; cursor: pointer; touch-action: none; }
.piste::before { content: ''; position: absolute; left: 0; right: 0; top: 15px; height: 4px; background: var(--trait); }
/* Bande sombre = la nuit (21 h → 6 h, soit 14/26 → 23/26 de la piste) */
.nuit-bande { position: absolute; top: 15px; height: 4px; left: calc(14 / 26 * 100%); width: calc(9 / 26 * 100%); background: #3a4560; }
.rempli { position: absolute; left: 0; top: 15px; height: 4px; background: var(--cobalt); opacity: .55; }
.curseur { position: absolute; top: 5px; width: 24px; height: 24px; margin-left: -12px; border-radius: 50%; background: var(--cobalt); box-shadow: 0 3px 10px rgba(29, 72, 200, .35); outline: none; }
.curseur:focus-visible { outline: 2px solid var(--graphite); outline-offset: 3px; }
.legende { margin: -6px 0 0; font-size: 12px; color: var(--gris); }

@container (max-width: 560px) {
  .activite { gap: 10px; padding: 16px; }
  .mesures { gap: 8px; }
  .mesures dd { font-size: 13px; }
  .jauge { width: 36px; }
}
</style>
