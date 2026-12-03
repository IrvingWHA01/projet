<script setup>
/**
 * Salle 3D en CSS (sans bibliothèque) : sol, plafond, trois murs,
 * un socle central avec un hologramme et deux panneaux muraux.
 * La scène est dessinée à 1200 × 640 px puis mise à l’échelle.
 */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { anneesDe, expositionsDe } from '../../data/salles'

const props = defineProps({
  salle: { type: Object, required: true },
  precedente: { type: Object, default: null },
  suivante: { type: Object, default: null }
})
const emit = defineEmits(['ouvrir', 'aller'])

const parPlace = computed(() =>
  Object.fromEntries(expositionsDe(props.salle).map(x => [x.place, x.expo]))
)

const wrap = ref(null)
const k = ref(1)
const rx = ref(0)
const ry = ref(0)
const sortie = ref(false)
const reduit = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

let ro
onMounted(() => {
  ro = new ResizeObserver(([e]) => { k.value = e.contentRect.width / 1200 })
  ro.observe(wrap.value)
})
onBeforeUnmount(() => ro?.disconnect())

function bouger(ev) {
  if (reduit || ev.pointerType === 'touch') return
  const r = wrap.value.getBoundingClientRect()
  ry.value = ((ev.clientX - r.left) / r.width - 0.5) * 7
  rx.value = -((ev.clientY - r.top) / r.height - 0.5) * 3
}
function centrer() { rx.value = 0; ry.value = 0 }

let timer
function aller(salle) {
  const chemin = salle ? `/museum/salle/${salle.id}` : '/museum'
  if (reduit) return emit('aller', chemin)
  sortie.value = true
  timer = setTimeout(() => emit('aller', chemin), 550)
}
onBeforeUnmount(() => clearTimeout(timer))

const libelle = e => `${e.annee} · ${e.titre}`
</script>

