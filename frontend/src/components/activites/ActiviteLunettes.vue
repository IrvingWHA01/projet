<script setup>
/**
 * Étage 3 · 2027 · Lunettes de réalité augmentée — « Essayez les lunettes ».
 * Une photo fixe de cette même salle ; avec les lunettes, une annotation
 * (année, titre) apparaît, accrochée à l’objet du socle. Le regard ne bouge pas.
 */
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { Glasses } from 'lucide-vue-next'
import { expositionsDe, salles } from '../../data/salles'

const props = defineProps({ expo: Object, photographier: Function })
const emit = defineEmits(['termine'])

// L’objet annoté : celui du socle de la salle où sont exposées les lunettes
const salle = salles.find(s => expositionsDe(s).some(x => x.expo.id === props.expo.id))
const cible = expositionsDe(salle).find(x => x.place === 'socle')?.expo

const photo = ref(null)
const lunettes = ref(false)
let dejaTermine = false

// La salle peut encore charger : on réessaie quelques secondes avant de garder l’image de secours
let essais = 0, minuteur = null
function prendrePhoto() {
  photo.value = props.photographier?.() ?? null
  if (!photo.value && props.photographier && ++essais < 40) minuteur = setTimeout(prendrePhoto, 250)
}
onMounted(prendrePhoto)
onBeforeUnmount(() => clearTimeout(minuteur))

function basculer() {
  lunettes.value = !lunettes.value
  if (lunettes.value && !dejaTermine) { dejaTermine = true; setTimeout(() => emit('termine'), 1100) }
}
</script>

<template>
  <div class="activite">
    <div class="vue" :class="{ portees: lunettes }">
      <img v-if="photo" :src="photo.url" alt="Vue fixe de la salle, avec l’objet exposé sur le socle" draggable="false" />
      <img v-else :src="cible?.image" alt="" class="secours" />

      <!-- Annotation en réalité augmentée, accrochée à l’objet -->
      <div
        v-if="photo?.objet && cible"
        class="annotation"
        :style="{ left: Math.min(72, Math.max(28, photo.objet.x)) + '%', top: photo.objet.haut + '%' }"
        aria-hidden="true"
      >
        <span class="etiquette">
          <small>{{ cible.annee }}</small>
          <strong>{{ cible.titre }}</strong>
          <em>{{ cible.categorie }}</em>
        </span>
        <span class="trait" />
      </div>
      <span class="indicateur" aria-hidden="true"><Glasses :size="15" :stroke-width="1.8" /> Lunettes RA</span>
    </div>

    <button type="button" class="bouton" :aria-pressed="lunettes" @click="basculer">
      <Glasses :size="18" :stroke-width="1.8" /> {{ lunettes ? 'Retirer les lunettes' : 'Mettre les lunettes' }}
    </button>
    <p class="sr-only" role="status">{{ lunettes && cible ? `Annotation visible : ${cible.annee}, ${cible.titre}.` : '' }}</p>
  </div>
</template>

<style scoped>
.activite { width: 100%; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 18px; padding: 5% 6%; box-sizing: border-box; }
.vue { position: relative; width: min(100%, calc(100cqh - 120px)); aspect-ratio: 1; overflow: hidden; background: #e6e2db; box-shadow: 0 20px 40px rgba(30, 32, 36, .12); }
.vue img { width: 100%; height: 100%; display: block; object-fit: cover; user-select: none; }
.vue img.secours { object-fit: contain; padding: 15%; box-sizing: border-box; }

/* Bord des verres : léger voile bleuté sur les côtés quand on porte les lunettes */
.vue::after { content: ''; position: absolute; inset: 0; pointer-events: none; opacity: 0; transition: opacity .5s ease;
  box-shadow: inset 0 0 60px rgba(29, 72, 200, .22); border-radius: 2px; }
.vue.portees::after { opacity: 1; }

.annotation {
  position: absolute; width: max-content; max-width: 52%; display: flex; flex-direction: column; align-items: center;
  transform: translate(-50%, calc(-100% + 6px)); opacity: 0; transition: opacity .45s ease, transform .45s ease; pointer-events: none;
}
.portees .annotation { opacity: 1; transform: translate(-50%, -100%); }
/* Viseur : trait vertical qui relie l’étiquette au haut de l’objet */
.trait { width: 1.5px; height: 22px; background: #fff; box-shadow: 0 0 3px rgba(29, 72, 200, .7); }
.trait::after { content: ''; display: block; width: 7px; height: 7px; margin: 19px 0 0 -3px; border-radius: 50%; background: #fff; box-shadow: 0 0 0 3px rgba(143, 176, 255, .45); }
.etiquette {
  display: flex; flex-direction: column; gap: 1px; padding: 8px 12px 9px; text-align: center;
  background: rgba(16, 28, 64, .78); color: #fff; border-bottom: 2px solid #8fb0ff; backdrop-filter: blur(4px);
}
.etiquette small { font-size: 11px; font-weight: 600; letter-spacing: .1em; color: #b9cbff; }
.etiquette strong { font-size: 15px; font-weight: 600; }
.etiquette em { font-style: normal; font-size: 12px; color: rgba(255, 255, 255, .75); }

.indicateur { position: absolute; left: 12px; bottom: 12px; display: inline-flex; align-items: center; gap: 6px; padding: 4px 9px; background: rgba(16, 28, 64, .78); color: #fff; font-size: 12px; font-weight: 600; opacity: 0; transition: opacity .4s; }
.portees .indicateur { opacity: 1; }

.bouton { flex: none; }

/* Petit écran : étiquette plus compacte pour qu’elle tienne au-dessus de l’objet */
@container (max-width: 560px) {
  .annotation { max-width: 86%; }
  .trait { height: 14px; }
  .trait::after { margin-top: 11px; }
  .etiquette { padding: 5px 9px 6px; }
  .etiquette small { font-size: 10px; }
  .etiquette strong { font-size: 13px; }
  .etiquette em { font-size: 11px; }
}
</style>
