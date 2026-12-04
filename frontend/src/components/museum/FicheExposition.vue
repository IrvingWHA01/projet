<script setup>
/** Fiche détaillée d’une exposition, ouverte au clic dans une salle. */
import { nextTick, ref, watch } from 'vue'
import { X } from 'lucide-vue-next'

const props = defineProps({ expo: { type: Object, default: null } })
const emit = defineEmits(['fermer'])
const dialog = ref(null)

watch(() => props.expo, async e => {
  await nextTick()
  if (e && !dialog.value.open) dialog.value.showModal()
  if (!e && dialog.value?.open) dialog.value.close()
})

function clicFond(ev) { if (ev.target === dialog.value) dialog.value.close() }
</script>

<template>
  <dialog ref="dialog" class="fiche" aria-labelledby="fiche-titre" @close="emit('fermer')" @click="clicFond">
    <article v-if="expo" class="contenu">
      <button class="fermer" type="button" aria-label="Fermer la fiche" @click="dialog.close()"><X :size="20" /></button>

      <div class="visuel" :class="{ concept: expo.concept }">
        <img :src="expo.image" :alt="expo.titre" />
      </div>

      <div class="texte">
        <p class="sur-titre">{{ expo.categorie }} · {{ expo.date }}</p>
        <h2 id="fiche-titre">{{ expo.titre }}</h2>
        <p v-if="expo.concept" class="badge">Concept imaginé par l’équipe : cette technologie n’existe pas (encore).</p>
        <p class="resume">{{ expo.resume }}</p>
        <p v-if="expo.description && expo.description !== expo.resume">{{ expo.description }}</p>

        <section v-if="expo.pourquoi">
          <h3>Pourquoi c’est important</h3>
          <p>{{ expo.pourquoi }}</p>
        </section>
        <section v-if="expo.anecdote" class="anecdote">
          <h3>Le saviez-vous ?</h3>
          <p>{{ expo.anecdote }}</p>
        </section>
        <section v-if="expo.lien">
          <h3>Rendu possible par</h3>
          <p>{{ expo.lien }}</p>
        </section>
        <section v-if="expo.objets?.length">
          <h3>Objets exposés dans la salle</h3>
          <ul><li v-for="o in expo.objets" :key="o.id">{{ o.titre }}</li></ul>
        </section>
      </div>
    </article>
  </dialog>
</template>

<style scoped>
.fiche {
  width: min(980px, 94vw); max-height: 90vh; margin: auto; padding: 0; border: 0; border-radius: 16px;
  background: #fbf8f3; color: #142133; box-shadow: 0 30px 80px #0b1530aa; border-radius: 20px;
}
.fiche::backdrop { background: #0d1a33b3; backdrop-filter: blur(3px); }
.fiche[open] { animation: ouvre .3s ease-out; }
@keyframes ouvre { from { opacity: 0; transform: translateY(16px) scale(.98); } }
.contenu { position: relative; display: grid; grid-template-columns: 42% 1fr; }
.fermer {
  position: absolute; right: 14px; top: 10px; z-index: 1;
  display: grid; place-items: center; width: 40px; height: 40px; border: 0; border-radius: 50%;
  background: #f1ece4; cursor: pointer; color: #0f1f45; transition: background .2s;
}
.fermer:hover { background: #e3dccf; }
.sur-titre { margin: 0; font-size: 11px; font-weight: 700; letter-spacing: 2px; text-transform: uppercase; color: #2343c0; }
.visuel { display: grid; place-items: center; padding: 30px; background: radial-gradient(circle at 50% 40%, #ffffff, #ece4d8); }
.visuel img { width: 100%; max-height: 380px; object-fit: contain; filter: drop-shadow(0 16px 18px #0003); }
.visuel.concept { background: radial-gradient(circle, #16335f, #081428); }
.visuel.concept img { filter: drop-shadow(0 0 16px #47e6ff); }
.texte { padding: 34px 38px 30px; overflow: auto; max-height: 90vh; }
h2 { font-family: var(--serif); font-size: clamp(34px, 4vw, 52px); font-weight: 600; line-height: 1; margin: 10px 0 16px; color: #0f1f45; }
h3 { font-family: var(--serif); font-size: 22px; font-style: italic; font-weight: 500; color: #2343c0; margin: 22px 0 4px; }
p, li { line-height: 1.65; color: #3a475c; font-size: 15px; }
.fiche { font-family: var(--sans); }
.resume { font-size: 18px; font-weight: 500; color: #0f1f45; }
.badge { display: inline-block; padding: 6px 12px; border-radius: 8px; background: #e6f6fb; color: #0b5367; font-size: 13px; font-weight: 600; }
.anecdote { background: #f1ece4; border-left: 3px solid #2343c0; padding: 4px 18px 10px; border-radius: 4px 10px 10px 4px; margin-top: 20px; }
ul { padding-left: 20px; margin: 0; }
@media (max-width: 760px) {
  .contenu { grid-template-columns: 1fr; }
  .visuel { padding: 20px; }
  .visuel img { max-height: 220px; }
  .texte { padding: 22px; max-height: none; }
}
</style>
