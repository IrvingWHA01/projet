<script setup>
/**
 * Étage 2 · 2019 · Première image d’un trou noir — « Révélez l’image du trou noir ».
 * Trois groupes de radiotélescopes de l’Event Horizon Telescope (campagne 2017)
 * s’allument l’un après l’autre ; l’image passe de la tache floue à l’anneau.
 * Carte et flous volontairement simplifiés.
 */
import { computed, ref } from 'vue'

const props = defineProps({ expo: Object })
const emit = defineEmits(['termine'])

// Carte équirectangulaire simplifiée : x = longitude + 180, y = 84 − latitude
const pt = (lon, lat) => `${(lon + 180).toFixed(1)},${(84 - lat).toFixed(1)}`
const poly = l => l.map(([a, b]) => pt(a, b)).join(' ')
const continents = [
  // Amérique du Nord
  [[-168, 66], [-160, 71], [-140, 70], [-125, 70], [-95, 72], [-80, 70], [-65, 60], [-55, 52], [-66, 45], [-75, 38], [-81, 31], [-80, 25], [-90, 29], [-97, 26], [-97, 20], [-90, 16], [-83, 9], [-78, 8], [-87, 13], [-95, 16], [-105, 20], [-110, 24], [-117, 32], [-124, 40], [-124, 48], [-135, 58], [-150, 60], [-165, 60]],
  // Groenland
  [[-55, 60], [-43, 60], [-22, 70], [-20, 80], [-60, 82], [-72, 77], [-56, 68]],
  // Amérique du Sud
  [[-80, 9], [-72, 12], [-60, 10], [-50, 0], [-35, -6], [-38, -14], [-48, -26], [-58, -35], [-65, -42], [-68, -53], [-74, -52], [-72, -40], [-71, -30], [-70, -18], [-76, -12], [-81, -5], [-80, 1]],
  // Eurasie
  [[-10, 36], [-9, 43], [-2, 44], [-5, 48], [0, 50], [5, 54], [8, 58], [5, 62], [15, 69], [25, 71], [40, 68], [45, 66], [60, 70], [80, 73], [100, 77], [120, 73], [140, 72], [160, 70], [180, 68], [180, 65], [170, 60], [160, 55], [140, 52], [135, 43], [128, 35], [122, 30], [120, 22], [108, 20], [106, 10], [100, 13], [98, 8], [103, 1], [98, 15], [92, 22], [88, 22], [80, 15], [77, 8], [72, 20], [66, 25], [57, 25], [52, 28], [48, 30], [56, 24], [58, 20], [52, 15], [44, 12], [40, 15], [35, 28], [34, 31], [30, 32], [27, 37], [22, 36], [20, 40], [15, 38], [12, 44], [8, 44], [3, 42], [0, 38], [-5, 36]],
  // Afrique
  [[-17, 21], [-17, 14], [-10, 6], [-5, 5], [5, 5], [9, 4], [10, -2], [13, -12], [12, -18], [15, -28], [20, -35], [27, -33], [33, -27], [35, -20], [40, -15], [40, -5], [43, 2], [51, 11], [44, 11], [40, 15], [37, 21], [33, 30], [25, 32], [20, 31], [10, 33], [10, 37], [0, 36], [-6, 35], [-10, 30], [-15, 27]],
  // Australie
  [[114, -22], [114, -34], [118, -35], [130, -32], [137, -35], [140, -38], [150, -38], [153, -28], [146, -18], [142, -11], [136, -12], [130, -12], [122, -17]],
  // Royaume-Uni, Japon, Madagascar
  [[-5, 50], [1, 51], [-2, 57], [-6, 58], [-5, 54]],
  [[130, 31], [140, 35], [142, 40], [141, 45], [139, 40], [132, 34]],
  [[44, -13], [50, -15], [47, -25], [44, -22]],
  // Antarctique
  [[-180, -72], [-120, -73], [-60, -66], [0, -70], [60, -67], [120, -66], [180, -72], [180, -90], [-180, -90]]
].map(poly)

const groupes = [
  { nom: 'Hawaï, Arizona, Mexique', sites: [[-155.5, 19.8], [-109.9, 32.7], [-97.3, 19.0]] },
  { nom: 'Chili et pôle Sud', sites: [[-67.8, -23.0], [0, -86]] },
  { nom: 'Espagne', sites: [[-3.4, 37.1]] }
]
const actifs = ref(0)          // nombre de groupes allumés (dans l’ordre)
const flous = [24, 13, 5, 0]   // px, du flou total à l’image nette

const sitesActifs = computed(() => groupes.slice(0, actifs.value).flatMap(g => g.sites))
const lignes = computed(() => {
  const s = sitesActifs.value, res = []
  for (let i = 0; i < s.length; i++) for (let j = i + 1; j < s.length; j++) res.push([s[i], s[j]])
  return res
})
const xy = ([lon, lat]) => ({ x: lon + 180, y: 84 - lat })

