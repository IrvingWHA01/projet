<script setup>
/**
 * Étage 2 · 2016 · AlphaGo — « Trouvez le coup 37 d’AlphaGo ».
 * Coin droit d’un goban, position simplifiée. Trois coups possibles :
 * deux coups classiques et la « touche d’épaule » sur la 5e ligne,
 * le coup 37 de la deuxième partie contre Lee Sedol.
 */
import { ref } from 'vue'

const emit = defineEmits(['termine'])

const N = 11, PAS = 30, MARGE = 24                // fenêtre de 11 × 11 lignes, bord du goban à droite
const xy = (c, r) => ({ x: MARGE + c * PAS, y: MARGE + r * PAS })
const lignes = Array.from({ length: N }, (_, i) => i)
const hoshi = [[7, 2], [7, 8]]                    // points étoilés (4e ligne)

const pierres = [
  { c: 7, r: 5, n: false }, { c: 8, r: 8, n: false }, { c: 7, r: 2, n: true },
  { c: 8, r: 3, n: true }, { c: 3, r: 7, n: true }, { c: 6, r: 8, n: false }
]
const choix = [
  { id: 'A', c: 8, r: 6, nom: '3e ligne, sous la pierre blanche', note: 'le coup solide, celui des manuels' },
  { id: 'B', c: 6, r: 6, nom: '4e ligne, au contact', note: 'un coup d’attaque habituel' },
  { id: 'C', c: 6, r: 4, nom: '5e ligne, en épaule', note: 'presque jamais joué à cet endroit' }
]
const COUP_37 = 'C'

const pris = ref(null)
const revele = ref(false)

function jouer(id) {
  if (pris.value) return
  pris.value = id
  setTimeout(() => { revele.value = true; setTimeout(() => emit('termine'), 1300) }, 800)
}
const c37 = choix.find(x => x.id === COUP_37)
</script>

<template>
  <div class="activite">
    <svg class="goban" :viewBox="`0 0 ${MARGE + (N - 1) * PAS + 16} ${2 * MARGE + (N - 1) * PAS}`" role="img" aria-label="Coin d’un goban : pierres noires et blanches, et trois coups possibles marqués A, B et C">
      <rect width="100%" height="100%" fill="#dcb57a" />
      <g class="lignes">
        <line v-for="i in lignes" :key="'h' + i" :x1="0" :y1="xy(0, i).y" :x2="xy(N - 1, 0).x" :y2="xy(0, i).y" />
        <line v-for="i in lignes" :key="'v' + i" :x1="xy(i, 0).x" y1="0" :x2="xy(i, 0).x" :y2="2 * MARGE + (N - 1) * PAS" />
        <line class="bord" :x1="xy(N - 1, 0).x" y1="0" :x2="xy(N - 1, 0).x" :y2="2 * MARGE + (N - 1) * PAS" />
      </g>
      <circle v-for="([c, r], i) in hoshi" :key="'s' + i" :cx="xy(c, r).x" :cy="xy(c, r).y" r="3" fill="#3b2d1a" />
      <!-- numéros de ligne depuis le bord -->
      <text v-for="l in 5" :key="'n' + l" :x="xy(N - l, 0).x" :y="MARGE - 10" class="numero">{{ l }}</text>

      <g v-for="(s, i) in pierres" :key="'p' + i" :transform="`translate(${xy(s.c, s.r).x} ${xy(s.c, s.r).y})`">
        <circle r="13.5" :class="s.n ? 'noire' : 'blanche'" />
      </g>

      <!-- choix du visiteur -->
      <g v-if="pris && pris !== COUP_37" :transform="`translate(${xy(choix.find(x => x.id === pris).c, choix.find(x => x.id === pris).r).x} ${xy(choix.find(x => x.id === pris).c, choix.find(x => x.id === pris).r).y})`">
        <circle r="13.5" class="noire fantome" />
      </g>

      <!-- coup 37 -->
      <g v-if="revele" class="coup37" :transform="`translate(${xy(c37.c, c37.r).x} ${xy(c37.c, c37.r).y})`">
        <circle r="22" class="halo" />
        <circle r="13.5" class="noire" />
        <text y="4.5" class="num37">37</text>
      </g>

      <!-- marques A, B, C -->
      <g v-for="x in choix" v-show="!pris" :key="x.id" class="marque" :transform="`translate(${xy(x.c, x.r).x} ${xy(x.c, x.r).y})`">
        <circle r="12" />
        <text y="4.5">{{ x.id }}</text>
      </g>
    </svg>

    <div class="panneau">
      <p class="question">{{ !pris ? 'Noir joue. Où poseriez-vous la pierre ?' : revele ? (pris === COUP_37 ? 'Comme AlphaGo !' : 'AlphaGo a joué ailleurs.') : 'AlphaGo réfléchit…' }}</p>
      <div class="choix">
        <button
          v-for="x in choix"
          :key="x.id"
          type="button"
          :class="{ pris: pris === x.id, alpha: revele && x.id === COUP_37 }"
          :disabled="!!pris"
          @click="jouer(x.id)"
        >
          <span class="lettre">{{ x.id }}</span>
          <span>{{ x.nom }}<small>{{ x.note }}</small></span>
        </button>
      </div>
      <p class="info" :class="{ visible: revele }" aria-live="polite">
        <template v-if="revele">Coup 37 : selon AlphaGo, un joueur humain n’avait qu’environ 1 chance sur 10 000 de le jouer.</template>
      </p>
      <p class="legende">Position simplifiée · partie 2, Séoul, 10 mars 2016</p>
    </div>
  </div>
