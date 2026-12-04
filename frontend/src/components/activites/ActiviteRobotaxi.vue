<script setup>
/**
 * Étage 3 · 2025 · Robotaxis — « Voyez la rue comme un robotaxi ».
 * Une rue simplifiée, vue depuis le robotaxi. Chaque capteur ajoute sa couche :
 * caméras (objets reconnus), lidar (nuage de points), radar (distances et vitesses).
 */
import { computed, ref } from 'vue'

const emit = defineEmits(['termine'])

const capteurs = [
  { id: 'camera', nom: 'Caméras', role: 'reconnaissent les objets et les feux' },
  { id: 'lidar', nom: 'Lidar', role: 'mesure les formes en 3D, de jour comme de nuit' },
  { id: 'radar', nom: 'Radar', role: 'mesure distance et vitesse, même sous la pluie' }
]
const actifs = ref(new Set())
const nb = computed(() => actifs.value.size)

function activer(id) {
  if (actifs.value.has(id)) return
  actifs.value = new Set([...actifs.value, id])
  if (actifs.value.size === capteurs.length) setTimeout(() => emit('termine'), 900)
}

// Objets de la scène (viewBox 400 × 260)
const objets = [
  { id: 'pieton', nom: 'Piéton', x: 92, y: 118, l: 20, h: 52, dist: '14 m', vitesse: '5 km/h' },
  { id: 'velo', nom: 'Cycliste', x: 262, y: 128, l: 34, h: 44, dist: '22 m', vitesse: '18 km/h' },
  { id: 'voiture', nom: 'Voiture', x: 176, y: 120, l: 52, h: 34, dist: '31 m', vitesse: '27 km/h' },
  { id: 'feu', nom: 'Feu rouge', x: 322, y: 52, l: 14, h: 34, dist: '38 m', vitesse: null }
]

// Nuage lidar : points pseudo-aléatoires sur le sol et sur les contours des objets (déterministe)
let graine = 7
const alea = () => ((graine = (graine * 16807) % 2147483647) / 2147483647)
const points = []
for (let i = 0; i < 26; i++) {                         // lignes de balayage du sol
  const t = i / 25, y = 150 + t * t * 108
  for (let k = 0; k < 18; k++) {
    const x = 200 + (k - 8.5) * (10 + t * 22) + (alea() - .5) * 4
    if (x > 0 && x < 400) points.push({ x, y: y + (alea() - .5) * 2, d: t })
  }
}
for (const o of objets) for (let k = 0; k < 22; k++) {
  points.push({ x: o.x + alea() * o.l, y: o.y + alea() * o.h, d: 0.2, objet: true })
}
</script>