<template>
  <div
    ref="wrap"
    class="wrap"
    :class="{ sortie }"
    @pointermove="bouger"
    @pointerleave="centrer"
  >
    <div class="stage" :style="{ transform: `scale(${k})` }">
      <div class="room" :style="{ transform: `rotateX(${rx}deg) rotateY(${ry}deg)` }">
        <div class="face plafond" aria-hidden="true" />
        <div class="face sol" aria-hidden="true"><div class="soleil" /></div>
        <!-- Mur du fond : fenêtres + portes vers les salles voisines -->
        <div class="face fond">
          <div class="fenetres" aria-hidden="true" />
          <button class="porte porte-gauche" @click="aller(precedente)">
            <span>← {{ precedente ? anneesDe(precedente) : 'Hall' }}</span>
          </button>
          <button class="porte porte-droite" @click="aller(suivante)">
            <span>{{ suivante ? anneesDe(suivante) : 'Hall' }} →</span>
          </button>
        </div>

        <!-- Mur de gauche : panneau -->
        <div class="face gauche">
          <button
            v-if="parPlace.murGauche"
            class="panneau"
            :class="{ concept: parPlace.murGauche.concept }"
            :aria-label="`Voir ${libelle(parPlace.murGauche)}`"
            @click="emit('ouvrir', parPlace.murGauche)"
          >
            <img :src="parPlace.murGauche.image" :alt="parPlace.murGauche.titre" draggable="false" />
            <span class="legende">{{ libelle(parPlace.murGauche) }} <i aria-hidden="true">+</i></span>
          </button>
        </div>

        <!-- Mur de droite : panneau -->
        <div class="face droite">
          <button
            v-if="parPlace.murDroit"
            class="panneau"
            :class="{ concept: parPlace.murDroit.concept }"
            :aria-label="`Voir ${libelle(parPlace.murDroit)}`"
            @click="emit('ouvrir', parPlace.murDroit)"
          >
            <img :src="parPlace.murDroit.image" :alt="parPlace.murDroit.titre" draggable="false" />
            <span class="legende">{{ libelle(parPlace.murDroit) }} <i aria-hidden="true">+</i></span>
          </button>
        </div>

        <!-- Socle central -->
        <template v-if="parPlace.socle">
          <div class="socle" aria-hidden="true">
            <div class="cote avant" />
            <div class="cote arriere" />
            <div class="cote cote-g" />
            <div class="cote cote-d" />
            <div class="dessus"><div class="ombre" /></div>
          </div>
          <button
            class="plaque"
            :aria-label="`Voir ${libelle(parPlace.socle)}`"
            @click="emit('ouvrir', parPlace.socle)"
          >
            {{ libelle(parPlace.socle) }} <i aria-hidden="true">+</i>
          </button>
          <button
            class="holo"
            :class="{ concept: parPlace.socle.concept }"
            tabindex="-1"
            aria-hidden="true"
            @click="emit('ouvrir', parPlace.socle)"
          >
            <span class="flotte"><img :src="parPlace.socle.image" alt="" draggable="false" /></span>
          </button>
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped>
.wrap {
  position: relative;
  width: 100%;
  aspect-ratio: 1200 / 640;
  overflow: hidden;
  border-radius: 14px;
  background: #e9e4dc;
  box-shadow: 0 25px 60px #1a2a4433;
  animation: entree .7s ease-out;
}
.wrap::after {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: radial-gradient(ellipse at 50% 45%, transparent 55%, #2a1f1424 100%);
}
@keyframes entree { from { opacity: 0; transform: scale(.97); } }
.wrap.sortie .room { transform: translateZ(420px) !important; opacity: 0; transition: transform .55s ease-in, opacity .55s ease-in; }

.stage {
  position: absolute;
  left: 0;
  top: 0;
  width: 1200px;
  height: 640px;
  transform-origin: 0 0;
  perspective: 900px;
  perspective-origin: 50% 44%;
}
.room {
  position: absolute;
  left: 600px;
  top: 320px;
  transform-style: preserve-3d;
  transform-origin: 0 0 -500px;
  transition: transform .4s ease-out;
}
.face { position: absolute; }

/* ---------- Murs, sol, plafond ---------- */
.fond {
  left: -600px; top: -320px; width: 1200px; height: 640px;
  transform: translateZ(-900px);
  background: linear-gradient(#f4f0e9, #ebe5db 70%, #e2dace);
}
.fenetres {
  position: absolute; left: 0; right: 0; top: 0; height: 150px;
  background:
    repeating-linear-gradient(90deg, transparent 0 140px, #efebe3 140px 152px),
    radial-gradient(circle at 20% 70%, #6f9a4c 0 40px, transparent 70px),
    radial-gradient(circle at 55% 60%, #8cb35a 0 50px, transparent 80px),
    radial-gradient(circle at 85% 75%, #5f8a43 0 45px, transparent 75px),
    linear-gradient(#cfe6f6, #eaf5fb);
  border-bottom: 10px solid #efebe3;
}
.plafond {
  left: -600px; top: -450px; width: 1200px; height: 900px;
  transform: translateY(-320px) translateZ(-450px) rotateX(-90deg);
  background:
    repeating-linear-gradient(90deg, #f8f6f1 0 130px, #e4ded3 130px 150px),
    #f4f1ea;
}
.sol {
  left: -600px; top: -450px; width: 1200px; height: 900px;
  transform: translateY(320px) translateZ(-450px) rotateX(90deg);
  background:
    radial-gradient(#b89f90 .8px, transparent 1.3px) 0 0 / 13px 17px,
    radial-gradient(#a48f83 .8px, transparent 1.3px) 6px 9px / 19px 23px,
    linear-gradient(#cdb6a6, #dcc8ba);
  overflow: hidden;
}
.soleil {
  position: absolute; inset: -20%;
  background: repeating-linear-gradient(115deg, transparent 0 90px, #fff6e033 90px 170px, transparent 170px 260px);
  mix-blend-mode: screen;
}
.gauche, .droite {
  left: -450px; top: -320px; width: 900px; height: 640px;
  background: linear-gradient(90deg, #efe9df, #f3eee6 60%, #ebe4d9);
}
.gauche { transform: translateX(-600px) translateZ(-450px) rotateY(90deg); }
.droite { transform: translateX(600px) translateZ(-450px) rotateY(-90deg); }

/* ---------- Panneaux muraux ---------- */
button { font: inherit; cursor: pointer; }
.panneau {
  position: absolute; top: 150px; width: 470px; height: 300px;
  display: flex; flex-direction: column; align-items: center; justify-content: space-between;
  padding: 18px 18px 16px; border: 0; border-radius: 4px;
  background: linear-gradient(160deg, #2747c4, #1c34a0);
  box-shadow: 0 12px 30px #10204f55;
  color: #fff; transition: filter .25s, transform .25s;
}
.gauche .panneau { left: 300px; }
.droite .panneau { left: 130px; }
.panneau img { height: 215px; max-width: 100%; object-fit: contain; filter: drop-shadow(0 8px 10px #0005); }
.panneau.concept { background: linear-gradient(160deg, #13305e, #0b1d3c); box-shadow: 0 0 30px #35e0ff88, inset 0 0 0 2px #6ff0ff99; }
.panneau.concept img { filter: drop-shadow(0 0 10px #49e6ffaa); }
.panneau:hover, .panneau:focus-visible { filter: brightness(1.12); }
.legende { font-size: 21px; font-weight: 700; letter-spacing: -.3px; display: flex; align-items: center; gap: 10px; }
i { font-style: normal; display: inline-grid; place-items: center; width: 24px; height: 24px; border: 2px solid currentColor; border-radius: 50%; font-size: 17px; line-height: 1; }

/* ---------- Portes ---------- */
.porte {
  position: absolute; bottom: 0; width: 250px; height: 400px;
  border: 24px solid #2546c2; border-bottom: 0; padding: 0;
  background: linear-gradient(90deg, #f7f1e6, #fffaf0 50%, #efe6d6);
  box-shadow: inset 0 0 40px #c9b89d;
  display: flex; align-items: flex-end; justify-content: center;
  transition: filter .25s;
}
.porte-gauche { left: 70px; }
.porte-droite { right: 70px; }
.porte span {
  margin-bottom: 26px; padding: 8px 16px; border-radius: 999px;
  background: #2546c2; color: white; font-weight: 700; font-size: 20px; white-space: nowrap;
}
.porte:hover, .porte:focus-visible { filter: brightness(1.08) saturate(1.2); }

/* ---------- Socle ---------- */
.socle { position: absolute; transform-style: preserve-3d; transform: translate3d(0, 220px, -520px); }
.cote { position: absolute; left: -120px; top: -100px; width: 240px; height: 200px; background: linear-gradient(#2a49c7, #1d36a3); }
.avant { transform: translateZ(120px); }
.arriere { transform: rotateY(180deg) translateZ(120px); }
.cote-g { transform: rotateY(-90deg) translateZ(120px); background: linear-gradient(#1f3aa6, #162c86); }
.cote-d { transform: rotateY(90deg) translateZ(120px); background: linear-gradient(#1f3aa6, #162c86); }
.dessus { position: absolute; left: -120px; top: -120px; width: 240px; height: 240px; transform: rotateX(90deg) translateZ(100px); background: #3456d6; }
.ombre { position: absolute; inset: 55px; border-radius: 50%; background: radial-gradient(#0a1a5599, transparent 70%); animation: ombre 4s ease-in-out infinite; }
@keyframes ombre { 50% { transform: scale(.85); opacity: .7; } }

.plaque {
  position: absolute; left: -110px; top: -30px; width: 220px;
  transform: translate3d(0, 220px, -399px);
  padding: 8px 10px; border: 0; border-radius: 3px;
  background: #f5efe4; color: #1a2440; font-size: 15px; font-weight: 700;
  display: flex; justify-content: center; align-items: center; gap: 8px;
  box-shadow: 0 2px 6px #0003;
}
.plaque i { width: 19px; height: 19px; font-size: 13px; }

/* ---------- Hologramme ---------- */
.holo {
  position: absolute; left: -220px; top: -190px; width: 440px; height: 380px;
  transform: translate3d(0, -80px, -520px);
  border: 0; padding: 0; background: none;
}
.flotte { display: block; width: 100%; height: 100%; animation: flotte 4s ease-in-out infinite; }
.holo img { width: 100%; height: 100%; object-fit: contain; filter: drop-shadow(0 18px 18px #0004); transition: transform .3s; }
.holo:hover img { transform: scale(1.04); }
.holo.concept img { filter: drop-shadow(0 0 14px #42e8ff) saturate(1.1); opacity: .93; }
.holo.concept .flotte::after {
  content: ''; position: absolute; inset: 0; pointer-events: none;
  background: repeating-linear-gradient(0deg, #7ef3ff22 0 2px, transparent 2px 6px);
  mix-blend-mode: screen; border-radius: 10px;
}
@keyframes flotte { 50% { transform: translateY(-14px); } }

@media (prefers-reduced-motion: reduce) {
  .flotte, .ombre, .wrap { animation: none; }
}
</style>
