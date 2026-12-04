<script setup>
/**
 * Fiche d’une œuvre, ouverte au clic dans une salle.
 * Grande image d’un côté, texte et navigation de l’autre ;
 * une seule colonne sur téléphone. À la fermeture, la visite reprend
 * exactement au même endroit.
 */
import { computed, nextTick, ref, watch } from 'vue'
import { ArrowLeft, ArrowRight, X } from 'lucide-vue-next'

const props = defineProps({
  expo: { type: Object, default: null },
  liste: { type: Array, default: () => [] }    // œuvres de la salle, pour passer de l’une à l’autre
})
const emit = defineEmits(['fermer', 'changer'])
const dialog = ref(null)
const contenu = ref(null)

watch(() => props.expo, async (e, avant) => {
  await nextTick()
  if (e && !dialog.value.open) dialog.value.showModal()
  if (!e && dialog.value?.open) dialog.value.close()
  if (e && avant) contenu.value?.querySelectorAll('.texte, .contenu').forEach(el => { el.scrollTop = 0 })
})

const position = computed(() => props.liste.findIndex(x => x.id === props.expo?.id))
const precedente = computed(() => props.liste[position.value - 1] ?? null)
const suivante = computed(() => props.liste[position.value + 1] ?? null)

function clicFond(ev) { if (ev.target === dialog.value) dialog.value.close() }
</script>

<template>
  <dialog ref="dialog" class="fiche" aria-labelledby="fiche-titre" @close="emit('fermer')" @click="clicFond">
    <article v-if="expo" ref="contenu" class="contenu">
      <figure class="visuel">
        <img :key="expo.id" :src="expo.image" :alt="expo.titre" />
      </figure>

      <div class="texte">
        <header>
          <p class="meta">
            <span>{{ expo.categorie }}</span>
            <span class="point" aria-hidden="true" />
            <span>{{ expo.date || expo.annee }}</span>
            <span v-if="expo.concept" class="concept">Concept</span>
          </p>
          <button class="fermer" type="button" aria-label="Fermer la fiche et revenir dans la salle" @click="dialog.close()"><X :size="22" :stroke-width="1.6" /></button>
        </header>

        <p class="annee">{{ expo.annee }}</p>
        <h2 id="fiche-titre">{{ expo.titre }}</h2>
        <p class="resume">{{ expo.resume }}</p>

        <div class="corps">
          <p v-if="expo.description && expo.description !== expo.resume">{{ expo.description }}</p>
          <section v-if="expo.pourquoi">
            <h3>Pourquoi c’est important</h3>
            <p>{{ expo.pourquoi }}</p>
          </section>
          <section v-if="expo.anecdote">
            <h3>Le saviez-vous ?</h3>
            <p>{{ expo.anecdote }}</p>
          </section>
          <section v-if="expo.lien">
            <h3>Rendu possible par</h3>
            <p>{{ expo.lien }}</p>
          </section>
          <p v-if="expo.concept" class="note">Objet imaginé par l’équipe : cette technologie n’existe pas encore.</p>
        </div>

        <nav class="suite" aria-label="Autres œuvres de la salle">
          <button type="button" :disabled="!precedente" @click="emit('changer', precedente)">
            <ArrowLeft :size="16" :stroke-width="1.8" />
            <span><small>Œuvre précédente</small>{{ precedente?.titre ?? '—' }}</span>
          </button>
          <button type="button" class="droite" :disabled="!suivante" @click="emit('changer', suivante)">
            <span><small>Œuvre suivante</small>{{ suivante?.titre ?? '—' }}</span>
            <ArrowRight :size="16" :stroke-width="1.8" />
          </button>
        </nav>
        <button type="button" class="bouton retour" @click="dialog.close()">Revenir dans la salle</button>
      </div>
    </article>
  </dialog>
</template>