<template>
  <div class="activite">
    <div class="vue">
      <svg viewBox="0 0 400 260" role="img" :aria-label="`Rue vue depuis le robotaxi, ${nb} capteur${nb > 1 ? 's' : ''} sur 3 activé${nb > 1 ? 's' : ''}`">
        <!-- la rue -->
        <rect width="400" height="260" fill="#dfe3e8" />
        <rect y="0" width="400" height="140" fill="#e9ebee" />
        <rect x="0" y="40" width="110" height="100" fill="#cfd3d8" />
        <rect x="290" y="30" width="110" height="110" fill="#c9ced4" />
        <polygon points="0,260 400,260 248,140 152,140" fill="#8f949b" />
        <polygon points="0,260 152,140 120,140 0,200" fill="#b7bcc2" />
        <polygon points="400,260 248,140 280,140 400,200" fill="#b7bcc2" />
        <g fill="#eef0f2"><polygon points="198,150 202,150 203,165 197,165" /><polygon points="196,180 204,180 206,205 194,205" /><polygon points="193,225 207,225 210,260 190,260" /></g>
        <!-- objets -->
        <g class="objets">
          <rect x="324" y="52" width="10" height="30" rx="2" fill="#3a3d42" /><circle cx="329" cy="59" r="3" fill="#d6463a" /><rect x="328" y="82" width="2" height="58" fill="#6c7077" />
          <rect x="178" y="128" width="48" height="24" rx="5" fill="#4d6a8f" /><rect x="186" y="120" width="32" height="12" rx="3" fill="#6f8bb0" />
          <circle cx="98" cy="124" r="6" fill="#6d5a4b" /><rect x="93" y="131" width="11" height="24" rx="4" fill="#a3553f" /><rect x="94" y="154" width="4" height="16" fill="#3e4148" /><rect x="100" y="154" width="4" height="16" fill="#3e4148" />
          <circle cx="268" cy="162" r="8" fill="none" stroke="#3e4148" stroke-width="2.5" /><circle cx="290" cy="162" r="8" fill="none" stroke="#3e4148" stroke-width="2.5" /><path d="M268 162 L278 146 L290 162 M278 146 L284 146" stroke="#3e4148" stroke-width="2.5" fill="none" /><circle cx="279" cy="132" r="5" fill="#6d5a4b" /><rect x="275" y="137" width="8" height="12" rx="3" fill="#3f7a5c" />
        </g>

        <!-- lidar -->
        <g class="couche" :class="{ visible: actifs.has('lidar') }">
          <circle v-for="(pt, i) in points" :key="i" :cx="pt.x" :cy="pt.y" :r="pt.objet ? 1.4 : 1.1" :fill="pt.objet ? '#16a3a0' : `hsl(${178 + pt.d * 40} 70% ${38 + pt.d * 12}%)`" />
        </g>

        <!-- radar -->
        <g class="couche" :class="{ visible: actifs.has('radar') }">
          <path v-for="k in 4" :key="'a' + k" :d="`M ${200 - k * 52} 260 A ${k * 52} ${k * 30} 0 0 1 ${200 + k * 52} 260`" fill="none" stroke="#c0841a" stroke-width="1" opacity=".55" />
          <g v-for="o in objets.filter(o => o.vitesse)" :key="'r' + o.id">
            <line x1="200" y1="258" :x2="o.x + o.l / 2" :y2="o.y + o.h" stroke="#c0841a" stroke-width="1" stroke-dasharray="3 3" />
            <rect :x="o.x + o.l / 2 - 30" :y="o.y + o.h + 3" width="60" height="15" rx="2" fill="#c0841a" />
            <text :x="o.x + o.l / 2" :y="o.y + o.h + 13.5" class="etq-radar">{{ o.dist }} · {{ o.vitesse }}</text>
          </g>
        </g>

        <!-- caméras -->
        <g class="couche" :class="{ visible: actifs.has('camera') }">
          <g v-for="o in objets" :key="'c' + o.id">
            <rect :x="o.x - 3" :y="o.y - 3" :width="o.l + 6" :height="o.h + 6" fill="none" stroke="#1d48c8" stroke-width="1.6" />
            <rect :x="o.x - 3.8" :y="o.y - 15" :width="o.nom.length * 5.2 + 8" height="12" fill="#1d48c8" />
            <text :x="o.x" :y="o.y - 6" class="etq-camera">{{ o.nom }}</text>
          </g>
        </g>
      </svg>
      <span class="compteur">{{ nb }} / 3 capteurs</span>
    </div>

    <div class="boutons">
      <button
        v-for="c in capteurs"
        :key="c.id"
        type="button"
        :class="['capteur', c.id, { actif: actifs.has(c.id) }]"
        :aria-pressed="actifs.has(c.id)"
        @click="activer(c.id)"
      >
        <strong>{{ c.nom }}</strong><small>{{ c.role }}</small>
      </button>
    </div>
  </div>
</template>

<style scoped>
.activite { width: 100%; height: 100%; display: flex; flex-direction: column; justify-content: center; gap: 14px; padding: 5% 6%; box-sizing: border-box; }
.vue { position: relative; min-height: 0; }
.vue svg { display: block; width: 100%; max-height: calc(100cqh - 170px); box-shadow: 0 16px 34px rgba(30, 32, 36, .14); }
.couche { opacity: 0; transition: opacity .6s ease; }
.couche.visible { opacity: 1; }
.etq-camera { font: 600 8.5px var(--police); fill: #fff; }
.etq-radar { font: 600 8px var(--police); fill: #fff; text-anchor: middle; }
.compteur { position: absolute; left: 10px; top: 10px; padding: 3px 8px; font-size: 12px; font-weight: 600; background: rgba(30, 32, 36, .78); color: #fff; }

.boutons { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.capteur {
  display: flex; flex-direction: column; gap: 2px; padding: 10px 12px; border: 1px solid var(--trait); border-left: 3px solid var(--c); border-radius: 2px;
  background: var(--surface); text-align: left; cursor: pointer; font-size: 14px; color: var(--graphite); transition: background .2s;
}
.capteur small { font-size: 12px; color: var(--gris); line-height: 1.35; }
.capteur:hover { background: #f0f1f4; }
.capteur.actif { background: color-mix(in srgb, var(--c) 10%, #fff); cursor: default; }
.capteur.actif strong::after { content: ' ✓'; color: var(--c); }
.capteur.camera { --c: #1d48c8; }
.capteur.lidar { --c: #16a3a0; }
.capteur.radar { --c: #c0841a; }

@container (max-width: 560px) {
  .activite { gap: 10px; padding: 14px 16px; }
  .vue svg { max-height: none; }
  .capteur { padding: 7px 8px; font-size: 13px; }
  .capteur small { display: none; }
}
</style>