function allumer(i) {
  if (i !== actifs.value) return
  actifs.value++
  if (actifs.value === groupes.length) setTimeout(() => emit('termine'), 900)
}
</script>

<template>
  <div class="activite">
    <div class="carte">
      <svg viewBox="0 0 360 174" role="img" aria-label="Carte du monde avec les radiotélescopes allumés">
        <polygon v-for="(c, i) in continents" :key="i" :points="c" class="terre" />
        <line v-for="(l, i) in lignes" :key="'l' + i" :x1="xy(l[0]).x" :y1="xy(l[0]).y" :x2="xy(l[1]).x" :y2="xy(l[1]).y" class="base" />
        <g v-for="(g, gi) in groupes" :key="g.nom">
          <g v-for="(s, si) in g.sites" :key="si" :class="['site', { allume: gi < actifs }]" :transform="`translate(${xy(s).x} ${xy(s).y})`">
            <circle r="6" class="onde" />
            <circle r="2.6" class="point" />
          </g>
        </g>
      </svg>
      <div class="boutons">
        <button
          v-for="(g, i) in groupes"
          :key="g.nom"
          type="button"
          :class="{ allume: i < actifs }"
          :disabled="i !== actifs"
          :aria-pressed="i < actifs"
          @click="allumer(i)"
        >
          <span class="num">{{ i + 1 }}</span>
          <span>{{ i < actifs ? 'Allumé' : 'Allumer' }}<small>{{ g.nom }}</small></span>
        </button>
      </div>
    </div>

    <figure class="image">
      <div class="cadre">
        <img :src="expo.image" alt="Anneau lumineux autour de l’ombre du trou noir M87*" :style="{ filter: `blur(${flous[actifs]}px)`, transform: `scale(${1 + flous[actifs] / 60})` }" />
      </div>
      <figcaption>Visualisation simplifiée · {{ actifs }} / 3 groupes</figcaption>
    </figure>
  </div>
</template>

<style scoped>
.activite { width: 100%; height: 100%; display: grid; grid-template-columns: 3fr 2fr; align-items: center; gap: 4%; padding: 6% 5%; box-sizing: border-box; background: #ece9e3; }
.carte svg { display: block; width: 100%; height: auto; }
.terre { fill: #d6d1c7; stroke: #c6c0b4; stroke-width: .4; }
.base { stroke: var(--cobalt); stroke-width: .7; stroke-dasharray: 2 2; opacity: .55; }
.site .point { fill: #9a958c; transition: fill .3s; }
.site .onde { fill: none; stroke: var(--cobalt); stroke-width: .8; opacity: 0; }
.site.allume .point { fill: var(--cobalt); }
.site.allume .onde { animation: onde 1.8s ease-out infinite; }
@keyframes onde { from { opacity: .7; transform: scale(.4); } to { opacity: 0; transform: scale(1.6); } }

.boutons { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-top: 18px; }
.boutons button {
  display: flex; align-items: flex-start; gap: 8px; padding: 10px; border: 1px solid var(--trait); border-radius: 2px; background: var(--surface);
  cursor: pointer; text-align: left; font-size: 13px; font-weight: 600; color: var(--graphite); transition: border-color .2s, background .2s;
}
.boutons button small { display: block; margin-top: 2px; font-size: 12px; font-weight: 400; color: var(--gris); line-height: 1.35; }
.boutons .num { display: grid; place-items: center; width: 20px; height: 20px; flex: none; border-radius: 50%; border: 1px solid currentColor; font-size: 11px; }
.boutons button:not(:disabled):hover { border-color: var(--cobalt); }
.boutons button:not(:disabled):not(.allume) { border-color: var(--cobalt); box-shadow: inset 2px 0 0 var(--cobalt); }
.boutons button:disabled { cursor: default; }
.boutons button:disabled:not(.allume) { opacity: .45; }
.boutons button.allume { background: #e8ecf8; border-color: transparent; color: var(--cobalt); }

.image { margin: 0; }
.cadre { aspect-ratio: 1; overflow: hidden; background: #000; border-radius: 2px; }
.cadre img { width: 100%; height: 100%; object-fit: cover; transition: filter 1.1s ease, transform 1.1s ease; }
figcaption { margin-top: 10px; font-size: 12px; color: var(--gris); }

@container (max-width: 560px) {
  .activite { grid-template-columns: 1fr; align-content: center; gap: 12px; padding: 14px 16px; }
  /* Image et légende côte à côte, pour laisser la place à la carte */
  .image { order: -1; display: grid; grid-template-columns: 38% 1fr; align-items: end; gap: 12px; }
  figcaption { margin: 0; }
  .boutons { margin-top: 8px; gap: 6px; }
  .boutons button { padding: 7px; gap: 6px; font-size: 12px; }
  .boutons button small { font-size: 11px; }
}
</style>