</template>

<style scoped>
.activite { width: 100%; height: 100%; display: grid; grid-template-columns: auto 1fr; align-items: center; gap: 5%; padding: 5%; box-sizing: border-box; }
.goban { width: min(50cqw, 76cqh); height: auto; display: block; box-shadow: 0 14px 30px rgba(30, 32, 36, .16); }
.lignes line { stroke: #4a3a22; stroke-width: 1; }
.lignes .bord { stroke-width: 2.4; }
.numero { font: 600 10px var(--police); fill: #6b5432; text-anchor: middle; }
.noire { fill: #1c1c1e; }
.blanche { fill: #f7f5f0; stroke: #8b8577; stroke-width: .8; }
.fantome { opacity: .35; }
.halo { fill: none; stroke: var(--cobalt); stroke-width: 2.5; animation: halo 1.6s ease-out infinite; }
@keyframes halo { from { opacity: .9; transform: scale(.7); } to { opacity: 0; transform: scale(1.3); } }
.num37 { font: 700 11px var(--police); fill: #fff; text-anchor: middle; }
.marque circle { fill: rgba(29, 72, 200, .14); stroke: var(--cobalt); stroke-width: 1.6; stroke-dasharray: 3 2.5; }
.marque text { font: 700 12px var(--police); fill: var(--cobalt); text-anchor: middle; }

.panneau { display: flex; flex-direction: column; gap: 10px; min-width: 0; }
.question { margin: 0; font-size: 17px; font-weight: 600; color: var(--graphite); }
.choix { display: grid; gap: 8px; }
.choix button {
  display: flex; align-items: flex-start; gap: 10px; padding: 10px 12px; border: 1px solid var(--cobalt); border-radius: 2px; background: var(--surface);
  cursor: pointer; text-align: left; font-size: 14px; font-weight: 600; color: var(--graphite); transition: background .2s, border-color .2s, opacity .2s;
}
.choix button small { display: block; margin-top: 2px; font-size: 12px; font-weight: 400; color: var(--gris); }
.choix button:not(:disabled):hover { background: #eef1fa; }
.choix button:disabled { cursor: default; border-color: var(--trait); opacity: .55; }
.choix button.pris { opacity: 1; border-color: var(--graphite); }
.choix button.alpha { opacity: 1; background: #e8ecf8; border-color: var(--cobalt); color: var(--cobalt); }
.lettre { display: grid; place-items: center; width: 22px; height: 22px; flex: none; border-radius: 50%; border: 1.5px solid currentColor; font-size: 12px; }
.info { margin: 0; min-height: 2.8em; font-size: 14px; line-height: 1.4; color: var(--graphite); opacity: 0; transition: opacity .5s; }
.info.visible { opacity: 1; }
.legende { margin: 0; font-size: 12px; color: var(--gris); }

@container (max-width: 560px) {
  .activite { grid-template-columns: 1fr; justify-items: center; gap: 12px; padding: 14px 16px; align-content: center; }
  .goban { height: auto; width: 56%; max-width: none; }
  .question { font-size: 15px; }
  .choix { gap: 5px; }
  .choix button { padding: 6px 9px; font-size: 13px; }
  .choix button small { display: none; }
  .info { min-height: 0; font-size: 13px; }
  .legende { display: none; }
}
</style>
