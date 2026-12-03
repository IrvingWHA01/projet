<script setup>
/** Fiche détaillée d’une exposition, ouverte au clic dans une salle. */
import { nextTick, ref, watch } from 'vue'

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
      <button class="fermer" type="button" aria-label="Fermer la fiche" @click="dialog.close()">×</button>

      <div class="visuel" :class="{ concept: expo.concept }">
        <img :src="expo.image" :alt="expo.titre" />
      </div>

      <div class="texte">
        <p class="eyebrow">{{ expo.categorie.toUpperCase() }} · {{ expo.date }}</p>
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
  background: #fbfaf7; color: #142133; box-shadow: 0 30px 80px #0b1530aa;
}
.fiche::backdrop { background: #0d1a33b3; backdrop-filter: blur(3px); }
.fiche[open] { animation: ouvre .3s ease-out; }
@keyframes ouvre { from { opacity: 0; transform: translateY(16px) scale(.98); } }
.contenu { position: relative; display: grid; grid-template-columns: 42% 1fr; }
.fermer {
  position: absolute; right: 14px; top: 10px; z-index: 1;
  width: 42px; height: 42px; border: 0; border-radius: 50%;
  background: #ffffffcc; font-size: 28px; line-height: 1; cursor: pointer; color: #142133;
}
.visuel { display: grid; place-items: center; padding: 30px; background: radial-gradient(circle, #ffffff, #dfe6f1); }
.visuel img { width: 100%; max-height: 380px; object-fit: contain; filter: drop-shadow(0 16px 18px #0003); }
.visuel.concept { background: radial-gradient(circle, #16335f, #081428); }
.visuel.concept img { filter: drop-shadow(0 0 16px #47e6ff); }
.texte { padding: 34px 38px 30px; overflow: auto; max-height: 90vh; }
h2 { font-size: clamp(26px, 3vw, 38px); font-weight: 900; letter-spacing: -.03em; line-height: 1.08; margin: 8px 0 14px; }
h3 { font-size: 12px; letter-spacing: 1.2px; text-transform: uppercase; color: #315bea; font-weight: 800; margin: 20px 0 6px; }
p, li { line-height: 1.6; color: #34445b; }
.resume { font-size: 18px; font-weight: 700; color: #142133; }
.badge { display: inline-block; padding: 6px 12px; border-radius: 999px; background: #dff8ff; color: #0b5367; font-size: 13px; font-weight: 700; }
.anecdote { background: #eef2fd; border-left: 4px solid #315bea; padding: 2px 16px 8px; border-radius: 6px; margin-top: 18px; }
ul { padding-left: 20px; margin: 0; }
@media (max-width: 760px) {
  .contenu { grid-template-columns: 1fr; }
  .visuel { padding: 20px; }
  .visuel img { max-height: 220px; }
  .texte { padding: 22px; max-height: none; }
}
</style>