<style scoped>
.fiche {
  width: min(1240px, 94vw); height: min(780px, 90vh); max-width: none; max-height: none;
  margin: auto; padding: 0; border: 0; border-radius: 2px; overflow: hidden;
  background: var(--surface); color: var(--graphite); box-shadow: 0 40px 100px rgba(20, 22, 26, .28);
  user-select: text;
}
.fiche::backdrop { background: rgba(30, 32, 36, .42); }
.fiche[open] { animation: ouvre .35s cubic-bezier(.2, .7, .2, 1); }
@keyframes ouvre { from { opacity: 0; transform: translateY(14px); } }

.contenu { display: grid; grid-template-columns: minmax(0, 11fr) minmax(0, 9fr); height: 100%; }
.visuel { margin: 0; display: grid; place-items: center; min-height: 0; padding: clamp(28px, 5vw, 72px); background: radial-gradient(ellipse 65% 60% at 50% 48%, #fbfaf8, var(--pierre)); }
.visuel img { width: 100%; height: 100%; max-height: 620px; object-fit: contain; filter: drop-shadow(0 28px 26px rgba(30, 32, 36, .16)); animation: entre .45s ease; }
@keyframes entre { from { opacity: 0; transform: translateY(8px); } }

.texte { display: flex; flex-direction: column; min-height: 0; overflow: auto; padding: 28px clamp(28px, 3.5vw, 56px) 32px; }
header { display: flex; justify-content: space-between; align-items: center; gap: 16px; }
.meta { display: flex; align-items: center; flex-wrap: wrap; gap: 10px; margin: 0; font-size: 13px; color: var(--gris); }
.point { width: 3px; height: 3px; border-radius: 50%; background: currentColor; }
.concept { padding: 2px 8px; border: 1px solid var(--cobalt); color: var(--cobalt); font-size: 11px; font-weight: 600; letter-spacing: .1em; text-transform: uppercase; }
.fermer { display: grid; place-items: center; width: 42px; height: 42px; margin-right: -10px; border: 0; background: none; cursor: pointer; border-radius: 2px; flex: none; }
.fermer:hover { background: var(--pierre); }

.annee { margin: clamp(20px, 4vh, 44px) 0 0; font-size: 15px; font-weight: 600; color: var(--cobalt); font-variant-numeric: tabular-nums; letter-spacing: .02em; }
h2 { margin: 6px 0 0; font-size: clamp(32px, 3.4vw, 50px); font-weight: 650; line-height: 1.02; letter-spacing: -.035em; }
.resume { margin: 18px 0 0; padding-bottom: 24px; border-bottom: 1px solid var(--trait); font-size: 19px; line-height: 1.5; font-weight: 450; }
.corps { flex: 1; }
.corps p { margin: 20px 0 0; font-size: 15.5px; line-height: 1.7; color: #3b3f45; max-width: 60ch; }
h3 { margin: 28px 0 0; font-size: 12px; font-weight: 600; letter-spacing: .12em; text-transform: uppercase; color: var(--graphite); }
h3 + p { margin-top: 8px !important; }
.note { font-size: 14px !important; color: var(--gris) !important; }

.suite { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-top: 36px; padding-top: 18px; border-top: 1px solid var(--trait); }
.suite button { display: flex; align-items: center; gap: 10px; padding: 0; border: 0; background: none; cursor: pointer; text-align: left; font-size: 14px; font-weight: 500; }
.suite button span { text-decoration: underline; text-decoration-color: transparent; text-underline-offset: 4px; transition: text-decoration-color .2s; }
.suite button:not(:disabled):hover span { text-decoration-color: currentColor; }
.suite button.droite { justify-content: flex-end; text-align: right; }
.suite button:disabled { opacity: .35; cursor: default; }
.suite small { display: block; font-size: 12px; font-weight: 400; color: var(--gris); }
.retour { margin-top: 22px; align-self: flex-start; }

@media (max-width: 860px) {
  .fiche { width: 100vw; height: 100dvh; max-height: 100dvh; }
  .contenu { display: block; overflow: auto; height: 100%; }
  .visuel { height: 38vh; padding: 24px; box-sizing: border-box; }
  .visuel img { height: calc(38vh - 48px); max-height: none; }
  .texte { overflow: visible; padding: 20px 22px 28px; }
  .retour { align-self: stretch; justify-content: center; }
}
</style>
